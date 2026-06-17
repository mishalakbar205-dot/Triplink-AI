# ============================================================
# TripLink AI — Python FastAPI Microservice
# Runs on port 8000
# Loads all .pkl models + DistilBERT emotion model
# Exposes /predict-emotion and /recommend endpoints
# Called by Node.js backend (never by clients directly)
# ============================================================

import sys
import os

# Add parent directory so we can import from predicted_ratings/
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

# Import our model modules
from predicted_ratings.emotion_model import (
    load_emotion_model,
    predict_emotion,
    is_model_loaded as is_emotion_loaded,
)
from predicted_ratings.recommendation_model import (
    load_recommendation_models,
    get_recommendations,
    is_model_loaded as is_recommendation_loaded,
)

# ── FastAPI App ──
app = FastAPI(
    title="TripLink AI Service",
    description="Emotion detection + place recommendations for TripLink",
    version="1.0.0",
)

# Allow Node.js backend to call this service
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response Schemas ──

class EmotionRequest(BaseModel):
    text: str


class EmotionResult(BaseModel):
    label: str
    score: float


class EmotionResponse(BaseModel):
    top: str
    score: float
    all: List[EmotionResult]


class RecommendRequest(BaseModel):
    emotion: str = "neutral"
    userInterests: List[str] = []
    weather: str = "sunny"
    timeOfDay: str = "afternoon"
    travelStyle: str = "solo"
    userId: Optional[str] = None
    userHistory: Optional[List[str]] = None


class RecommendationItem(BaseModel):
    category: str
    score: float
    rank: int
    matchReason: str


class RecommendResponse(BaseModel):
    success: bool
    recommendations: List[RecommendationItem]
    emotion: str
    totalResults: int


# ── Startup Event — Load Models Once ──

@app.on_event("startup")
def startup_load_models():
    """Load all AI models when the server starts."""
    models_dir = os.path.join(os.path.dirname(__file__), "..", "predicted_ratings")
    models_dir = os.path.abspath(models_dir)

    print(f"[AI Service] Models directory: {models_dir}")

    # Load recommendation models (.pkl files)
    load_recommendation_models(models_dir)

    # Load emotion model (DistilBERT)
    # Try local model first, then fall back to HuggingFace
    emotion_model_path = os.path.join(models_dir, "my_emotion_model")
    if os.path.exists(emotion_model_path):
        load_emotion_model(model_path=emotion_model_path)
    else:
        # Use a pre-trained GoEmotions model from HuggingFace
        print("[AI Service] Local emotion model not found, using HuggingFace model")
        load_emotion_model(
            hf_model_name="SamLowe/roberta-base-go_emotions"
        )

    print("[AI Service] ✅ Startup complete!")


# ── Health Check ──

@app.get("/health")
def health_check():
    """Check if all models are loaded and service is healthy."""
    return {
        "status": "ok",
        "emotion_model_loaded": is_emotion_loaded(),
        "recommendation_model_loaded": is_recommendation_loaded(),
    }


# ── Emotion Detection Endpoint ──

@app.post("/predict-emotion")
def predict_emotion_endpoint(request: EmotionRequest):
    """
    Detect emotion from text using DistilBERT.

    Input:  { "text": "I feel so happy today!" }
    Output: { "top": "joy", "score": 0.95, "all": [...] }
    """
    if not request.text or len(request.text.strip()) == 0:
        raise HTTPException(status_code=400, detail="Text is required")

    try:
        result = predict_emotion(request.text)
        return result
    except Exception as e:
        print(f"[AI Service] Emotion prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


# ── Recommendation Endpoint ──

@app.post("/recommend")
def recommend_endpoint(request: RecommendRequest):
    """
    Get AI-powered place category recommendations.

    Uses hybrid approach:
    - Content-Based Filtering (TF-IDF + Cosine Similarity)
    - Collaborative Filtering (ALS Matrix Factorization)
    - Context-Aware Reranking (weather + time + emotion)

    Input:  { "emotion": "joy", "userInterests": ["adventure", "food"], ... }
    Output: { "success": true, "recommendations": [...], "emotion": "joy", "totalResults": 5 }
    """
    try:
        # Get recommendations from the hybrid model
        results = get_recommendations(
            emotion=request.emotion,
            interests=request.userInterests if request.userInterests else ["general"],
            weather=request.weather,
            time_of_day=request.timeOfDay,
            travel_style=request.travelStyle,
            user_history=request.userHistory,
            top_n=10,
        )

        # Format response to match Node.js API contract
        recommendations = []
        for rank, (category, score) in enumerate(results, 1):
            recommendations.append(
                RecommendationItem(
                    category=category,
                    score=round(score, 4),
                    rank=rank,
                    matchReason=_generate_match_reason(
                        category, request.emotion, request.userInterests
                    ),
                )
            )

        return RecommendResponse(
            success=True,
            recommendations=recommendations,
            emotion=request.emotion,
            totalResults=len(recommendations),
        )

    except Exception as e:
        print(f"[AI Service] Recommendation error: {e}")
        raise HTTPException(
            status_code=500, detail=f"Recommendation failed: {str(e)}"
        )


def _generate_match_reason(category: str, emotion: str, interests: list) -> str:
    """Generate a human-readable reason for why a category was recommended."""
    reasons = []

    # Check if category relates to user interests
    interest_category_map = {
        "adventure": ["hiking_trail", "adventure_park", "cycling_path", "mountain_viewpoint"],
        "food": ["restaurant", "cafe", "food_court", "street_food"],
        "nature": ["park", "botanical_garden", "beach", "lake", "waterfall"],
        "culture": ["museum", "art_gallery", "heritage_site", "temple", "mosque"],
        "shopping": ["shopping_mall", "market", "bazaar"],
        "nightlife": ["nightclub", "bar", "comedy_club", "karaoke"],
        "religious": ["mosque", "temple", "church", "shrine"],
        "photography": ["sunset_point", "mountain_viewpoint", "scenic_spot"],
    }

    for interest in interests:
        if category in interest_category_map.get(interest, []):
            reasons.append(f"Matches your interest in {interest}")

    if emotion in ["joy", "excitement", "amusement", "admiration", "love", "optimism", "pride"]:
        reasons.append(f"Great for your {emotion} mood")
    elif emotion in ["sadness", "nervousness", "fear", "grief", "disappointment", "remorse"]:
        reasons.append("Recommended for relaxation and comfort")

    if not reasons:
        reasons.append("AI-recommended based on your profile")

    return ". ".join(reasons)


# ── Run Server ──

if __name__ == "__main__":
    print("[AI Service] 🚀 Starting TripLink AI Service on port 8000...")
    uvicorn.run(app, host="0.0.0.0", port=8000)
