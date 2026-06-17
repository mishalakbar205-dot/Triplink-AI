# ============================================================
# TripLink AI — Emotion Model Loader
# Loads the trained DistilBERT emotion model and provides
# a simple predict_emotion() function
# ============================================================

import torch                                    # PyTorch framework
import numpy as np                              # numerical operations
from transformers import (
    AutoTokenizer,                               # text tokenizer
    AutoModelForSequenceClassification,          # DistilBERT model
)

# the 28 emotion labels from GoEmotions dataset
EMOTION_LABELS = [
    "admiration", "amusement", "anger", "annoyance", "approval",
    "caring", "confusion", "curiosity", "desire", "disappointment",
    "disapproval", "disgust", "embarrassment", "excitement", "fear",
    "gratitude", "grief", "joy", "love", "nervousness",
    "optimism", "pride", "realization", "relief", "remorse",
    "sadness", "surprise", "neutral"
]

# global variables to hold the loaded model and tokenizer
_model = None
_tokenizer = None
_device = None


def load_emotion_model(model_path: str = "./models/my_emotion_model",
                       hf_model_name: str = None):
    """
    Load the emotion detection model at server startup.
    Call this ONCE when the server starts, not on every request.

    Args:
        model_path: local folder path containing the saved model
        hf_model_name: Hugging Face model name (e.g., "username/triplink-emotion-model")
                       If provided, downloads from HF instead of local path
    """
    global _model, _tokenizer, _device

    # determine device (GPU if available, else CPU)
    _device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"[Emotion Model] Using device: {_device}")

    # load from Hugging Face or local path
    source = hf_model_name if hf_model_name else model_path
    print(f"[Emotion Model] Loading from: {source}")

    try:
        _tokenizer = AutoTokenizer.from_pretrained(source)
        _model = AutoModelForSequenceClassification.from_pretrained(source)
        _model.to(_device)
        _model.eval()  # set to evaluation mode (no training)
        print(f"[Emotion Model] [OK] Loaded successfully!")
        print(f"[Emotion Model] Labels: {len(EMOTION_LABELS)} emotions")
    except Exception as e:
        print(f"[Emotion Model] [FAIL] Failed to load: {e}")
        print("[Emotion Model] Server will use fallback emotion detection")
        _model = None
        _tokenizer = None


def predict_emotion(text: str, threshold: float = 0.3) -> dict:
    """
    Predict emotions from input text.

    Args:
        text: input text string (e.g., "I feel happy today")
        threshold: minimum confidence score to include an emotion (default 0.3)

    Returns:
        dict with structure:
        {
            "top": "joy",              # highest scoring emotion
            "score": 0.95,             # confidence score (0 to 1)
            "all": [                   # all emotions above threshold
                {"label": "joy", "score": 0.95},
                {"label": "excitement", "score": 0.42}
            ]
        }
    """
    # if model failed to load, use simple keyword-based fallback
    if _model is None or _tokenizer is None:
        return _fallback_predict(text)

    try:
        # tokenize the input text
        inputs = _tokenizer(
            text,
            return_tensors="pt",       # return PyTorch tensors
            padding=True,              # pad short texts
            truncation=True,           # truncate long texts
            max_length=128,            # max 128 tokens
        ).to(_device)

        # run model inference (no gradient computation)
        with torch.no_grad():
            outputs = _model(**inputs)

        # get probabilities using sigmoid (multi-label)
        logits = outputs.logits[0]                         # shape: (28,)
        probabilities = torch.sigmoid(logits).cpu().numpy() # to numpy array

        # get all emotions above threshold
        results = []
        for i, prob in enumerate(probabilities):
            if prob >= threshold:
                results.append({
                    "label": EMOTION_LABELS[i],
                    "score": round(float(prob), 4)
                })

        # sort by score (highest first)
        results.sort(key=lambda x: x["score"], reverse=True)

        # if no emotion passed threshold, return the highest one
        if not results:
            max_idx = int(np.argmax(probabilities))
            results = [{
                "label": EMOTION_LABELS[max_idx],
                "score": round(float(probabilities[max_idx]), 4)
            }]

        return {
            "top": results[0]["label"],
            "score": results[0]["score"],
            "all": results
        }

    except Exception as e:
        print(f"[Emotion Model] Prediction error: {e}")
        return _fallback_predict(text)


def _fallback_predict(text: str) -> dict:
    """
    Simple keyword-based emotion detection as fallback
    when the trained model is not available.
    """
    text_lower = text.lower()

    # simple keyword matching
    keyword_emotions = {
        "happy": "joy", "excited": "excitement", "love": "love",
        "sad": "sadness", "angry": "anger", "scared": "fear",
        "nervous": "nervousness", "grateful": "gratitude",
        "surprised": "surprise", "curious": "curiosity",
        "proud": "pride", "hopeful": "optimism",
        "confused": "confusion", "disappointed": "disappointment",
        "disgusted": "disgust", "embarrassed": "embarrassment",
        "relieved": "relief", "caring": "caring",
        "amused": "amusement", "amazed": "admiration",
    }

    for keyword, emotion in keyword_emotions.items():
        if keyword in text_lower:
            return {
                "top": emotion,
                "score": 0.70,  # moderate confidence for fallback
                "all": [{"label": emotion, "score": 0.70}]
            }

    # default to neutral
    return {
        "top": "neutral",
        "score": 0.50,
        "all": [{"label": "neutral", "score": 0.50}]
    }


def is_model_loaded() -> bool:
    """Check if the emotion model is loaded and ready."""
    return _model is not None and _tokenizer is not None
