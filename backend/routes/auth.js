const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');
const { register, login } = require('../controllers/authController');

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
const registerLimiter = limiter(20);

// POST ROUTE: Register a new user
router.post('/register', registerLimiter, register);

// POST ROUTE: Login a user
router.post('/login', loginLimiter, login);

module.exports = router;