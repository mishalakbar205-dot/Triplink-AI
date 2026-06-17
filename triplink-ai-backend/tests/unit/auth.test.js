// tests/unit/auth.test.js
// Unit tests for authentication and OTP logic

const { isOTPValid } = require('../../src/services/otp.service');

describe('Authentication Utilities', () => {

    /**
     * UT-06: Verify OTP expiry checker
     * Should return false if current time is after expiry
     */
    test('UT-06: Should reject an OTP if its expiry time has passed', () => {
        const storedOTP = '123456';
        const enteredOTP = '123456';
        
        // Expiry was 1 minute ago
        const expiredTime = new Date(Date.now() - 60000); 

        const result = isOTPValid(storedOTP, enteredOTP, expiredTime);
        
        expect(result).toBe(false);
    });

    /**
     * Verify OTP matching logic
     */
    test('Should return true for matching OTP within time limit', () => {
        const otp = '654321';
        // Expiry is 10 minutes from now
        const validTime = new Date(Date.now() + 10 * 60000); 

        const result = isOTPValid(otp, otp, validTime);
        
        expect(result).toBe(true);
    });

});
