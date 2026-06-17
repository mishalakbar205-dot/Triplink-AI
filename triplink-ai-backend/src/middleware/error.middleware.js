// error.middleware.js
// Global error handler — catches any unhandled errors in routes
// This prevents the server from crashing on unexpected errors

const { sendError } = require('../utils/response.util');

const globalErrorHandler = (err, req, res, next) => {
    // Log the full error for debugging
    console.error('');
    console.error('💥 ════════════════════════════════');
    console.error('💥  Unhandled Error Caught');
    console.error(`💥  Route: ${req.method} ${req.originalUrl}`);
    console.error(`💥  Message: ${err.message}`);
    console.error('💥 ════════════════════════════════');
    console.error('');

    // Handle Mongoose validation errors
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map(e => e.message);
        return sendError(res, 400, messages.join('. '));
    }

    // Handle Mongoose cast errors (invalid ObjectId)
    if (err.name === 'CastError') {
        return sendError(res, 400, `Invalid ${err.path}: ${err.value}`);
    }

    // Handle Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return sendError(res, 400, `Duplicate value for ${field}. This ${field} already exists.`);
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        return sendError(res, 401, 'Invalid token. Please login again.');
    }

    if (err.name === 'TokenExpiredError') {
        return sendError(res, 401, 'Token expired. Please login again.');
    }

    // Default: Internal server error
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    return sendError(res, statusCode, message);
};

module.exports = { globalErrorHandler };
