// auth.controller.js
// Handles all authentication logic: register, verify OTP, login, resend OTP

const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateOTP, getOTPExpiry, isOTPValid } = require('../services/otp.service');
const { sendOTPEmail, sendPasswordResetEmail } = require('../services/email.service');
const { generateToken } = require('../services/token.service');
const { sendSuccess, sendError } = require('../utils/response.util');

// ─────────────────────────────────────────────
// POST /api/v1/auth/register
// Creates a new user account and sends OTP email
// ─────────────────────────────────────────────
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        // Extract name, email, password from request body

        // Check if user already exists with this email
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return sendError(res, 400, 'Email already registered. Please login.');
        }

        // Hash the password before saving
        // 10 = salt rounds (how many times bcrypt scrambles the password)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate 6-digit OTP and its expiry time
        const otp = generateOTP();
        const otpExpiry = getOTPExpiry();

        // Check if this email is the designated admin email
        const userRole = (email === process.env.ADMIN_EMAIL) ? 'admin' : 'user';

        // Create new user in MongoDB
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            otp,
            otpExpiry,
            role: userRole,
            isVerified: false
            // User starts as unverified until OTP is confirmed
        });

        // Send OTP email to user's email address
        const emailResult = await sendOTPEmail(email, otp, name);

        if (!emailResult.success) {
            // If email fails, still register but warn the user
            return sendSuccess(res, 201, 'Account created but OTP email failed. Use resend OTP.', {
                email: user.email
            });
        }

        // Return success with the user's email
        return sendSuccess(res, 201, 'Registration successful! OTP sent to your email.', {
            email: user.email
        });

    } catch (error) {
        console.error('❌ Register error:', error.message);
        return sendError(res, 500, 'Server error during registration.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/auth/verify-otp
// Verifies the OTP and activates the user account
// ─────────────────────────────────────────────
const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        // Extract email and OTP from request body

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return sendError(res, 404, 'User not found with this email.');
        }

        // Check if user is already verified
        if (user.isVerified) {
            return sendError(res, 400, 'Email is already verified. Please login.');
        }

        // Validate the OTP (checks match + expiry)
        const isValid = isOTPValid(user.otp, otp, user.otpExpiry);

        if (!isValid) {
            return sendError(res, 400, 'Invalid or expired OTP. Please request a new one.');
        }

        // OTP is valid — mark user as verified and clear OTP fields
        user.isVerified = true;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();
        // save() updates the user document in MongoDB

        // Generate JWT token for the newly verified user
        const token = generateToken(user._id);

        // Return token and user data
        return sendSuccess(res, 200, 'Email verified successfully!', {
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileCompleted: user.profileCompleted
            }
        });

    } catch (error) {
        console.error('❌ Verify OTP error:', error.message);
        return sendError(res, 500, 'Server error during OTP verification.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/auth/login
// Authenticates user with email and password
// ─────────────────────────────────────────────
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Extract email and password from request body

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return sendError(res, 404, 'No account found with this email.');
        }

        // Check if email is verified
        if (!user.isVerified) {
            return sendError(res, 403, 'Email not verified. Please verify OTP first.');
        }

        // Compare entered password with stored hashed password
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        // bcrypt.compare() hashes the entered password and compares with stored hash

        if (!isPasswordMatch) {
            return sendError(res, 401, 'Incorrect password.');
        }

        // Password is correct — generate JWT token
        const token = generateToken(user._id);

        // Return token and user data
        return sendSuccess(res, 200, 'Login successful!', {
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileCompleted: user.profileCompleted
            }
        });

    } catch (error) {
        console.error('❌ Login error:', error.message);
        return sendError(res, 500, 'Server error during login.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/auth/resend-otp
// Generates a new OTP and sends it via email
// ─────────────────────────────────────────────
const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        // Extract email from request body

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return sendError(res, 404, 'No account found with this email.');
        }

        // Check if user is already verified (no OTP needed)
        if (user.isVerified) {
            return sendError(res, 400, 'Email is already verified. Please login.');
        }

        // Generate new OTP and expiry
        const otp = generateOTP();
        const otpExpiry = getOTPExpiry();

        // Update user's OTP fields in database
        user.otp = otp;
        user.otpExpiry = otpExpiry;
        await user.save();

        // Send new OTP email
        const emailResult = await sendOTPEmail(email, otp, user.name);

        if (!emailResult.success) {
            return sendError(res, 500, 'Failed to send OTP email. Please try again.');
        }

        return sendSuccess(res, 200, 'New OTP sent to your email.');

    } catch (error) {
        console.error('❌ Resend OTP error:', error.message);
        return sendError(res, 500, 'Server error while resending OTP.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/auth/forgot-password
// Generates OTP for password reset and sends email
// ─────────────────────────────────────────────
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return sendError(res, 404, 'No account found with this email.');
        }

        // Generate OTP and expiry
        const otp = generateOTP();
        const otpExpiry = getOTPExpiry();

        // Update user
        user.otp = otp;
        user.otpExpiry = otpExpiry;
        await user.save();

        // Send Email
        const emailResult = await sendPasswordResetEmail(email, otp, user.name);

        if (!emailResult.success) {
            return sendError(res, 500, 'Failed to send reset email. Please try again.');
        }

        return sendSuccess(res, 200, 'Password reset OTP sent to your email.');

    } catch (error) {
        console.error('❌ Forgot Password error:', error.message);
        return sendError(res, 500, 'Server error during forgot password.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/auth/reset-password
// Verifies OTP and updates user's password
// ─────────────────────────────────────────────
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return sendError(res, 404, 'No account found with this email.');
        }

        // Validate OTP
        const isValid = isOTPValid(user.otp, otp, user.otpExpiry);

        if (!isValid) {
            return sendError(res, 400, 'Invalid or expired OTP. Please request a new one.');
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password and clear OTP
        user.password = hashedPassword;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        return sendSuccess(res, 200, 'Password has been reset successfully. You can now login.');

    } catch (error) {
        console.error('❌ Reset Password error:', error.message);
        return sendError(res, 500, 'Server error during password reset.');
    }
};

module.exports = { register, verifyOTP, login, resendOTP, forgotPassword, resetPassword };
