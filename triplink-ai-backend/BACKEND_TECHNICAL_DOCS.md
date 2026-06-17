# TripLink AI: Backend Technical Documentation

## 1. System Architecture Overview
The TripLink AI backend is a robust, modular micro-ecosystem built with **Node.js** and **Express**, using **MongoDB Atlas** for persistence and a **Python AI Service** for advanced sentiment analysis and ranking.

### Tech Stack
- **Core Framework**: Node.js / Express.js
- **Database**: MongoDB Atlas (Mongoose ODM)
- **Real-time**: Socket.io (for future chat integration)
- **API Clients**: Axios
- **External APIs**: Photon (Komoot), Overpass API (OSM), OpenRouteService (ORS)

---

## 2. Core Modules & Services

### 🔍 City Search & Autocomplete
- **Service**: [photon.service.js](file:///c:/Users/SA/OneDrive/Desktop/university/New%20folder/triplink-ai-backend/src/services/photon.service.js)
- **Implementation**: Uses **Photon API** for superior "search-as-you-type" performance.
- **Filtering Logic**: Implements strict settlement filtering (cities, towns, villages) and prioritizes Pakistani locations to ensure relevance for the target market.

### 🌟 Smart Recommendation Engine
- **Service**: [overpass.service.js](file:///c:/Users/SA/OneDrive/Desktop/university/New%20folder/triplink-ai-backend/src/services/overpass.service.js)
- **Implementation**: A hybrid discovery system that bridges local data with global community data.
- **Workflow**:
    1.  **Check DB**: Attempts to fetch cached places for the requested city.
    2.  **Smart Radius Search**: If DB is sparse, fetches places within a **15km radius** of the city center using Overpass API.
    3.  **Emergency Fallback**: If APIs are down, triggers the **Zero-Fail System** using an internal library of Pakistani landmarks.
- **AI Scoring**: Integrates with the [Python AI Service](file:///c:/Users/SA/OneDrive/Desktop/university/New%20folder/triplink-ai-backend/ai-service/) to rank places based on user emotion, travel style, and weather.

### 🏛️ Wikimedia Enrichment System
- **Service**: [wiki.service.js](file:///c:/Users/SA/OneDrive/Desktop/university/New%20folder/triplink-ai-backend/src/services/wiki.service.js)
- **Implementation**: Performs dynamic "Data Enrichment" for newly discovered places.
- **Workflow**: 
    1.  Uses name-based search to find the correct Wikipedia entry.
    2.  Extracts the **Main Image URL** and a **Text Summary**.
    3.  Automates the population of `description` and `images` fields in the database, ensuring high-quality real-world data without manual entry.

### 🗺️ Multimodal Routing
- **Service**: [ors.service.js](file:///c:/Users/SA/OneDrive/Desktop/university/New%20folder/triplink-ai-backend/src/services/ors.service.js)
- **Implementation**: Fetches driving and walking routes via **OpenRouteService**.
- **Mood Ranking**: Routes are dynamically sorted based on user emotion. 
    - e.g., `mood=tired` prioritizes driving routes first.

### 👥 Companion Matching
- **Controller**: [companion.controller.js](file:///c:/Users/SA/OneDrive/Desktop/university/New%20folder/triplink-ai-backend/src/controllers/companion.controller.js)
- **Logic**: Suggests potential travel companions based on destination city and trip dates.
- **Safety**: Includes built-in mechanisms for blocking and reporting users.

---

## 3. The Recovery Audit Trail (Critical Improvements)

During the development and stabilization phase, several critical engineering hurdles were overcome:

### ✅ MongoDB Connectivity Fix
- **Problem**: Persistent `ETIMEOUT` errors using standard `mongodb+srv` strings.
- **Solution**: Reconfigured the stack to use **standard connection strings** with direct shard pointers and explicit database selection, bypassing DNS/SRV resolution issues common in certain network environments.

### ✅ Overpass API Stabilization
- **Problem**: Area-based searches for large cities (like Lahore) were causing 504 Gateway Timeouts.
- **Solution**: Implemented **Radius-based Smart Search** and a **Mirror Fallback System** that cycles through 4 different global mirrors (Germany, France, and Kumi Systems).

### ✅ Zero-Fail Emergency Fallback
- **Problem**: High reliance on external APIs made the system fragile during demonstration.
- **Solution**: Created a centralized [samplePlaces.js](file:///c:/Users/SA/OneDrive/Desktop/university/New%20folder/triplink-ai-backend/src/data/samplePlaces.js) library. The app now "self-heals" by seeding the DB from this library if external APIs fail.

---

## 4. API Endpoint Reference (Key Features)

| Endpoint | Method | Description | Primary Service |
| :--- | :--- | :--- | :--- |
| `/api/v1/auth/register` | POST | User registration | Auth |
| `/api/v1/recommendations/search` | GET | City autocomplete | Photon |
| `/api/v1/recommendations` | GET | AI-ranked places for a city | Overpass + AI |
| `/api/v1/routes` | GET | Mood-ranked multimodal routes | ORS |
| `/api/v1/companions/suggestions` | GET | Find trip partners | Companion |

---

## 5. Setup & Development
- **Start Local Server**: `npm run dev`
- **Seeding Database**: `npm run seed`
- **Environment**: Requires `.env` with `MONGODB_URI`, `ORS_API_KEY`, and `AI_SERVICE_URL`.

---
> [!TIP]
> **Pro-Tip for External APIs**: Always use the `Smart Search` (lat/lon) instead of name-based search to ensure the fastest response times and avoid "Area too large" errors in OSM.
