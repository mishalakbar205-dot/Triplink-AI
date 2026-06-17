// recommendation.routes.js
// Defines search, recommendation, and place detail API endpoints
// All routes require authentication (JWT token)
// All routes start with /api/v1/recommendations/ (set in app.js)

const express = require('express');
const router = express.Router();

const { searchCities, getRecommendations, getPlaceDetails, getGooglePhoto } = require('../controllers/recommendation.controller');
const { protect, optionalProtect } = require('../middleware/auth.middleware');

// ─────────────────────────────────────────────
// GET /api/v1/recommendations/search?q=Lah
// City autocomplete search
// optionalProtect: Works for both guests and logged-in users
// ─────────────────────────────────────────────
router.get('/search', optionalProtect, searchCities);

// ─────────────────────────────────────────────
// GET /api/v1/recommendations/photo?name=...
// Secure Google Photo Proxy (Streaming)
// PUBLIC: No auth needed
// ─────────────────────────────────────────────
router.get('/photo', getGooglePhoto);

// ─────────────────────────────────────────────
// GET /api/v1/recommendations?city=Lahore
// Get recommended places for a city
// optionalProtect: AI scoring applies if user is logged in
// ─────────────────────────────────────────────
router.get('/', optionalProtect, getRecommendations);

// ─────────────────────────────────────────────
// GET /api/v1/recommendations/place/:id
// Get single place details
// optionalProtect: Accessible by anyone
// ─────────────────────────────────────────────
router.get('/place/:id', optionalProtect, getPlaceDetails);

module.exports = router;