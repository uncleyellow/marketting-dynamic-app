const streamifier = require('streamifier');
const cloudinary = require('../config/cloudinary');

/**
 * Uploads a single in-memory file buffer (from Multer) to Cloudinary.
 * Automatically detects resource_type (image/video) and applies
 * optimized delivery transformations + CDN.
 */
function uploadBufferToCloudinary(buffer, { folder = 'marketing-app', resourceType = 'auto' } = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType, // 'image' | 'video' | 'auto'
        quality: 'auto',
        fetch_format: 'auto',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

/** Uploads multiple files (req.files) in parallel, returns array of secure_urls */
async function uploadManyToCloudinary(files = [], options = {}) {
  const uploads = files.map((f) => {
    const isVideo = f.mimetype.startsWith('video');
    return uploadBufferToCloudinary(f.buffer, {
      ...options,
      resourceType: isVideo ? 'video' : 'image',
    });
  });
  const results = await Promise.all(uploads);
  return results.map((r) => r.secure_url);
}

module.exports = { uploadBufferToCloudinary, uploadManyToCloudinary };
