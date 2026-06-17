// user.routes.js
// Defines user profile and onboarding API endpoints
// All routes require authentication (JWT token)
// All routes start with /api/v1/user/ (set in app.js)

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');

const { getProfile, updateProfile, saveOnboarding, updateProfilePhoto, changePassword, getPublicProfile, toggleVisitedPlace } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const { sendError } = require('../utils/response.util');

// ── Validation Middleware ──
// Checks validation results and returns errors if any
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
// GET /api/v1/user/profile
// Get the logged-in user's profile + preferences
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.get('/profile', protect, getProfile);

// ─────────────────────────────────────────────
// PUT /api/v1/user/profile
// Update profile (name, profilePhoto)
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.put('/profile', protect, [
    body('name')
        .optional()
        .trim()
        .notEmpty().withMessage('Name cannot be empty'),
    // Name is optional but if provided, must not be empty

    body('profilePhoto')
        .optional()
        .trim()
        .notEmpty().withMessage('Profile photo URL cannot be empty'),
    // Profile photo URL is optional

    validate
], updateProfile);

// ─────────────────────────────────────────────
// PATCH /api/v1/user/profile-photo
// Upload/Update profile picture (Uploads to Cloudinary)
// Requires: JWT token + 'photo' file field in multipart/form-data
// ─────────────────────────────────────────────
router.patch('/profile-photo', protect, upload.single('photo'), updateProfilePhoto);

// ─────────────────────────────────────────────
// POST /api/v1/user/onboarding
// Save interests and travel preferences
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.post('/onboarding', protect, [
    body('interests')
        .optional()
        .isArray().withMessage('Interests must be an array')
        .custom((arr) => {
            const allowed = ['nature', 'food', 'adventure', 'culture', 'shopping', 'nightlife', 'religious', 'photography', 'wellness'];
            const invalid = arr.filter(item => !allowed.includes(item));
            if (invalid.length > 0) {
                throw new Error(`Invalid interests: ${invalid.join(', ')}. Allowed: ${allowed.join(', ')}`);
            }
            return true;
        }),
    // Interests must be from the allowed list

    body('budgetType')
        .optional()
        .isIn(['normal', 'midRange', 'mid_range', 'luxury']).withMessage('Invalid budget type'),

    body('travelType')
        .optional()
        .isIn(['solo', 'couple', 'family', 'group']).withMessage('Invalid travel style'),

    body('transportPreference')
        .optional()
        .isIn(['public_transport', 'private_car', 'any', 'public', 'private']).withMessage('Invalid transport preference'),

    validate
], saveOnboarding);

// ─────────────────────────────────────────────
// PATCH /api/v1/user/change-password
// Change password for a logged-in user
// Requires: JWT token in Authorization header
// ─────────────────────────────────────────────
router.patch('/change-password', protect, [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
    validate
], changePassword);

// ─────────────────────────────────────────────
// GET /api/v1/user/profile/:id
// Get public profile of ANY user by ID
// ─────────────────────────────────────────────
router.get('/profile/:id', protect, getPublicProfile);

// ─────────────────────────────────────────────
// PATCH /api/v1/user/visited/:placeId
// Toggle place visited status
// ─────────────────────────────────────────────
router.patch('/visited/:placeId', protect, toggleVisitedPlace);

module.exports = router;
