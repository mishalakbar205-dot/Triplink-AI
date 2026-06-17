// route.routes.js
// Defines route planning API endpoint
// Route requires authentication (JWT token)
// Route starts with /api/v1/routes/ (set in app.js)

const express = require('express');
const router = express.Router();

const { getRoutes, redirectInDrive } = require('../controllers/route.controller');
const { protect } = require('../middleware/auth.middleware');

// ─────────────────────────────────────────────
// GET /api/v1/routes/redirect/indrive
// PUBLIC: Bridge for QR Code Scanning
// ─────────────────────────────────────────────
router.get('/redirect/indrive', redirectInDrive);

// ─────────────────────────────────────────────
// GET /api/v1/routes?origin=X&destination=Y&mood=excited
// Get Car, Bus, Walking routes ranked by mood
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/', protect, getRoutes);

module.exports = router;