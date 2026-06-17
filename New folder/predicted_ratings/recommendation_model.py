# ============================================================
# TripLink AI — Recommendation Model Loader
# Loads all recommendation models and provides
# get_recommendations() function
# ============================================================

import pickle                                   # load saved models
import numpy as np                              # numerical operations
import os                                       # file paths
from sklearn.metrics.pairwise import cosine_similarity  # for content-based filtering

# global variables for loaded models
_recommendation_model = None    # ML classifier
_le_emotion = None              # label encoder for emotions
_le_interest = None             # label encoder for interests
_le_weather = None              # label encoder for weather
_le_time = None                 # label encoder for time
_le_style = None                # label encoder for travel style
_le_category = None             # label encoder for place categories
_tfidf_vectorizer = None        # TF-IDF text vectorizer
_tfidf_matrix = None            # TF-IDF matrix for categories
_category_names = None          # list of category names
_predicted_ratings = None       # collaborative filtering predictions
_context_weights = None         # context-aware scoring weights


def load_recommendation_models(models_dir: str = "./models"):
    """
    Load all recommendation model files at server startup.
    Call this ONCE when the server starts.

    Args:
        models_dir: directory containing all .pkl model files
    """
    global _recommendation_model, _le_emotion, _le_interest, _le_weather
    global _le_time, _le_style, _le_category
    global _tfidf_vectorizer, _tfidf_matrix, _category_names
    global _predicted_ratings, _context_weights

    print(f"[Recommendation Model] Loading from: {models_dir}")

    try:
        # load the ML classifier
        _recommendation_model = pickle.load(
            open(os.path.join(models_dir, "recommendation_model.pkl"), "rb")
        )

        # load all label encoders
        _le_emotion = pickle.load(
            open(os.path.join(models_dir, "le_emotion.pkl"), "rb")
        )
        _le_interest = pickle.load(
            open(os.path.join(models_dir, "le_interest.pkl"), "rb")
        )
        _le_weather = pickle.load(
            open(os.path.join(models_dir, "le_weather.pkl"), "rb")
        )
        _le_time = pickle.load(
            open(os.path.join(models_dir, "le_time.pkl"), "rb")
        )
        _le_style = pickle.load(
            open(os.path.join(models_dir, "le_style.pkl"), "rb")
        )
        _le_category = pickle.load(
            open(os.path.join(models_dir, "le_category.pkl"), "rb")
        )

        # load TF-IDF models for content-based filtering
        _tfidf_vectorizer = pickle.load(
            open(os.path.join(models_dir, "tfidf_vectorizer.pkl"), "rb")
        )
        _tfidf_matrix = pickle.load(
            open(os.path.join(models_dir, "tfidf_matrix.pkl"), "rb")
        )
        _category_names = pickle.load(
            open(os.path.join(models_dir, "category_names.pkl"), "rb")
        )

        # load collaborative filtering predictions
        _predicted_ratings = pickle.load(
            open(os.path.join(models_dir, "predicted_ratings.pkl"), "rb")
        )

        # load context weights
        _context_weights = pickle.load(
            open(os.path.join(models_dir, "context_weights.pkl"), "rb")
        )

        print(f"[Recommendation Model] [OK] All models loaded!")
        print(f"[Recommendation Model] Categories: {len(_category_names)}")
        print(f"[Recommendation Model] Emotions: {len(_le_emotion.classes_)}")

    except Exception as e:
        print(f"[Recommendation Model] [FAIL] Failed to load: {e}")
        print("[Recommendation Model] Server will use fallback recommendations")
        _recommendation_model = None


def _content_based_recommend(interests: list, top_n: int = 10) -> list:
    """Content-based filtering using TF-IDF + cosine similarity."""
    if _tfidf_vectorizer is None:
        return []

    interest_descriptions = {
        "adventure": "adventure outdoor exciting thrilling extreme sports hiking",
        "culture": "culture history art museum heritage traditional",
        "food": "food dining cuisine restaurant eating cooking gourmet",
        "nature": "nature outdoor greenery plants wildlife scenery peaceful",
        "romantic": "romantic love couple intimate candlelight beautiful",
        "fitness": "fitness exercise workout health gym sports active",
        "social": "social group friends party fun entertainment gathering",
        "relaxing": "relaxing calm peaceful quiet spa meditation rest",
    }

    user_text = " ".join([interest_descriptions.get(i, i) for i in interests])
    user_vector = _tfidf_vectorizer.transform([user_text])
    similarities = cosine_similarity(user_vector, _tfidf_matrix)[0]

    top_indices = similarities.argsort()[::-1][:top_n]
    return [(_category_names[i], float(similarities[i])) for i in top_indices]


def _collaborative_recommend(emotion: str, interest: str,
                              style: str, top_n: int = 10) -> list:
    """Collaborative filtering using pre-computed matrix factorization."""
    if _predicted_ratings is None:
        return []

    key = (emotion, interest, style)
    if key in _predicted_ratings.index:
        scores = _predicted_ratings.loc[key].sort_values(ascending=False)
        return [(cat, float(score)) for cat, score in scores.head(top_n).items()]
    return []


def _context_aware_score(base_score: float, category: str,
                          emotion: str, weather: str, time_of_day: str) -> float:
    """Apply context-aware weight adjustments to base score."""
    if _context_weights is None:
        return base_score

    emotion_weights = _context_weights.get("emotion_weights", {})
    weather_weights = _context_weights.get("weather_weights", {})
    time_weights = _context_weights.get("time_weights", {})

    e_weight = emotion_weights.get(emotion, {}).get(category, 1.0)
    w_weight = weather_weights.get(weather, {}).get(category, 1.0)
    t_weight = time_weights.get(time_of_day, {}).get(category, 1.0)

    # penalty for outdoor places in bad weather
    outdoor = ["hiking_trail", "beach", "park", "cycling_path",
               "mountain_viewpoint", "sunset_point", "zoo"]
    if weather in ["rainy", "snowy"] and category in outdoor:
        w_weight *= 0.3

    # penalty for loud places when sad
    loud = ["nightclub", "amusement_park", "karaoke", "comedy_club"]
    sad = ["sadness", "grief", "disappointment", "fear"]
    if emotion in sad and category in loud:
        e_weight *= 0.5

    return round(base_score * e_weight * w_weight * t_weight, 4)


def get_recommendations(emotion: str, interests: list, weather: str,
                         time_of_day: str, travel_style: str = "solo",
                         user_history: list = None, top_n: int = 5) -> list:
    """
    Get hybrid recommendations combining all three methods.

    Args:
        emotion: detected emotion (e.g., "joy")
        interests: list of user interests (e.g., ["adventure", "food"])
        weather: current weather (e.g., "sunny")
        time_of_day: current time (e.g., "afternoon")
        travel_style: travel style (e.g., "solo")
        user_history: list of previously visited categories (None for new users)
        top_n: number of categories to return

    Returns:
        list of (category_name, score) tuples sorted by score
    """
    # if models not loaded, use fallback
    if _recommendation_model is None:
        return _fallback_recommendations(emotion, interests, weather, time_of_day)

    all_scores = {}

    # 1. Content-Based Filtering
    cb_results = _content_based_recommend(interests, top_n=15)
    for category, score in cb_results:
        all_scores[category] = {"content": score, "collaborative": 0, "context": 0}

    # 2. Collaborative Filtering
    interest_str = interests[0] if interests else "general"
    cf_results = _collaborative_recommend(emotion, interest_str, travel_style, top_n=15)
    for category, score in cf_results:
        if category not in all_scores:
            all_scores[category] = {"content": 0, "collaborative": 0, "context": 0}
        all_scores[category]["collaborative"] = score

    # 3. ML Model Prediction
    try:
        emotion_enc = _le_emotion.transform([emotion])[0]
        interest_enc = _le_interest.transform([interest_str])[0]
        weather_enc = _le_weather.transform([weather])[0]
        time_enc = _le_time.transform([time_of_day])[0]
        style_enc = _le_style.transform([travel_style])[0]

        feature_input = np.array([[emotion_enc, interest_enc, weather_enc,
                                    time_enc, style_enc]])

        if hasattr(_recommendation_model, 'predict_proba'):
            probs = _recommendation_model.predict_proba(feature_input)[0]
            for i, prob in enumerate(probs):
                cat = _le_category.inverse_transform(
                    [_recommendation_model.classes_[i]]
                )[0]
                if cat not in all_scores:
                    all_scores[cat] = {"content": 0, "collaborative": 0, "context": 0}
                all_scores[cat]["context"] = float(prob)
    except (ValueError, KeyError):
        pass

    # 4. Combine with weights
    has_history = user_history and len(user_history) > 0
    w_content = 0.40 if has_history else 0.60
    w_collab = 0.30 if has_history else 0.00
    w_context = 0.30 if has_history else 0.40

    final_scores = {}
    for category, scores in all_scores.items():
        base_score = (
            w_content * scores["content"] +
            w_collab * scores["collaborative"] +
            w_context * scores["context"]
        )
        final = _context_aware_score(
            max(base_score, 0.01), category, emotion, weather, time_of_day
        )
        final_scores[category] = final

    # sort and return top N
    sorted_results = sorted(final_scores.items(), key=lambda x: x[1], reverse=True)
    return sorted_results[:top_n]


def _fallback_recommendations(emotion: str, interests: list,
                               weather: str, time_of_day: str) -> list:
    """Fallback rule-based recommendations when models aren't loaded."""
    positive = ["joy", "excitement", "love", "amusement", "admiration",
                "approval", "optimism", "pride", "gratitude"]
    negative = ["anger", "sadness", "fear", "grief", "disappointment",
                "nervousness", "disgust"]

    indoor = ["museum", "cafe", "spa", "restaurant", "shopping_mall",
              "movie_theater", "library"]
    outdoor = ["park", "hiking_trail", "beach", "botanical_garden",
               "adventure_park"]
    calm = ["spa", "cafe", "meditation_center", "library", "park"]
    active = ["adventure_park", "amusement_park", "hiking_trail",
              "escape_room"]

    results = []

    if weather in ["rainy", "snowy"]:
        results = [(c, 0.7) for c in indoor[:5]]
    elif emotion in positive:
        results = [(c, 0.8) for c in (outdoor + active)[:5]]
    elif emotion in negative:
        results = [(c, 0.7) for c in calm[:5]]
    else:
        results = [(c, 0.6) for c in (indoor[:3] + outdoor[:2])]

    return results


def is_model_loaded() -> bool:
    """Check if recommendation models are loaded."""
    return _recommendation_model is not None
