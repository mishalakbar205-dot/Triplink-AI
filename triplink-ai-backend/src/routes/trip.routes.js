// trip.routes.js
// Defines trip management API endpoints
// All routes require authentication (JWT token)
// All routes start with /api/v1/trips/ (set in app.js)

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const { createTrip, getTrips, getTrip, deleteTrip, generateItinerary, updateItinerary, toggleSaveTrip, getTripDayRoute } = require('../controllers/trip.controller');
const { protect } = require('../middleware/auth.middleware');
const { sendError } = require('../utils/response.util');

// ── Validation Middleware ──
const validate = (req, res, next) => {
    const { validationResult } = require('express-validator');
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const firstError = errors.array()[0].msg;
        return sendError(res, 400, firstError, errors.array());
    }

    next();
};

// ─────────────────────────────────────────────
// POST /api/v1/trips
// Create a new trip
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.post('/', protect, [
    body('city')
        .trim()
        .notEmpty().withMessage('City is required'),

    body('dateFrom')
        .notEmpty().withMessage('Start date is required')
        .isISO8601().withMessage('Start date must be a valid date'),

    body('dateTo')
        .notEmpty().withMessage('End date is required')
        .isISO8601().withMessage('End date must be a valid date'),

    body('numberOfPeople')
        .optional()
        .isInt({ min: 1 }).withMessage('Number of people must be at least 1'),

    validate
], createTrip);

// ─────────────────────────────────────────────
// GET /api/v1/trips
// Get all my trips
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/', protect, getTrips);

// ─────────────────────────────────────────────
// GET /api/v1/trips/:id
// Get single trip with populated itinerary
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/:id', protect, getTrip);

// ─────────────────────────────────────────────
// DELETE /api/v1/trips/:id
// Delete a trip (owner only)
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.delete('/:id', protect, deleteTrip);

// ─────────────────────────────────────────────
// PUT /api/v1/trips/:id/itinerary
// Generate and save itinerary for a trip
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.put('/:id/itinerary', protect, [
    body('placeIds')
        .isArray({ min: 1 }).withMessage('placeIds must be a non-empty array of Place IDs'),

    validate
], generateItinerary);

// ─────────────────────────────────────────────
// PUT /api/v1/trips/:id/save-itinerary
// MANUALLY save a finalized itinerary
// ─────────────────────────────────────────────
router.put('/:id/save-itinerary', protect, [
    body('itinerary')
        .isArray().withMessage('itinerary must be an array'),
    body('itinerary.*.day')
        .isInt({ min: 1 }).withMessage('Day must be a positive integer'),
    body('itinerary.*.timeSlot')
        .isIn(['morning', 'afternoon', 'evening']).withMessage('Time slot must be morning, afternoon, or evening'),
    body('itinerary.*.placeId')
        .isMongoId().withMessage('placeId must be a valid Mongo ID'),
    validate
], updateItinerary);

// ─────────────────────────────────────────────
// PATCH /api/v1/trips/:id/toggle-save
// Pin or unpin a trip to/from user profile collection
// ─────────────────────────────────────────────
router.patch('/:id/toggle-save', protect, toggleSaveTrip);

// ─────────────────────────────────────────────
// GET /api/v1/trips/:id/route/:day
// Get the professional road-route geometry for a specific day
// ─────────────────────────────────────────────
router.get('/:id/route/:day', protect, getTripDayRoute);

module.exports = router;
