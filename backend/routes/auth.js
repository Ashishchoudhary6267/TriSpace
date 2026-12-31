const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');
const { register, login, getProfile, updateProfile, changePassword } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

const limiter = (limit, options) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again in 15 minutes.' },
    ...options,
  });

// Only failed logins count towards the limit
const loginLimiter = limiter(10, { skipSuccessfulRequests: true });
const passwordLimiter = limiter(10, { skipSuccessfulRequests: true });
const registerLimiter = limiter(20);

// POST ROUTE: Register a new user
router.post('/register', registerLimiter, register);

// POST ROUTE: Login a user
router.post('/login', loginLimiter, login);

// USER: View and update your own account (Requires authentication)
router.get('/me', authenticateToken, getProfile);
router.patch('/me', authenticateToken, updateProfile);
router.post('/password', passwordLimiter, authenticateToken, changePassword);

module.exports = router;