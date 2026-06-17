// auth.middleware.js
// Protects routes that require login
// Checks JWT token on every protected request

const { verifyToken } = require('../services/token.service');
const { sendError } = require('../utils/response.util');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError(res, 401, 'Access denied. No token provided.');
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyToken(token);

        if (!decoded) {
            return sendError(res, 401, 'Invalid or expired token.');
        }

        const user = await User.findById(decoded.userId).select('-password');
        if (!user) {
            return sendError(res, 401, 'User not found.');
        }

        req.user = user;
        next();
    } catch (error) {
        return sendError(res, 500, 'Authentication error.');
    }
};

const optionalProtect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = verifyToken(token);
            if (decoded) {
                const user = await User.findById(decoded.userId).select('-password');
                if (user) {
                    req.user = user;
                }
            }
        }
        next(); // Always proceed, whether user was attached or not
    } catch (error) {
        next(); // Proceed even on error
    }
};

const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return sendError(res, 403, 'Access Denied. Admins only.');
    }
};

module.exports = { protect, optionalProtect, isAdmin };