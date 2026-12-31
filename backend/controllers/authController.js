const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { MESSAGES, STATUS_CODES, USER_ROLES } = require('../config/constants');
const { validateRegister, normalizePhone } = require('../utils/validators');

// Older accounts may have been saved with capital letters in the email,
// so try the address as typed before the lowercase version.
const findUserByEmail = async (email) => {
  const typed = email.trim();
  return (
    (await User.findOne({ email: typed })) ||
    (await User.findOne({ email: typed.toLowerCase() }))
  );
};

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    // 'role' is deliberately ignored: nobody can choose to be an admin.
    const { name, email, password, phone } = req.body || {};

    const errors = validateRegister({ name, email, password, phone });
    if (errors.length > 0) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({ message: errors.join('. ') });
    }

    // Check if user already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({
        message: MESSAGES.AUTH.USER_EXISTS,
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      phone: phone ? normalizePhone(phone) : undefined,
      role: USER_ROLES.TENANT,
    });

    await newUser.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(STATUS_CODES.CREATED).json({
      message: MESSAGES.AUTH.USER_REGISTERED,
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
      },
    });
  } catch (error) {
    // Two sign-ups with the same email at the same moment
    if (error.code === 11000) {
      return res.status(STATUS_CODES.BAD_REQUEST).json({ message: MESSAGES.AUTH.USER_EXISTS });
    }
    console.error('Register error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(STATUS_CODES.BAD_REQUEST).json({ message: 'Email and password are required' });
    }

    // Find user by email
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({
        message: MESSAGES.AUTH.INVALID_CREDENTIALS,
      });
    }

    // Compare passwords
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(STATUS_CODES.UNAUTHORIZED).json({
        message: MESSAGES.AUTH.INVALID_CREDENTIALS,
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(STATUS_CODES.SUCCESS).json({
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

module.exports = {
  register,
  login,
};
