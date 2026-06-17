// email.service.js
// Sends emails using Gmail via Nodemailer

const nodemailer = require('nodemailer');

// Create Gmail transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Send OTP verification email
const sendOTPEmail = async (recipientEmail, otp, userName) => {
    try {
        await transporter.sendMail({
            from: `"TripLink AI" <${process.env.EMAIL_USER}>`,
            to: recipientEmail,
            subject: "TripLink AI — Email Verification Code",
            html: `
                <div style="font-family: Arial, sans-serif;
                            max-width: 500px;
                            margin: 0 auto;
                            padding: 30px;
                            border: 1px solid #e5e7eb;
                            border-radius: 12px;">

                    <h2 style="color: #2563EB; margin-bottom: 5px;">
                        ✈️ TripLink AI
                    </h2>
                    <p style="color: #6B7280; margin-top: 0;">
                        Your Smart Travel Companion
                    </p>

                    <hr style="border: none; border-top: 1px solid #e5e7eb;">

                    <p>Hello <strong>${userName}</strong>,</p>
                    <p>Use this code to verify your email address:</p>

                    <div style="background: #EFF6FF;
                                border: 2px solid #2563EB;
                                padding: 25px;
                                text-align: center;
                                border-radius: 10px;
                                margin: 25px 0;">
                        <p style="margin: 0; color: #6B7280; font-size: 14px;">
                            Your verification code
                        </p>
                        <h1 style="color: #2563EB;
                                   letter-spacing: 10px;
                                   font-size: 42px;
                                   margin: 10px 0;">
                            ${otp}
                        </h1>
                        <p style="margin: 0; color: #6B7280; font-size: 13px;">
                            ⏰ Expires in 10 minutes
                        </p>
                    </div>

                    <p style="color: #6B7280; font-size: 13px;">
                        If you did not create a TripLink AI account,
                        please ignore this email.
                    </p>

                    <hr style="border: none; border-top: 1px solid #e5e7eb;">
                    <p style="color: #9CA3AF; font-size: 12px; text-align: center;">
                        © 2024 TripLink AI — Pakistan's Smart Travel App
                    </p>
                </div>
            `
        });

        return { success: true };
    } catch (error) {
        console.error('❌ Email send error:', error.message);
        return { success: false, error: error.message };
    }
};
// Send Password Reset email
const sendPasswordResetEmail = async (recipientEmail, otp, userName) => {
    try {
        await transporter.sendMail({
            from: `"TripLink AI" <${process.env.EMAIL_USER}>`,
            to: recipientEmail,
            subject: "TripLink AI — Password Reset Code",
            html: `
                <div style="font-family: Arial, sans-serif;
                            max-width: 500px;
                            margin: 0 auto;
                            padding: 30px;
                            border: 1px solid #e5e7eb;
                            border-radius: 12px;">

                    <h2 style="color: #2563EB; margin-bottom: 5px;">
                        ✈️ TripLink AI
                    </h2>
                    <p style="color: #6B7280; margin-top: 0;">
                        Password Recovery
                    </p>

                    <hr style="border: none; border-top: 1px solid #e5e7eb;">

                    <p>Hello <strong>${userName}</strong>,</p>
                    <p>We received a request to reset your password. Use the code below to set a new password:</p>

                    <div style="background: #FFFBEB;
                                border: 2px solid #F59E0B;
                                padding: 25px;
                                text-align: center;
                                border-radius: 10px;
                                margin: 25px 0;">
                        <p style="margin: 0; color: #D97706; font-size: 14px; font-weight: bold;">
                            Password Reset Code
                        </p>
                        <h1 style="color: #B45309;
                                   letter-spacing: 10px;
                                   font-size: 42px;
                                   margin: 10px 0;">
                            ${otp}
                        </h1>
                        <p style="margin: 0; color: #D97706; font-size: 13px;">
                            ⏰ Expires in 10 minutes
                        </p>
                    </div>

                    <p style="color: #6B7280; font-size: 13px;">
                        If you did not request a password reset, you can safely ignore this email. Your password will not be changed.
                    </p>

                    <hr style="border: none; border-top: 1px solid #e5e7eb;">
                    <p style="color: #9CA3AF; font-size: 12px; text-align: center;">
                        © 2024 TripLink AI — Pakistan's Smart Travel App
                    </p>
                </div>
            `
        });

        return { success: true };
    } catch (error) {
        console.error('❌ Email send error:', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = { sendOTPEmail, sendPasswordResetEmail };