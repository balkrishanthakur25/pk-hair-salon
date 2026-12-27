const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const env = require('./env');
const AppError = require('../utils/AppError');

const serviceImagesDir = path.resolve(process.cwd(), env.upload.dir, 'services');
if (!fs.existsSync(serviceImagesDir)) {
  fs.mkdirSync(serviceImagesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, serviceImagesDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimes.includes(file.mimetype)) {
    return cb(new AppError('Only JPEG, PNG, and WebP images are allowed', 400), false);
  }
  cb(null, true);
};

const uploadServiceImage = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.upload.maxFileSizeBytes },
});

module.exports = { uploadServiceImage, serviceImagesDir };
