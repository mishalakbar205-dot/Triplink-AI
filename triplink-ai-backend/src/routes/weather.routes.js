// weather.routes.js
// Defines weather and trending places API endpoints
// All routes require authentication (JWT token)
// All routes start with /api/v1/weather/ (set in app.js)

const express = require('express');
const router = express.Router();

const { getWeather, getTrending } = require('../controllers/weather.controller');
const { protect } = require('../middleware/auth.middleware');

// ─────────────────────────────────────────────
// GET /api/v1/weather?city=Lahore
// Get current weather for a city
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/', protect, getWeather);

// ─────────────────────────────────────────────
// GET /api/v1/weather/trending?city=Lahore
// Get top rated places in a city
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/trending', protect, getTrending);

module.exports = router;
