// response.util.js
// Standard response format for ALL API responses
// This ensures React and Flutter always get same structure

const sendSuccess = (res, statusCode, message, data = {}) => {
    return res.status(statusCode).json({
        success: true,
        message: message,
        data: data
    });
};
// Example output:
// { success: true, message: "Login successful", data: { token: "...", user: {...} } }

const sendError = (res, statusCode, message, errors = null) => {
    const response = {
        success: false,
        message: message
    };

    // Only add errors field if there are validation errors
    if (errors) {
        response.errors = errors;
    }

    return res.status(statusCode).json(response);
};
// Example output:
// { success: false, message: "Email already exists" }

module.exports = { sendSuccess, sendError };