const cloudinary = require('cloudinary').v2;

/**
 * Cloudinary Configuration
 * Initializes the Cloudinary SDK with your environment credentials.
 */

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('✅ Cloudinary initialized successfully');

module.exports = cloudinary;
