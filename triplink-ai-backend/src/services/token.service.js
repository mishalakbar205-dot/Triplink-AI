// token.service.js
// Handles JWT token creation and verification

const jwt = require('jsonwebtoken');

// Generate a new token for a user
const generateToken = (userId) => {
    return jwt.sign(
        { userId: userId },
        // payload: what we encode inside token

        process.env.JWT_SECRET,
        // secret key: used to sign the token

        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        // expiry: token is valid for 7 days
    );
};

// Verify a token and return its data
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET);
        // Returns decoded payload if valid
        // e.g. { userId: "abc123", iat: 1234567, exp: 1234567 }
    } catch (error) {
        return null;
        // Returns null if token is invalid or expired
    }
};

module.exports = { generateToken, verifyToken };