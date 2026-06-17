# TripLink AI - Complete API Documentation

## Base Information
- **Base URL**: `/api/v1`
- **Authentication**: All protected routes require the header `Authorization: Bearer <JWT_TOKEN>`

## Standard Response Formats
We strictly enforce a unified response wrapper across all 16 modules.

**Success Response:**
```json
{
  "success": true,
  "message": "Description of what happened.",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Description of the error."
}
```

---

## 1. Authentication
- `POST /auth/register` - Create user account (returns OTP to email)
- `POST /auth/verify-otp` - Verify email OTP
- `POST /auth/resend-otp` - Resend OTP
- `POST /auth/login` - Login to receive JWT token

## 2. User Profile
- `GET /user/profile` - Get your profile
- `PUT /user/profile` - Update profile data
- `POST /user/onboarding` - Save initial interests and travel styles

## 3. Weather & Trending
- `GET /weather?city=Lahore` - Get current OpenWeather conditions (e.g. temp, humidity)
- `GET /weather/trending?city=Lahore` - Fetch top-rated places in a specific city

## 4. Search & Recommendations (Emotion-Aware)
- `GET /recommendations/search?q=Islam` - City autocomplete via Nominatim
- `GET /recommendations?city=X&emotion=joy&weather=sunny&timeOfDay=afternoon` - Get places scored dynamically by the Python DistilBERT microservice
- `GET /recommendations/place/:id` - Fetch single place details

## 5. Trips Management
- `POST /trips` - Create a new day-by-day itinerary
- `GET /trips` - Get list of all trips belonging to you
- `GET /trips/:id` - Fetch details of a single trip
- `DELETE /trips/:id` - Delete a trip

## 6. Emotion
- `POST /emotion/detect` - Extract `top` emotion and probability score from text payload. (Body: `{ "text": "I am so excited!" }`)

## 7. Companions & Requests
- `GET /companions/suggestions` - Match with optimal users based on shared cities, dates, and interests (AI collaborative filtering).
- `POST /companions/request` - Send a companion connection request
- `PUT /companions/request/:id` - Accept/reject request
- `GET /companions/requests` - See all pending incoming/outgoing requests
- `GET /companions/my` - See connected companions
- `POST /companions/block/:userId` - Safely block a user
- `POST /companions/report/:userId` - Report a user for moderation

## 8. Chat
- `POST /chat/:companionId` - Send a new message to an accepted companion
- `GET /chat/:companionId` - Get full chat history

## 9. Diary
- `POST /diary` - Create a private or public diary entry (photos, notes, places, tagged friends)
- `GET /diary` - Get all diaries
- `GET /diary/:id` - Get a specific diary entry
- `PUT /diary/:id` - Update an entry
- `DELETE /diary/:id` - Delete an entry

## 10. Routes (OpenRouteService)
- `GET /routes?originLat=X&originLon=Y&destLat=A&destLon=B&mood=happy` - Returns multiple route options (Car, Walking) dynamically ranked based on the user's detected mood!
