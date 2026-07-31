const multer = require('multer');

// Store files in memory buffer -> then stream to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|mp4|mov|avi|mkv|webm/;
  const ext = file.originalname.split('.').pop().toLowerCase();
  if (allowed.test(ext)) cb(null, true);
  else cb(new Error('Định dạng file không được hỗ trợ'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024, files: 10 }, // 100MB/file, up to 10 files
});

module.exports = upload;
