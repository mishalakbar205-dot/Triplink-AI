// env.js
// Loads and validates environment variables
// If any required variable is missing, server stops

require('dotenv').config({ quiet: true });
// dotenv reads .env file and loads variables into process.env
// quiet: true suppresses the verbose "[dotenv@x.x.x] injecting env..." banner

const requiredEnvVars = [
    'MONGODB_URI',
    'JWT_SECRET',
    'EMAIL_USER',
    'EMAIL_PASS',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET'
];

// Check each required variable
requiredEnvVars.forEach(varName => {
    if (!process.env[varName]) {
        console.error(`❌ Missing required env variable: ${varName}`);
        process.exit(1);
    }
});

console.log('✅ Environment variables loaded');