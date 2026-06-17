// companion.routes.js
// Defines companion matching and safety API endpoints
// All routes require authentication (JWT token)
// All routes start with /api/v1/companions/ (set in app.js)

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const {
    getSuggestions,
    sendRequest,
    respondToRequest,
    getRequests,
    getMyCompanions,
    blockUser,
    reportUser
} = require('../controllers/companion.controller');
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
// GET /api/v1/companions/suggestions?city=Lahore&dateFrom=...&dateTo=...
// Get suggested companions for a trip
// ─────────────────────────────────────────────
router.get('/suggestions', protect, getSuggestions);

// ─────────────────────────────────────────────
// POST /api/v1/companions/request
// Send companion request
// ─────────────────────────────────────────────
router.post('/request', protect, [
    body('receiverId')
        .notEmpty().withMessage('Receiver ID is required'),

    body('tripCity')
        .trim()
        .notEmpty().withMessage('Trip city is required'),

    validate
], sendRequest);

// ─────────────────────────────────────────────
// PUT /api/v1/companions/request/:id
// Accept or reject companion request
// ─────────────────────────────────────────────
router.put('/request/:id', protect, [
    body('status')
        .isIn(['accepted', 'rejected']).withMessage('Status must be "accepted" or "rejected"'),

    validate
], respondToRequest);

// ─────────────────────────────────────────────
// GET /api/v1/companions/requests
// Get all my companion requests (sent + received)
// ─────────────────────────────────────────────
router.get('/requests', protect, getRequests);

// ─────────────────────────────────────────────
// GET /api/v1/companions/my
// Get my connected companions
// ─────────────────────────────────────────────
router.get('/my', protect, getMyCompanions);

// ─────────────────────────────────────────────
// POST /api/v1/companions/block/:userId
// Block a companion
// ─────────────────────────────────────────────
router.post('/block/:userId', protect, blockUser);

// ─────────────────────────────────────────────
// POST /api/v1/companions/report/:userId
// Report a companion
// ─────────────────────────────────────────────
router.post('/report/:userId', protect, reportUser);

module.exports = router;