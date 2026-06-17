const cloudinary = require('../config/cloudinary');

/**
 * Image Service
 * Handles uploading and deleting images on Cloudinary.
 */

/**
 * Upload an image to Cloudinary
 * @param {string} fileBuffer - The buffer of the image (from multer memory storage)
 * @param {string} folder - Folder name in Cloudinary (e.g. 'profiles' or 'diaries')
 * @returns {Promise<string>} - The secure URL of the uploaded image
 */
const uploadImage = (fileBuffer, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `triplink/${folder}`,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) {
          console.error('❌ Cloudinary Upload Error:', error);
          return reject(error);
        }
        resolve(result.secure_url);
      }
    );

    // Write the buffer to the stream
    uploadStream.end(fileBuffer);
  });
};

/**
 * Delete an image from Cloudinary using its URL
 * @param {string} imageUrl - The full URL of the image
 * @returns {Promise<boolean>}
 */
const deleteImage = async (imageUrl) => {
  try {
    if (!imageUrl) return false;
    
    // Extract Public ID from URL
    // e.g. https://res.cloudinary.com/cloudname/image/upload/v1234/triplink/profiles/id.jpg
    const parts = imageUrl.split('/');
    const lastPart = parts[parts.length - 1]; // e.g. id.jpg
    const folderPart = parts[parts.length - 2]; 
    const parentFolderPart = parts[parts.length - 3];
    
    const publicIdWithExt = `${parentFolderPart}/${folderPart}/${lastPart}`;
    const publicId = publicIdWithExt.split('.')[0]; // remove .jpg

    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok';
  } catch (error) {
    console.error('⚠️ Could not delete old image from Cloudinary:', error.message);
    return false;
  }
};

module.exports = {
  uploadImage,
  deleteImage
};
