# 🌟 Recommendation Module: Technical Logic Report

This report explains the inner workings of the **TripLink AI Recommendation Engine**. It covers how the system discovers landmarks, scores them based on user profiles, and uses a hybrid AI approach to deliver personalized travel suggestions.

---

## 🚀 1. System Overview
The Recommendation Module is a multi-stage pipeline designed to provide high-quality travel landmarks even in cities where the database is initially empty. It combines real-time data harvesting (Google Places) with advanced machine learning (Python AI Service) to rank places by relevance to the user's specific context.

---

## 📡 2. Data Discovery (The "Deep Discovery" Engine)
TripLink AI doesn't just rely on static lists. It has a proactive discovery layer.

### How it works:
1.  **Sparse Data Detection**: When a user searches for a city, the system checks MongoDB. If there are fewer than **15 places** available, it triggers **Deep Discovery**.
2.  **Triple Discovery Mode**: The system performs three parallel searches via the **Google Places API (New)**:
    *   **Sights**: Tourist attractions, museums, landmarks.
    *   **Nature**: Parks, hiking trails, national parks.
    *   **Culture**: Restaurants, cafes, cultural centers.
3.  **Normalization**: Categorical data from Google (e.g., `primaryType`) is mapped to our internal architecture (Nature, Culture, Adventure, etc.) using `getProjectCategory`.
4.  **Persistence**: Discovered icons, descriptions, and coordinates are "Upserted" (Updated or Inserted) into our database to ensure high performance for future users.

---

## 🧠 3. Scoring & Ranking Logic
Once candidates are retrieved from the database, they undergo a **Stage 3 Hybrid Ranking** process.

### A. Primary Mode: Python AI Microservice
The system first attempts to call the dedicated Python AI service.
*   **Input**: Candidate list + User Interests + Current Emotion + Weather + Time of Day.
*   **Process**: The AI models perform semantic matching between the user's profile and the landmarks' descriptions/tags.
*   **Result**: Returns a ranked list with specific "Match Reasons."
*   **Blending**: Node.js blends the AI score (70% weight) with the landmark's public rating (30% weight) for the final score.

### B. Fallback Mode: Weighted Manual Scoring
If the AI service is offline, the system gracefully falls back to a **Multi-Factor Weighted Algorithm**:

| Factor | Weight | Examples |
| :--- | :--- | :--- |
| **Direct Interest Match** | **+10 pts** | User likes 'Nature' → Place is 'Nature' |
| **Emotion Alignment** | **+5 pts** | User is 'Tired' → Nature/Food boost |
| **Travel Persona** | **+3 pts** | Traveling with 'Family' → Entertainment boost |
| **Keyword Analysis** | **+2 pts** | Name contains 'Lake' while seeking 'Nature' |

**Normalization**: The final sum is divided by 20 and capped at **1.0** for a consistent UI percentage display.

---

## 📸 4. Image Handling & Security
To keep API costs low and keys secure, the system uses a **Photography Proxy**:
*   Instead of exposing the Google Places API key in the frontend, the backend (`recommendation.controller.js`) provides a `/photo` endpoint.
*   This endpoint takes a photo reference, adds the secret API key internally, fetches the image from Google, and "pipes" the binary stream directly to the user's browser.
*   **Benefit**: Your API keys stay hidden, and you can implement custom caching on the server.

---

## 🛠️ 5. Key File Guidance for Handover

### Backend Files:
*   `src/controllers/recommendation.controller.js`: The brain that orchestrates the discovery and scoring.
*   `src/services/discovery.service.js`: Handles the logic for harvesting data from external APIs.
*   `src/services/googlePlaces.service.js`: Wrapper functions for the Google Places API.
*   `src/utils/category.util.js`: Maps complex external types to our 5-6 core project categories.

### How to Test:
1.  Clear a city from the database (e.g., delete places in "Murree").
2.  Search for that city in the app.
3.  Monitor the console — you will see `🔎 Starting Google-Powered Discovery...`
4.  The app will populate with 20-50 high-quality results automatically.

---

**Report Prepared By**: Antigravity AI
**Project**: TripLink AI Recommendation Module
**Date**: April 15, 2026
