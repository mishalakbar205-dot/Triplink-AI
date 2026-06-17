# 🚀 TripLink AI - Master API Testing Guide

This guide provides step-by-step instructions for testing every endpoint of the TripLink AI system, covering both the **Node.js Backend (v2)** and the **Python AI Microservice**.

---

## 🛠️ General Setup
- **Backend URL**: `http://localhost:5000/api/v1`
- **AI Service URL**: `http://localhost:8000`
- **Auth**: Most endpoints require a **Bearer Token**. Get this from the Login response.

---

## 🔐 1. Authentication Module (`/auth`)

### A. User Registration
- **Method**: `POST`
- **URL**: `/auth/register`
- **Body (JSON)**:
  ```json
  { "name": "Test User", "email": "test@example.com", "password": "password123" }
  ```

### B. User Login
- **Method**: `POST`
- **URL**: `/auth/login`
- **Body (JSON)**:
  ```json
  { "email": "test@example.com", "password": "password123" }
  ```
- **Action**: Copy the `token` from the response and paste it into the **Auth** tab of your tester.

---

## 👤 2. User & Profile Module (`/user`)

### A. Get Profile
- **Method**: `GET`
- **URL**: `/user/profile`

### B. Save Onboarding (Interests)
- **Method**: `POST`
- **URL**: `/user/onboarding`
- **Body (JSON)**:
  ```json
  { "interests": ["nature", "culture"], "budgetType": "midRange", "travelType": "solo" }
  ```

### C. Update Profile Photo (Cloudinary)
- **Method**: `PATCH`
- **URL**: `/user/profile-photo`
- **Tool**: Use `tests/test-upload.html` (Thunder Client free version doesn't support file uploads).
- **Field**: `photo` (Single file)

---

## 🏛️ 3. Recommendations & Discovery (`/recommendations` & `/weather`)

### A. Get Smart Recommendations
- **Method**: `GET`
- **URL**: `/recommendations?city=Lahore&emotion=joy`
- **Feature**: Uses AI scoring + Parallel Wikipedia enrichment.

### B. Search Autocomplete
- **Method**: `GET`
- **URL**: `/recommendations/search?q=Isla`
- **Feature**: Real-time city search via Photon.

### C. Trending Places
- **Method**: `GET`
- **URL**: `/weather/trending?city=Lahore`
- **Feature**: Returns top-rated professional spots.

---

## 🗺️ 4. Trips & Itineraries (`/trips`)

### A. One-Click Save (Trip + Plan)
- **Method**: `POST`
- **URL**: `/trips`
- **Body (JSON)**:
  ```json
  {
    "city": "Lahore", "dateFrom": "2026-05-01", "dateTo": "2026-05-05", 
    "itinerary": [ { "day": 1, "timeSlot": "morning", "placeId": "PLACE_ID_HERE" } ]
  }
  ```

### B. Manual Itinerary Save
- **Method**: `PUT`
- **URL**: `/trips/:id/save-itinerary`
- **Body (JSON)**: Use an array of `{ day, timeSlot, placeId }`.

---

## 📘 5. Travel Diary (`/diary`)

### A. Multiple Photo Upload
- **Method**: `POST`
- **URL**: `/diary/upload`
- **Field**: `photos` (Up to 5 files).
- **Tool**: Use `tests/test-upload.html`.

---

## 🧠 6. AI Microservice (Python - Port 8000)

### A. Health Check
- **Method**: `GET`
- **URL**: `http://localhost:8000/health`

### B. Predict Emotion (DistilBERT)
- **Method**: `POST`
- **URL**: `http://localhost:8000/predict-emotion`
- **Body (JSON)**: `{ "text": "I am so excited to see the mountains!" }`

### C. Score Recommendations
- **Method**: `POST`
- **URL**: `http://localhost:8000/recommend`
- **Body (JSON)**:
  ```json
  { "interests": ["nature"], "emotion": "joy", "city": "Skardu" }
  ```

---

## 🛡️ Reliability Features (Internal)
*   **Precision Guard**: Rejects unrelated Wikipedia data automatically.
*   **Mirror Retries**: Automatically switches Overpass servers if one is down.
*   **Parallel Enrichment**: Wikipedia data for Top 15 places fetched in parallel.
