// auth.routes.js
// Defines all authentication API endpoints
// All routes start with /api/v1/auth/ (set in app.js)

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
// express-validator validates request body before controller runs

const { register, verifyOTP, login, resendOTP, forgotPassword, resetPassword } = require('../controllers/auth.controller');
const { sendError } = require('../utils/response.util');

// ── Validation Middleware ──
// Checks validation results and returns errors if any
const validate = (req, res, next) => {
    const { validationResult } = require('express-validator');
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        // Get the first error message to show to user
        const firstError = errors.array()[0].msg;
        return sendError(res, 400, firstError, errors.array());
    }

    next();
    // If no errors, continue to the controller
};

// ... existing routes ...
// ─────────────────────────────────────────────
// POST /api/v1/auth/register
// Creates a new account and sends OTP
// ─────────────────────────────────────────────
router.post('/register', [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required'),
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please enter a valid email'),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validate
], register);

// ─────────────────────────────────────────────
// POST /api/v1/auth/verify-otp
// Verifies OTP and activates account
// ─────────────────────────────────────────────
router.post('/verify-otp', [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please enter a valid email'),
    body('otp')
        .trim()
        .notEmpty().withMessage('OTP is required')
        .isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 digits'),
    validate
], verifyOTP);

// ─────────────────────────────────────────────
// POST /api/v1/auth/login
// Authenticates user with email and password
// ─────────────────────────────────────────────
router.post('/login', [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please enter a valid email'),
    body('password')
        .notEmpty().withMessage('Password is required'),
    validate
], login);

// ─────────────────────────────────────────────
// POST /api/v1/auth/resend-otp
// Sends a new OTP to user's email
// ─────────────────────────────────────────────
router.post('/resend-otp', [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please enter a valid email'),
    validate
], resendOTP);

// ─────────────────────────────────────────────
// POST /api/v1/auth/forgot-password
// Generates OTP for password reset and sends email
// ─────────────────────────────────────────────
router.post('/forgot-password', [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please enter a valid email'),
    validate
], forgotPassword);

// ─────────────────────────────────────────────
// POST /api/v1/auth/reset-password
// Verifies OTP and updates user's password
// ─────────────────────────────────────────────
router.post('/reset-password', [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please enter a valid email'),
    body('otp')
        .trim()
        .notEmpty().withMessage('OTP is required')
        .isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 digits'),
    body('newPassword')
        .notEmpty().withMessage('New Password is required')
        .isLength({ min: 6 }).withMessage('New Password must be at least 6 characters'),
    validate
], resetPassword);

module.exports = router;
