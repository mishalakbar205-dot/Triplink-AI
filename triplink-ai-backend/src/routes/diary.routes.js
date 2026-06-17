// diary.routes.js
// Defines diary CRUD API endpoints
// All routes require authentication (JWT token)
// All routes start with /api/v1/diary/ (set in app.js)

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const { createDiary, getDiaries, getDiary, updateDiary, deleteDiary, uploadDiaryPhotos } = require('../controllers/diary.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const { sendError } = require('../utils/response.util');

// ── Validation Middleware ──
// ... (omitted)

// ─────────────────────────────────────────────
// POST /api/v1/diary/upload
// Upload up to 5 photos to Cloudinary
// Requires: JWT token + 'photos' array field
// ─────────────────────────────────────────────
router.post('/upload', protect, upload.array('photos', 5), uploadDiaryPhotos);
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
// POST /api/v1/diary
// Create a new diary entry
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.post('/', protect, [
    body('title')
        .trim()
        .notEmpty().withMessage('Diary title is required'),

    body('visibility')
        .optional()
        .isIn(['public', 'private']).withMessage('Visibility must be "public" or "private"'),

    body('mood')
        .optional()
        .trim()
        .notEmpty().withMessage('Mood cannot be empty'),

    validate
], createDiary);

// ─────────────────────────────────────────────
// GET /api/v1/diary
// Get all my diary entries
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/', protect, getDiaries);

// ─────────────────────────────────────────────
// GET /api/v1/diary/:id
// Get single diary entry
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/:id', protect, getDiary);

// ─────────────────────────────────────────────
// PUT /api/v1/diary/:id
// Update diary entry (owner only)
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.put('/:id', protect, updateDiary);

// ─────────────────────────────────────────────
// DELETE /api/v1/diary/:id
// Delete diary entry (owner only)
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.delete('/:id', protect, deleteDiary);

module.exports = router;