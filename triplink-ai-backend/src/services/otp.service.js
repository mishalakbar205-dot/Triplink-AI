// otp.service.js
// Generates and manages OTP codes

// Generate random 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
    // Always returns 6-digit string e.g. "847291"
};

// Calculate OTP expiry time
const getOTPExpiry = () => {
    const minutes = parseInt(process.env.OTP_EXPIRES_MINUTES) || 10;
    return new Date(Date.now() + minutes * 60 * 1000);
    // Returns date/time 10 minutes from now
};

// Check if OTP is still valid
const isOTPValid = (storedOTP, enteredOTP, otpExpiry) => {
    const isNotExpired = new Date() < new Date(otpExpiry);
    // new Date() = current time
    // checks if current time is BEFORE expiry time

    const isMatching = storedOTP === enteredOTP;
    // checks if entered OTP matches stored OTP

    return isNotExpired && isMatching;
    // both must be true
};

module.exports = { generateOTP, getOTPExpiry, isOTPValid };
