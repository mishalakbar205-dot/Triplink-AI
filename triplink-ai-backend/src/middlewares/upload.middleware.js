const multer = require('multer');
const path = require('path');

/**
 * Upload Middleware
 * Configures Multer for handling file uploads in memory.
 * This is perfect for Cloudinary as we stream directly from memory.
 */

// Configure Memory Storage
const storage = multer.memoryStorage();

// File filter (Only allow images)
const fileFilter = (req, file, cb) => {
    // 1. Check Extension (Case Insensitive)
    const allowedExtensions = /jpeg|jpg|png|webp|jfif/;
    const ext = path.extname(file.originalname).toLowerCase();
    const isExtValid = allowedExtensions.test(ext);

    // 2. Check Mimetype (Broad check for JPEG variants)
    // image/pjpeg is used by some older browsers/progressive JPEGs
    const allowedMimeTypes = /image\/(jpeg|jpg|pjpeg|png|webp)/;
    const isMimeValid = allowedMimeTypes.test(file.mimetype);

    if (isExtValid && isMimeValid) {
        return cb(null, true);
    } else {
        cb(new Error('Only image files (JPEG, JPG, PNG, WEBP) are allowed!'), false);
    }
};

// Initialize Multer
const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: fileFilter
});

module.exports = upload;
