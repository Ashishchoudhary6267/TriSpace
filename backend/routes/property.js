const express = require('express');
const router = express.Router();
const multer = require('multer');
const crypto = require('crypto');
const mongoose = require('mongoose');
const fs = require('fs');
const {
  addProperty,
  getAllApprovedProperties,
  getPendingProperties,
  approveProperty,
  rejectProperty,
  toggleFavorite,
  getFavorites,
  getApprovedProperties,
  deleteApprovedProperty,
  getOwnerContact,
  getProperty,
  getMyProperties,
  updateMyProperty,
  setRented,
  deleteMyProperty,
} = require('../controllers/propertyController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { MAX_IMAGES } = require('../utils/validators');

// Allowed image types and the extension each one is saved with
const IMAGE_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

// Reject malformed ids before they reach the database
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Property not found!' });
  }
  next();
});

// Setup file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/properties';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, crypto.randomUUID() + IMAGE_TYPES[file.mimetype]);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_IMAGES },
  fileFilter: (req, file, cb) => {
    if (Object.hasOwn(IMAGE_TYPES, file.mimetype)) return cb(null, true);
    const error = new Error('Only JPG, PNG, GIF or WebP images are allowed');
    error.status = 400;
    cb(error);
  }
});

// POST ROUTE: Add a new property (Requires authentication)
router.post('/add', authenticateToken, addProperty);

// PUBLIC: Get all approved properties
router.get('/all', getAllApprovedProperties);

// ADMIN: Get all pending properties (Requires Admin)
router.get('/admin/pending', authenticateToken, requireAdmin, getPendingProperties);

// ADMIN: Get all approved properties (Requires Admin)
router.get('/admin/approved', authenticateToken, requireAdmin, getApprovedProperties);

// ADMIN: Approve a property (Requires Admin)
router.patch('/approve/:id', authenticateToken, requireAdmin, approveProperty);

// ADMIN: Reject a property (Requires Admin)
router.delete('/reject/:id', authenticateToken, requireAdmin, rejectProperty);

// ADMIN: Delete an approved property (Requires Admin)
router.delete('/delete/:id', authenticateToken, requireAdmin, deleteApprovedProperty);

// USER: Toggle favorite status (Requires authentication)
router.post('/favorite/:id', authenticateToken, toggleFavorite);

// USER: Get user's favorite properties (Requires authentication)
router.get('/favorites', authenticateToken, getFavorites);

// OWNER: Manage your own listings (Requires authentication)
router.get('/mine', authenticateToken, getMyProperties);
router.put('/:id', authenticateToken, updateMyProperty);
router.patch('/:id/rented', authenticateToken, setRented);
router.delete('/:id', authenticateToken, deleteMyProperty);

// USER: Get the owner's contact details (Requires authentication)
router.get('/:id/contact', authenticateToken, getOwnerContact);

// UPLOAD: Upload multiple property images
router.post('/upload', authenticateToken, upload.array('images', MAX_IMAGES), (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'No files uploaded' });
  const imageUrls = req.files.map(file => `/uploads/properties/${file.filename}`);
  res.json({ imageUrls });
});

// PUBLIC: Get one live listing. Keep this after the other GET routes,
// because '/:id' would also match '/all', '/mine' and '/favorites'
router.get('/:id', getProperty);

module.exports = router;