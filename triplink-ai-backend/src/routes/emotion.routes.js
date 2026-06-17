// emotion.routes.js
// Defines emotion detection API endpoint
// Route requires authentication (JWT token)
// Route starts with /api/v1/emotion/ (set in app.js)

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const { detectEmotion } = require('../controllers/emotion.controller');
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
// POST /api/v1/emotion/detect
// Detect emotion from text or emoji
// Requires: JWT token in Authorization header
// Body: { text: "I'm feeling adventurous!" }
// ─────────────────────────────────────────────
router.post('/detect', protect, [
    body('text')
        .trim()
        .notEmpty().withMessage('Text is required for emotion detection'),

    validate
], detectEmotion);

module.exports = router;