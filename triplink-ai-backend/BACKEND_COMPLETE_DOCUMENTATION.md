# TripLink AI — Complete Backend Documentation

> **Version:** 1.0.0  
> **Tech Stack:** Node.js + Express.js + MongoDB Atlas + Socket.io + Python FastAPI  
> **Last Updated:** April 14, 2026

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Project Structure](#2-project-structure)
3. [Server Startup Flow](#3-server-startup-flow)
4. [Environment Variables](#4-environment-variables)
5. [Database Models (MongoDB Schemas)](#5-database-models-mongodb-schemas)
6. [Middleware](#6-middleware)
7. [API Reference](#7-api-reference)
   - [7.1 Authentication APIs](#71-authentication-apis)
   - [7.2 User & Onboarding APIs](#72-user--onboarding-apis)
   - [7.3 Weather & Trending APIs](#73-weather--trending-apis)
   - [7.4 Recommendation & Search APIs](#74-recommendation--search-apis)
   - [7.5 Trip Management APIs](#75-trip-management-apis)
   - [7.6 Emotion Detection API](#76-emotion-detection-api)
   - [7.7 Companion Matching APIs](#77-companion-matching-apis)
   - [7.8 Diary APIs](#78-diary-apis)
   - [7.9 Route Planning API](#79-route-planning-api)
8. [Services Layer (Business Logic)](#8-services-layer-business-logic)
9. [Utility Functions](#9-utility-functions)
10. [Real-Time Chat (WebSockets)](#10-real-time-chat-websockets)
11. [Python AI Microservice](#11-python-ai-microservice)
12. [Database Seeding](#12-database-seeding)
13. [How to Run](#13-how-to-run)

---

## 1. Architecture Overview

TripLink AI uses a **two-server architecture**:

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT APPS                             │
│             React.js (Web)  +  Flutter (Mobile)             │
│                   ↕ HTTP + WebSocket                        │
├─────────────────────────────────────────────────────────────┤
│                 NODE.JS BACKEND (Port 5000)                  │
│   Express.js  │  REST APIs  │  Socket.io  │  Middleware      │
│                   ↕ HTTP (internal)                          │
├─────────────────────────────────────────────────────────────┤
│               PYTHON AI SERVICE (Port 8000)                  │
│   FastAPI  │  DistilBERT Emotion  │  TF-IDF + ALS Hybrid     │
├─────────────────────────────────────────────────────────────┤
│                   EXTERNAL SERVICES                          │
│  MongoDB Atlas │ Google Places │ OpenWeather │ Cloudinary     │
│  Photon (OSM)  │ OpenRouteService │ Gmail SMTP               │
└─────────────────────────────────────────────────────────────┘
```

**Flow Summary:**
1. Client sends HTTP request → Node.js backend processes it.
2. If AI scoring/emotion detection is needed → Node.js calls Python AI service internally.
3. If place data is sparse → Node.js calls Google Places API for "Deep Discovery".
4. All data is stored/fetched from MongoDB Atlas.
5. Real-time chat uses WebSockets via Socket.io.
6. Images are uploaded to and served from Cloudinary.

---

## 2. Project Structure

```
triplink-ai-backend/
├── ai-service/                    # Python FastAPI AI microservice
│   ├── main.py                    # FastAPI app (emotion + recommendation endpoints)
│   └── requirements.txt           # Python dependencies
├── predicted_ratings/             # Pre-trained ML model files (.pkl)
├── src/
│   ├── config/
│   │   ├── cloudinary.js          # Cloudinary SDK configuration
│   │   ├── db.js                  # MongoDB Atlas connection
│   │   └── env.js                 # Environment variable loader + validator
│   ├── controllers/
│   │   ├── auth.controller.js     # Register, Login, OTP, Password Reset
│   │   ├── user.controller.js     # Profile, Onboarding, Photo Upload
│   │   ├── weather.controller.js  # Weather data + Trending places
│   │   ├── recommendation.controller.js  # Search, Recommendations, Place Details
│   │   ├── trip.controller.js     # Trip CRUD + Itinerary generation
│   │   ├── emotion.controller.js  # Emotion detection (AI + fallback)
│   │   ├── companion.controller.js # Companion matching + requests
│   │   ├── diary.controller.js    # Travel diary CRUD + photo upload
│   │   └── route.controller.js    # Navigation route planning
│   ├── data/
│   │   └── samplePlaces.js        # 100+ hardcoded Pakistani tourist places (fallback)
│   ├── middleware/
│   │   ├── auth.middleware.js      # JWT token verification (protect)
│   │   └── error.middleware.js     # Global error handler
│   ├── middlewares/
│   │   └── upload.middleware.js    # Multer file upload config (memory storage)
│   ├── models/
│   │   ├── User.js                # User schema
│   │   ├── Preference.js          # User interests & travel preferences
│   │   ├── Place.js               # Tourist place schema (local + Google)
│   │   ├── Trip.js                # Trip + day-by-day itinerary schema
│   │   ├── Diary.js               # Travel diary entry schema
│   │   ├── Companion.js           # Connected companion pair schema
│   │   ├── CompanionRequest.js    # Pending companion request schema
│   │   └── Chat.js                # Chat message schema
│   ├── routes/
│   │   ├── auth.routes.js         # /api/v1/auth/*
│   │   ├── user.routes.js         # /api/v1/user/*
│   │   ├── weather.routes.js      # /api/v1/weather/*
│   │   ├── recommendation.routes.js # /api/v1/recommendations/*
│   │   ├── trip.routes.js         # /api/v1/trips/*
│   │   ├── emotion.routes.js      # /api/v1/emotion/*
│   │   ├── companion.routes.js    # /api/v1/companions/*
│   │   ├── diary.routes.js        # /api/v1/diary/*
│   │   └── route.routes.js        # /api/v1/routes/*
│   ├── services/
│   │   ├── discovery.service.js   # Google Deep Discovery (fetch + save places)
│   │   ├── google.service.js      # Google Places API (New) — Nearby Search
│   │   ├── googlePlaces.service.js # Google Places Autocomplete + Nearby (Legacy)
│   │   ├── googleMaps.service.js  # Google Maps Directions API
│   │   ├── photon.service.js      # Photon/OSM city geocoding (coordinates)
│   │   ├── weather.service.js     # OpenWeatherMap API
│   │   ├── ors.service.js         # OpenRouteService (car/walking routes)
│   │   ├── email.service.js       # Gmail SMTP via Nodemailer
│   │   ├── otp.service.js         # OTP generation + validation
│   │   ├── token.service.js       # JWT creation + verification
│   │   ├── image.service.js       # Cloudinary upload + delete
│   │   └── trip.service.js        # Auto-itinerary generation logic
│   ├── sockets/
│   │   └── chat.socket.js         # Real-time chat with Socket.io
│   ├── utils/
│   │   ├── category.util.js       # Maps Google/AI tags → DB categories
│   │   ├── city.util.js           # City name normalization
│   │   └── response.util.js       # Standard API response format
│   ├── app.js                     # Express app setup (middleware + routes)
│   ├── server.js                  # Entry point (HTTP server + Socket.io)
│   └── seed.js                    # Database seeder script
├── .env                           # Environment variables (NEVER push to GitHub)
├── .gitignore                     # Ignored files (node_modules, .env, .venv, etc.)
├── package.json                   # Node.js dependencies
└── README.md
```

---

## 3. Server Startup Flow

When you run `npm run dev`, the following happens in order:

```
1. server.js loads
     ↓
2. require('./config/env')
   → dotenv reads .env file
   → Validates all required env vars exist
   → If any is missing, server STOPS with error
     ↓
3. require('./config/db')
   → connectDB() connects to MongoDB Atlas
   → Forces Google DNS (8.8.8.8) to fix Pakistani ISP DNS blocks
   → Forces IPv4 to prevent IPv6 timeouts
   → If connection fails, server STOPS
     ↓
4. require('./app')
   → Sets up Express middleware (CORS, JSON parser)
   → Registers all 9 route groups under /api/v1/
   → Adds 404 handler and global error handler
     ↓
5. http.createServer(app)
   → Creates raw HTTP server from Express app
     ↓
6. Socket.io initialized on the HTTP server
   → setupChatSockets(io) registers real-time chat events
     ↓
7. server.listen(PORT)
   → Server starts on port 5000
   → Graceful shutdown handlers registered (SIGINT, SIGTERM)
```

---

## 4. Environment Variables

The `.env` file must contain these variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/triplink` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `my_super_secret_key_123` |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |
| `EMAIL_USER` | Gmail address for sending OTP emails | `triplink.ai@gmail.com` |
| `EMAIL_PASS` | Gmail App Password (NOT regular password) | `abcd efgh ijkl mnop` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `dxxxxxxxxx` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `AbCdEfGhIjKlMnOpQrStUv` |
| `GOOGLE_PLACES_API_KEY` | Google Places API key | `AIzaSy...` |
| `GOOGLE_MAPS_API_KEY` | Google Maps Directions API key | `AIzaSy...` |
| `OPENWEATHER_API_KEY` | OpenWeatherMap API key | `a1b2c3d4e5f6...` |
| `ORS_API_KEY` | OpenRouteService API key | `5b3ce3597851110...` |
| `AI_SERVICE_URL` | Python AI service URL | `http://localhost:8000` |
| `OTP_EXPIRES_MINUTES` | OTP validity duration in minutes | `10` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |

**Required variables** (server won't start without these): `MONGODB_URI`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

---

## 5. Database Models (MongoDB Schemas)

### 5.1 User

| Field | Type | Description |
|-------|------|-------------|
| `name` | String (required) | User's full name |
| `email` | String (required, unique) | Email address (stored lowercase) |
| `password` | String (required) | Bcrypt hashed password (min 6 chars) |
| `isVerified` | Boolean | `true` after OTP verification |
| `otp` | String | Current OTP code (null when not pending) |
| `otpExpiry` | Date | OTP expiration timestamp |
| `profileCompleted` | Boolean | `true` after onboarding flow |
| `profilePhoto` | String | Cloudinary URL of profile picture |
| `bio` | String | User bio (max 500 chars) |
| `location` | String | User's location (default: "Pakistan") |
| `website` | String | User's website URL |
| `coverImage` | String | Cover image URL (default: Unsplash beach) |
| `isActive` | Boolean | `false` if user is blocked |
| `createdAt` | Date | Auto-generated by Mongoose |
| `updatedAt` | Date | Auto-generated by Mongoose |

### 5.2 Preference

| Field | Type | Description |
|-------|------|-------------|
| `userId` | ObjectId → User (unique) | Each user has exactly ONE preference document |
| `interests` | [String] | Array from: `nature, food, adventure, culture, shopping, nightlife, religious, photography` |
| `budgetType` | String | `normal`, `midRange`, or `luxury` |
| `travelType` | String | `solo`, `couple`, `family`, or `group` |
| `transportPreference` | String | `public`, `private`, or `any` |

### 5.3 Place

| Field | Type | Description |
|-------|------|-------------|
| `name` | String (required) | Place name (e.g., "Badshahi Mosque") |
| `city` | String (required) | City name (e.g., "Lahore") |
| `province` | String (enum) | Punjab, Sindh, KPK, Balochistan, Gilgit-Baltistan, AJK, ICT, Unknown |
| `category` | String (required, enum) | `historical, nature, religious, food, adventure, cultural, entertainment, shopping, other` |
| `tags` | [String] | Specific tags (e.g., `["mosque", "religious", "tourist_attraction"]`) |
| `description` | String | Place description |
| `rating` | Number | 0.0 to 5.0 (default: 4.0) |
| `totalReviews` | Number | Number of reviews (default: 1) |
| `images` | [String] | Array of image URLs |
| `location` | GeoJSON Point | `{ type: "Point", coordinates: [longitude, latitude] }` |
| `bestTime` | [String] | Best months/seasons to visit |
| `isActive` | Boolean | Whether the place is visible |
| `google_place_id` | String | Google Places API ID (for deduplication) |
| `source` | String | `local` (seeded), `google` (discovered), or `overpass` (legacy) |

**Index:** `2dsphere` on `location` field for geospatial queries.

### 5.4 Trip

| Field | Type | Description |
|-------|------|-------------|
| `userId` | ObjectId → User | The user who created this trip |
| `city` | String (required) | Destination city |
| `dateFrom` | Date (required) | Trip start date |
| `dateTo` | Date (required) | Trip end date |
| `numberOfPeople` | Number | How many travelers (min: 1) |
| `emotion` | String | User's emotion at planning time (from DistilBERT) |
| `weather` | String | Weather at planning time |
| `timeOfDay` | String | Time of day when planned |
| `itinerary` | Array of `{ day: Number, timeSlot: String, placeId: ObjectId }` | Day-by-day schedule |
| `status` | String | `upcoming`, `ongoing`, or `completed` |
| `isSaved` | Boolean | Whether the trip is pinned to user's collection |

### 5.5 Diary

| Field | Type | Description |
|-------|------|-------------|
| `userId` | ObjectId → User | Entry owner |
| `tripId` | ObjectId → Trip | Linked trip (optional) |
| `title` | String (required) | Diary title |
| `notes` | String | Personal notes |
| `photos` | [String] | Array of Cloudinary photo URLs |
| `placesVisited` | [ObjectId → Place] | Places visited during this entry |
| `taggedCompanion` | ObjectId → User | Tagged travel companion |
| `mood` | String | Mood during the trip |
| `visibility` | String | `public` or `private` |

### 5.6 Companion

| Field | Type | Description |
|-------|------|-------------|
| `user1` | ObjectId → User | First user in the companion pair |
| `user2` | ObjectId → User | Second user in the companion pair |
| `sharedCity` | String | The city both users plan to visit |
| `connectedAt` | Date | When the connection was established |
| `isBlocked` | Boolean | `true` if one user blocked the other |
| `blockedBy` | ObjectId → User | ID of user who blocked |

### 5.7 CompanionRequest

| Field | Type | Description |
|-------|------|-------------|
| `senderId` | ObjectId → User | Who sent the request |
| `receiverId` | ObjectId → User | Who receives the request |
| `tripCity` | String | The shared trip city |
| `tripDates` | `{ from: Date, to: Date }` | Trip date range |
| `status` | String | `pending`, `accepted`, `rejected`, or `blocked` |

### 5.8 Chat

| Field | Type | Description |
|-------|------|-------------|
| `senderId` | ObjectId → User | Who sent the message |
| `receiverId` | ObjectId → User | Who receives the message |
| `message` | String (required) | Message text |
| `isRead` | Boolean | `true` after receiver reads it |
| `createdAt` | Date | When the message was sent |

---

## 6. Middleware

### 6.1 Auth Middleware (`auth.middleware.js`)

**Purpose:** Protects routes that require login. Runs **before** the controller.

**How it works:**
1. Reads the `Authorization` header from the request.
2. Expects format: `Bearer <JWT_TOKEN>`.
3. Extracts the token and verifies it using `jwt.verify()`.
4. Finds the user in MongoDB from the decoded `userId`.
5. Attaches the user object to `req.user` so controllers can access it.
6. If token is missing, invalid, or expired → returns `401 Unauthorized`.

### 6.2 Error Middleware (`error.middleware.js`)

**Purpose:** Global error handler. Catches ANY unhandled error from controllers so the server never crashes.

**Handles:**
- **Mongoose ValidationError** → 400 with validation messages
- **Mongoose CastError** (invalid ObjectId) → 400
- **Duplicate Key Error** (code 11000) → 400
- **JsonWebTokenError** → 401
- **TokenExpiredError** → 401
- **All other errors** → 500 Internal Server Error

### 6.3 Upload Middleware (`upload.middleware.js`)

**Purpose:** Handles file uploads using `multer` with **memory storage** (stores files as buffers, never saves to disk).

**Configuration:**
- **Allowed file types:** JPEG, JPG, PNG, WEBP only
- **Max file size:** 5 MB
- **Storage:** Memory (perfect for streaming to Cloudinary)

### 6.4 Validation Middleware

Each route file defines its own inline `validate` middleware using `express-validator`:
1. Route defines validation rules (e.g., `body('email').isEmail()`).
2. `validate()` checks `validationResult(req)`.
3. If errors exist → returns `400` with the first error message.
4. If no errors → calls `next()` to continue to the controller.

---

## 7. API Reference

> **Base URL:** `http://localhost:5000/api/v1`  
> **Auth:** All routes except `/auth/*` and `/recommendations/photo` require `Authorization: Bearer <token>` header.

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "message": "Operation successful.",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description.",
  "errors": [ ... ]  // Only present for validation errors
}
```

---

### 7.1 Authentication APIs

Base path: `/api/v1/auth`

#### `POST /register`

Creates a new user account and sends OTP to email.

**Request Body:**
```json
{
  "name": "Ali Khan",
  "email": "ali@example.com",
  "password": "mypassword123"
}
```

**Logic:**
1. Check if email already exists in DB → if yes, return error.
2. Hash the password using `bcrypt` with 10 salt rounds.
3. Generate 6-digit random OTP and set 10-minute expiry.
4. Create user in MongoDB with `isVerified: false`.
5. Send styled HTML OTP email using Gmail SMTP (Nodemailer).
6. Return success with user's email.

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful! OTP sent to your email.",
  "data": { "email": "ali@example.com" }
}
```

---

#### `POST /verify-otp`

Verifies OTP and activates the user account.

**Request Body:**
```json
{
  "email": "ali@example.com",
  "otp": "847291"
}
```

**Logic:**
1. Find user by email.
2. Check if already verified → if yes, tell user to login.
3. Validate OTP: check if it matches AND is not expired (within 10 minutes).
4. If valid → set `isVerified: true`, clear OTP fields.
5. Generate JWT token (valid for 7 days).
6. Return token + user data.

**Response (200):**
```json
{
  "success": true,
  "message": "Email verified successfully!",
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": "...", "name": "Ali Khan", "email": "ali@example.com", "profileCompleted": false }
  }
}
```

---

#### `POST /login`

Authenticates user with email and password.

**Request Body:**
```json
{
  "email": "ali@example.com",
  "password": "mypassword123"
}
```

**Logic:**
1. Find user by email → if not found, return 404.
2. Check if `isVerified` is true → if not, tell user to verify first (403).
3. Compare entered password with stored hash using `bcrypt.compare()`.
4. If password doesn't match → return 401.
5. Generate JWT token and return it with user data.

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful!",
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": "...", "name": "Ali Khan", "email": "ali@example.com", "profileCompleted": true }
  }
}
```

---

#### `POST /resend-otp`

Generates a new OTP and sends it to user's email.

**Request Body:**
```json
{ "email": "ali@example.com" }
```

**Logic:**
1. Find user → if already verified, return error.
2. Generate new OTP + expiry.
3. Update user's OTP fields in DB.
4. Send new OTP email.

---

#### `POST /forgot-password`

Sends a password reset OTP to user's email.

**Request Body:**
```json
{ "email": "ali@example.com" }
```

**Logic:**
1. Find user by email.
2. Generate OTP + expiry.
3. Send a styled password reset email (amber/yellow themed).

---

#### `POST /reset-password`

Verifies OTP and sets a new password.

**Request Body:**
```json
{
  "email": "ali@example.com",
  "otp": "123456",
  "newPassword": "newStrongPassword"
}
```

**Logic:**
1. Find user by email.
2. Validate OTP (matches + not expired).
3. Hash new password with bcrypt.
4. Update password, clear OTP fields.

---

### 7.2 User & Onboarding APIs

Base path: `/api/v1/user`  
**All routes require JWT authentication.**

#### `GET /profile`

Returns the logged-in user's profile with live stats.

**Logic:**
1. Fetch user from DB (excludes password, otp, otpExpiry).
2. Fetch user's preferences from `Preference` collection.
3. Calculate **live stats** in parallel:
   - Total trips count
   - Total diary entries count
   - Total companions count
4. Return user info + preferences + stats.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "Ali", "email": "...", "profilePhoto": "...", "bio": "...", "coverImage": "...", ... },
    "preferences": { "interests": ["nature", "food"], "budgetType": "midRange", "travelType": "solo", ... },
    "stats": { "trips": 3, "diaries": 5, "companions": 2 }
  }
}
```

---

#### `PUT /profile`

Updates profile fields (name, bio, location, website, coverImage, profilePhoto).

**Request Body:** Any subset of `{ name, bio, location, website, coverImage, profilePhoto }`.

**Logic:**
1. Build update object with only provided fields.
2. If no fields provided → return 400.
3. Use `findByIdAndUpdate()` with `runValidators: true`.

---

#### `PATCH /profile-photo`

Uploads/updates profile picture to Cloudinary.

**Request:** `multipart/form-data` with field name `photo`.

**Logic:**
1. Check if file was uploaded.
2. Get current user's old photo URL.
3. Upload new photo buffer to Cloudinary folder `triplink/profiles`.
4. Update user's `profilePhoto` in DB.
5. Delete old photo from Cloudinary (cleanup).

---

#### `POST /onboarding`

Saves user's interests and travel preferences (onboarding screens).

**Request Body:**
```json
{
  "interests": ["nature", "food", "adventure"],
  "budgetType": "midRange",
  "travelType": "solo",
  "transportPreference": "any"
}
```

**Logic:**
1. Check if preferences already exist for this user.
2. If yes → update existing preferences.
3. If no → create new `Preference` document.
4. Set user's `profileCompleted = true`.

---

#### `PATCH /change-password`

Changes password for a logged-in user.

**Request Body:**
```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456"
}
```

**Logic:**
1. Verify current password with `bcrypt.compare()`.
2. Hash new password.
3. Save to DB.

---

### 7.3 Weather & Trending APIs

Base path: `/api/v1/weather`  
**All routes require JWT authentication.**

#### `GET /?city=Lahore`

Returns current weather for a city using OpenWeatherMap API.

**Logic:**
1. Extract `city` from query params.
2. Normalize city name (remove suffixes like "Cantt", "Colony").
3. Call OpenWeatherMap API with `units=metric` (Celsius).
4. Return: temperature, condition, description, humidity, icon.

**Response (200):**
```json
{
  "data": {
    "weather": {
      "temperature": 32,
      "condition": "Clear",
      "description": "clear sky",
      "humidity": 45,
      "city": "Lahore",
      "icon": "01d"
    }
  }
}
```

---

#### `GET /trending?city=Lahore`

Returns top-10 rated places in a city (for Home Screen).

**Logic:**
1. Normalize city name.
2. Query MongoDB for active places in that city, sorted by `rating DESC` + `totalReviews DESC`, limit 10.
3. **Deep Discovery Trigger:** If less than 10 places found → call `discoverCityPlaces()` to fetch new places from Google Places API and save them to DB, then re-query.
4. Return the places.

---

### 7.4 Recommendation & Search APIs

Base path: `/api/v1/recommendations`  
**All routes require JWT authentication (except `/photo`).**

#### `GET /search?q=Lah`

City autocomplete search using Photon API (OpenStreetMap-based).

**Logic:**
1. Validate query is ≥ 2 characters.
2. Call Photon API (`photon.komoot.io`) with `countrycode=pk` (Pakistan only).
3. Filter results to only include actual settlements (cities, towns, villages) — excludes houses, streets, stations.
4. Sort by importance: city > town > village > hamlet.
5. Return top 5 matches with name, lat, lon, placeId.

**Response (200):**
```json
{
  "data": {
    "query": "Lah",
    "count": 3,
    "cities": [
      { "name": "Lahore, Punjab", "lat": 31.5204, "lon": 74.3587, "placeId": "12345" },
      ...
    ]
  }
}
```

---

#### `GET /?city=Lahore&emotion=joy&weather=sunny&timeOfDay=afternoon`

**The main recommendation engine.** Returns AI-scored places for a city.

**Logic (Multi-Step Pipeline):**

1. **Step 1 — Local Data Check:** Query MongoDB for active places in the city.
2. **Step 2 — Deep Discovery:** If < 15 places found → trigger `discoverCityPlaces()` (Google Places API multi-search) → re-query DB.
3. **Step 3 — AI Scoring (Primary):** Call Python AI service at `/recommend` with:
   - All places (id, name, category, tags, description, rating)
   - User's interests, travel style, emotion, weather, time of day
   - The AI returns category-level scores using **TF-IDF + ALS + Context Reranking**
   - Each place gets scored: **70% AI score + 30% rating-based score**
   - Bonus: +0.1 for tag matches with specific AI sub-categories
4. **Step 4 — Fallback Scoring (if AI is down):** Multi-Factor Weighted Scoring:
   - **Interest Matching (+10 points):** If place category matches user's interests
   - **Emotion Alignment (+5 points):** Happy/Excited → adventure/entertainment; Sad → nature/religious; Tired → nature/food
   - **Travel Style (+3 points):** Group/Family → entertainment/cultural; Solo → nature/religious
   - **Keyword Analysis (+2 points):** Name-based matching (e.g., "lake" → nature interest)
   - Score normalized to 0.0 – 1.0 range
5. **Sort** by score descending, return top 50.

**Response (200):**
```json
{
  "data": {
    "city": "Lahore",
    "totalResults": 35,
    "recommendations": [
      {
        "id": "...",
        "name": "Badshahi Mosque",
        "city": "Lahore",
        "category": "religious",
        "rating": 4.8,
        "images": ["..."],
        "location": { "type": "Point", "coordinates": [74.3109, 31.5882] },
        "score": "0.9542",
        "matchReason": "Top-rated religious spot matching your interests",
        "method": "ai"
      },
      ...
    ]
  }
}
```

---

#### `GET /place/:id`

Returns full details of a single place by MongoDB ID.

**Logic:** Simple `Place.findById(id)` query. Returns all fields including province, bestTime, source, google_place_id.

---

#### `GET /photo?name=places/.../photos/...`

**Secure Google Photo Proxy.** Streams Google Places photos to the frontend without exposing the API key.

**Why this exists:** Google Places photo URLs require an API key. Instead of sending the key to the frontend, the backend acts as a proxy:
1. Frontend requests: `/api/v1/recommendations/photo?name=places/ChIJ.../photos/AelY...`
2. Backend constructs the full Google URL with the API key appended.
3. Uses `axios` with `responseType: 'stream'` to pipe the image binary directly to the response.
4. Sets `Cache-Control: public, max-age=86400` (24-hour cache).

**Note:** This endpoint does NOT require JWT authentication because `<img>` tags cannot send Authorization headers.

---

### 7.5 Trip Management APIs

Base path: `/api/v1/trips`  
**All routes require JWT authentication.**

#### `POST /`

Creates a new trip with **auto-generated itinerary**.

**Request Body:**
```json
{
  "city": "Hunza",
  "dateFrom": "2026-04-20",
  "dateTo": "2026-04-25",
  "numberOfPeople": 2,
  "emotion": "excited",
  "weather": "sunny",
  "timeOfDay": "morning"
}
```

**Logic:**
1. Validate that `dateTo > dateFrom`.
2. If no manual itinerary is provided → call `generateAutoItinerary()`:
   - Resolve city coordinates using Photon API.
   - Fetch all places near those coordinates (geospatial `$near` query) OR by city name.
   - If < 15 places → trigger Deep Discovery.
   - **AI Scoring:** Call Python service for personalized rankings.
   - **Fallback Scoring:** Multi-factor weighted scoring (Interest +10, Emotion +5, Travel Style +3, Keywords +2).
   - **Anti-Fatigue Logic (Category Decay):** When building the day-by-day schedule, if a category (e.g., "religious") was already used in the same day, its score is penalized by -15 points. This ensures variety (you won't visit 3 mosques in one day).
   - Each day gets 3 time slots: morning, afternoon, evening.
3. Save trip to MongoDB with auto-generated itinerary.

**Response (201):**
```json
{
  "data": {
    "trip": {
      "id": "...",
      "city": "Hunza",
      "dateFrom": "2026-04-20",
      "dateTo": "2026-04-25",
      "numberOfPeople": 2,
      "emotion": "excited",
      "status": "upcoming",
      "itinerarySize": 18
    }
  }
}
```

---

#### `GET /`

Get all trips for the logged-in user. Supports `?saved=true` filter.

#### `GET /:id`

Get a single trip with **populated itinerary** (placeId → full Place data).

#### `DELETE /:id`

Delete a trip (owner-only check).

---

#### `PUT /:id/itinerary`

Generate itinerary from a list of Place IDs.

**Request Body:**
```json
{ "placeIds": ["place_id_1", "place_id_2", "place_id_3", ...] }
```

**Logic:**
1. Calculate trip duration in days.
2. Distribute places across days (3 slots per day: morning, afternoon, evening).
3. Assign places sequentially to slots.
4. Save and return populated itinerary.

---

#### `PUT /:id/save-itinerary`

Manually save a finalized itinerary from the frontend.

**Request Body:**
```json
{
  "itinerary": [
    { "day": 1, "timeSlot": "morning", "placeId": "..." },
    { "day": 1, "timeSlot": "afternoon", "placeId": "..." },
    ...
  ]
}
```

---

#### `PATCH /:id/toggle-save`

Pin or unpin a trip to the user's profile collection (toggles `isSaved` boolean).

---

### 7.6 Emotion Detection API

Base path: `/api/v1/emotion`  
**Requires JWT authentication.**

#### `POST /detect`

Detects emotion from user text.

**Request Body:**
```json
{ "text": "I'm so excited for this trip! 🤩" }
```

**Logic (3-tier fallback):**

1. **Primary — Python AI Service (DistilBERT):**
   - Sends text to `http://localhost:8000/predict-emotion`.
   - Uses RoBERTa GoEmotions model for multi-class emotion classification.
   - Returns top emotion + confidence score + all emotion scores.

2. **Fallback 1 — Emoji Matching:**
   - If Python service is down, check text for emojis.
   - Maps: 😊→happy, 🤩→excited, 😎→relaxed, 🏔️→adventurous, 😢→sad, ❤️→romantic, etc.
   - Confidence: 0.85.

3. **Fallback 2 — Keyword Matching:**
   - Scans text for emotion-related keywords.
   - 8 emotion categories with keyword lists (e.g., "excited" → `["excited", "thrilled", "amazing", ...]`).
   - Calculates match score per category, picks highest.
   - Confidence: 0.3–0.95 based on match strength.

**Response (200):**
```json
{
  "data": {
    "emotion": "excited",
    "confidence": 0.95,
    "method": "ai",
    "allEmotions": [
      { "label": "excitement", "score": 0.95 },
      { "label": "joy", "score": 0.82 },
      ...
    ]
  }
}
```

---

### 7.7 Companion Matching APIs

Base path: `/api/v1/companions`  
**All routes require JWT authentication.**

#### `GET /suggestions?city=Lahore&dateFrom=2026-03-20&dateTo=2026-03-25`

Find other users traveling to the same city around the same dates.

**Logic:**
1. Normalize city name.
2. Find trips to the same city by OTHER users (excludes current user).
3. Filter by date overlap (trips whose date range overlaps the query range).
4. Only include `upcoming` or `ongoing` trips.
5. For each potential companion:
   - Skip if they're already connected or have a pending request.
   - Fetch both users' preferences.
   - Calculate **Interest Match Score** = (shared interests / total interests).
6. Sort by match score descending.

**Response (200):**
```json
{
  "data": {
    "count": 2,
    "suggestions": [
      {
        "user": { "id": "...", "name": "Sara Ahmed", "profilePhoto": "..." },
        "trip": { "city": "Lahore", "dateFrom": "...", "dateTo": "..." },
        "matchScore": 0.75,
        "sharedInterests": ["nature", "food", "adventure"]
      }
    ]
  }
}
```

---

#### `POST /request`

Send a companion request.

**Request Body:**
```json
{
  "receiverId": "user_id_here",
  "tripCity": "Hunza",
  "tripDateFrom": "2026-04-20",
  "tripDateTo": "2026-04-25"
}
```

**Logic:**
1. Can't send to yourself.
2. Check if receiver exists.
3. Check for existing pending request → prevent duplicates.
4. Check for existing connection → prevent double-connecting.
5. Create `CompanionRequest` with status `pending`.

---

#### `PUT /request/:id`

Accept or reject a companion request.

**Request Body:**
```json
{ "status": "accepted" }
```

**Logic:**
1. Find request where current user is the receiver AND status is `pending`.
2. Update status to `accepted` or `rejected`.
3. **If accepted** → create a `Companion` document (permanent connection with `sharedCity`).

---

#### `GET /requests`

Get all companion requests (both sent and received).

#### `GET /my`

Get all connected companions (active, non-blocked). Always returns the OTHER user's info.

#### `POST /block/:userId`

Block a companion. Sets `isBlocked: true` and `blockedBy` on the Companion document.

#### `POST /report/:userId`

Report a companion for safety. Logs the report and auto-blocks the reported user.

---

### 7.8 Diary APIs

Base path: `/api/v1/diary`  
**All routes require JWT authentication.**

#### `POST /upload`

Upload up to 5 photos to Cloudinary for a diary entry.

**Request:** `multipart/form-data` with field name `photos` (array).

**Logic:** Uploads all files in parallel to Cloudinary folder `triplink/diaries`. Returns array of URLs.

---

#### `POST /`

Create a new diary entry.

**Request Body:**
```json
{
  "title": "My Hunza Valley Trip",
  "notes": "Amazing experience visiting Eagle's Nest...",
  "photos": ["https://cloudinary.com/..."],
  "placesVisited": ["place_id_1", "place_id_2"],
  "taggedCompanion": "user_id",
  "mood": "happy",
  "visibility": "public",
  "tripId": "trip_id"
}
```

---

#### `GET /`

Get all diary entries for the logged-in user. Populates linked trip info.

#### `GET /:id`

Get a single diary entry with full population (trip, places, companion, author). **Supports public diary viewing:** if visibility is `public`, any user can view it; if `private`, only the owner can.

#### `PUT /:id`

Update a diary entry (owner-only). Only updates provided fields.

#### `DELETE /:id`

Delete a diary entry (owner-only).

---

### 7.9 Route Planning API

Base path: `/api/v1/routes`  
**Requires JWT authentication.**

#### `GET /?originLat=31.52&originLon=74.35&destLat=31.58&destLon=74.31&mood=excited`

Get driving and walking routes between two coordinates using **OpenRouteService**.

**Logic:**
1. Validate all 4 coordinates are provided.
2. Fetch **car** and **walking** routes in parallel from ORS.
3. For each route: extract distance (km), duration (minutes), turn-by-turn steps, and geometry (coordinate path for map rendering).
4. **Mood-based ranking:**
   - `tired` → Car route first (prioritize comfort)
   - `happy`/`neutral` → Walking route first (prioritize exploration)
   - `excited` → Natural order (no preference)

**Response (200):**
```json
{
  "data": {
    "originCoords": { "lat": "31.52", "lon": "74.35" },
    "destCoords": { "lat": "31.58", "lon": "74.31" },
    "emotion": "excited",
    "totalRoutes": 2,
    "routes": [
      {
        "type": "driving-car",
        "distance": 8.5,
        "duration": 18,
        "steps": ["Head north on Mall Road", "Turn right onto...", ...],
        "geometry": [[74.35, 31.52], [74.34, 31.53], ...]
      },
      {
        "type": "foot-walking",
        "distance": 7.2,
        "duration": 85,
        "steps": ["Walk along...", ...],
        "geometry": [...]
      }
    ]
  }
}
```

---

## 8. Services Layer (Business Logic)

### 8.1 Discovery Service (`discovery.service.js`)

**Purpose:** Automatically discovers and saves new places for a city using Google Places API.

**"Triple Discovery" Mode:**
1. Get city coordinates using Photon API.
2. Perform **3 parallel Google searches** within a 50km radius:
   - **Sights:** `tourist_attraction`, `historical_landmark`, `museum`
   - **Nature:** `park`, `national_park`, `hiking_area`
   - **Culture:** `restaurant`, `cafe`, `market`, `cultural_center`
3. Combine results and deduplicate by Google Place ID.
4. Map Google categories to our DB categories using `CATEGORY_MAP`.
5. Generate proxied photo URLs (to hide API key).
6. **Upsert** to MongoDB (update if exists, insert if new).
7. **Fallback:** If Google returns < 15 results → also seed from `samplePlaces.js` (100+ hardcoded Pakistani places).

### 8.2 Google Service (`google.service.js`)

Calls the **Google Places API (New)** `searchNearby` endpoint. Uses `X-Goog-Api-Key` and `X-Goog-FieldMask` headers. Returns up to 20 results per search.

### 8.3 Weather Service (`weather.service.js`)

Calls OpenWeatherMap API in metric units. Returns temperature (°C), condition, description, humidity, icon code.

### 8.4 Photon Service (`photon.service.js`)

Free OSM-based geocoding service. Used for:
- City autocomplete search
- Getting city coordinates for geospatial queries

Filters: only settlements (city/town/village), Pakistan only, sorted by importance.

### 8.5 ORS Service (`ors.service.js`)

Calls OpenRouteService API for driving and walking routes. Uses `[longitude, latitude]` coordinate format. Returns distance (km), duration (min), steps, and full geometry path.

### 8.6 Trip Service (`trip.service.js`)

**Auto-itinerary generation** with Anti-Fatigue Logic.

**Algorithm:**
1. Resolve coordinates → fetch places (geospatial or city name).
2. If sparse → trigger Deep Discovery.
3. AI scoring via Python service (or fallback to multi-factor scoring).
4. **Day-by-day scheduling with Category Decay:**
   - For each day, track which categories have been used.
   - When evaluating candidates for a time slot, apply a **-15 point penalty** for each time the same category was already used that day.
   - This prevents repetitive itineraries (e.g., visiting 3 mosques in one day).
5. Fill 3 slots per day (morning, afternoon, evening).

### 8.7 Email Service (`email.service.js`)

Uses Nodemailer with Gmail SMTP. Sends two types of styled HTML emails:
- **OTP Verification:** Blue-themed email with large OTP code and 10-minute timer.
- **Password Reset:** Amber/yellow-themed email with reset code.

### 8.8 OTP Service (`otp.service.js`)

- `generateOTP()` → 6-digit random number as string
- `getOTPExpiry()` → current time + 10 minutes
- `isOTPValid(stored, entered, expiry)` → checks match AND not expired

### 8.9 Token Service (`token.service.js`)

- `generateToken(userId)` → JWT signed with `JWT_SECRET`, expires in 7 days
- `verifyToken(token)` → returns decoded payload or null if invalid

### 8.10 Image Service (`image.service.js`)

- `uploadImage(buffer, folder)` → Streams buffer to Cloudinary, returns secure URL
- `deleteImage(url)` → Extracts public ID from URL, calls `cloudinary.uploader.destroy()`

---

## 9. Utility Functions

### 9.1 Category Utility (`category.util.js`)

Maps 50+ specific Google/AI tags to 9 broad DB categories:

| Specific Tags | DB Category |
|---------------|-------------|
| hiking_trail, park, waterfall, beach, lake, zoo | `nature` |
| historical_site, museum, art_gallery, monument, fort | `historical` |
| mosque, temple, church, shrine | `religious` |
| restaurant, cafe, fine_dining, street_food_market | `food` |
| adventure_park, amusement_park, trampoline_park | `adventure` |
| shopping_mall, market, bazaar, bookstore | `shopping` |
| movie_theater, nightclub, bowling_alley | `entertainment` |
| cultural_center, theatre, library | `cultural` |
| gym, spa, swimming_pool | `other` |

### 9.2 City Utility (`city.util.js`)

`normalizeCityName(city)` removes:
- Everything after the first comma (e.g., "Lahore, Pakistan" → "Lahore")
- Administrative suffixes: Cantonment, Cantt, Colony, Town, Township, Scheme, Phase, Block, Sector, City, Area, etc.

### 9.3 Response Utility (`response.util.js`)

Ensures **every** API response follows the same structure:
- `sendSuccess(res, statusCode, message, data)` → `{ success: true, message, data }`
- `sendError(res, statusCode, message, errors)` → `{ success: false, message, errors? }`

---

## 10. Real-Time Chat (WebSockets)

**Technology:** Socket.io (runs on the same HTTP server as Express, port 5000).

### Connection Flow:
```
Frontend → io("http://localhost:5000", { auth: { token: "JWT_TOKEN" } })
        → Socket middleware verifies JWT
        → Socket is authenticated, user attached to socket.user
```

### Events:

| Event | Direction | Description |
|-------|-----------|-------------|
| `joinChat` | Client → Server | Join a chat room by companion ID. Verifies user is part of the companion pair and connection isn't blocked. |
| `sendMessage` | Client → Server | Send a message. Payload: `{ companionId, receiverId, message }`. Saves to DB and emits `newMessage` to the room. |
| `newMessage` | Server → Client | Broadcast new message to both users in the room (real-time). |
| `getHistory` | Client → Server | Get paginated chat history. Payload: `{ companionId, page, limit }`. Marks unread messages as read. |
| `chatHistory` | Server → Client | Returns chat history (sent only to the requester, not broadcast). |
| `error` | Server → Client | Error messages (e.g., "Not part of this connection", "Connection is blocked"). |
| `disconnect` | Client → Server | Automatic cleanup on disconnect. |

### Security:
- JWT authentication required for WebSocket connections.
- Users can only join rooms they're part of (verified against Companion doc).
- Blocked connections cannot send/receive messages.

---

## 11. Python AI Microservice

**Location:** `ai-service/main.py`  
**Framework:** FastAPI  
**Port:** 8000  
**Called by:** Node.js backend only (never by clients)

### Endpoints:

#### `GET /health`
Health check. Returns model loading status.

#### `POST /predict-emotion`
Emotion detection using **RoBERTa GoEmotions** model.

**Input:** `{ "text": "I feel so happy today!" }`  
**Output:** `{ "top": "joy", "score": 0.95, "all": [...] }`

**Model:** `SamLowe/roberta-base-go_emotions` from HuggingFace (or local model if available).

#### `POST /recommend`
AI-powered place category recommendations using **Hybrid ML Approach:**

1. **Content-Based Filtering:** TF-IDF + Cosine Similarity
2. **Collaborative Filtering:** ALS Matrix Factorization
3. **Context-Aware Reranking:** Adjusts scores based on weather + time of day + emotion

**Input:**
```json
{
  "emotion": "joy",
  "userInterests": ["adventure", "food"],
  "weather": "sunny",
  "timeOfDay": "afternoon",
  "travelStyle": "solo"
}
```

**Output:** Array of categories ranked by score with human-readable match reasons.

### How to Run:
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```

---

## 12. Database Seeding

**File:** `src/seed.js`  
**Run:** `npm run seed`

**What it does:**
1. Connects to MongoDB Atlas.
2. Checks if DB already has ≥ 20 places → if yes, skips.
3. Iterates through `samplePlaces.js` (100+ hardcoded Pakistani tourist places).
4. Inserts each place only if it doesn't already exist (by name + city).
5. Reports inserted vs. skipped counts.

**Sample Places include:** Badshahi Mosque, Faisal Mosque, Hunza Valley, Fairy Meadows, Mohenjo-daro, and 95+ more across all provinces.

---

## 13. How to Run

### Prerequisites
- Node.js 18+
- Python 3.9+ (for AI service)
- MongoDB Atlas cluster
- `.env` file configured

### Start Backend (Node.js)
```bash
cd triplink-ai-backend
npm install
npm run dev          # Development mode with auto-restart (nodemon)
# OR
npm start            # Production mode
```
Server starts at `http://localhost:5000`

### Start AI Service (Python)
```bash
cd triplink-ai-backend/ai-service
pip install -r requirements.txt
python main.py
```
AI service starts at `http://localhost:8000`

### Seed Database
```bash
npm run seed
```

### Test API
```bash
# Health check
curl http://localhost:5000/

# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"123456"}'

# Login (after verification)
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

# Get recommendations (with token)
curl http://localhost:5000/api/v1/recommendations?city=Lahore \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

> **Note:** The Python AI service is optional. If it is not running, the Node.js backend will automatically use the built-in fallback scoring algorithms for both emotion detection and recommendations. The app works fully without the AI service.
