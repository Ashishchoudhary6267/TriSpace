const multer = require('multer');

const UPLOAD_ERRORS = {
  LIMIT_FILE_SIZE: 'Each image must be 5 MB or smaller',
  LIMIT_FILE_COUNT: 'You can upload a maximum of 5 images',
  LIMIT_UNEXPECTED_FILE: 'You can upload a maximum of 5 images',
};

const notFound = (req, res) => {
  res.status(404).json({ message: 'Not found' });
};

// Always answer with JSON so the frontend can show a useful message.
// Express recognises error handlers by their four arguments.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: UPLOAD_ERRORS[err.code] || 'Image upload failed' });
  }

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error('Unhandled error:', err);
  res.status(status).json({ message: status >= 500 ? 'Server error!' : err.message });
};

module.exports = { notFound, errorHandler };
