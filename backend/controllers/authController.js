const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Property = require('../models/Property');
const { MESSAGES, STATUS_CODES, USER_ROLES } = require('../config/constants');
const { validateRegister, normalizePhone, isValidPassword } = require('../utils/validators');

// Older accounts may have been saved with capital letters in the email,
// so try the address as typed before the lowercase version.
const findUserByEmail = async (email) => {
  const typed = email.trim();
  return (
    (await User.findOne({ email: typed })) ||
    (await User.findOne({ email: typed.toLowerCase() }))
  );
};

const signToken = (user) =>
  jwt.sign({ id: user._id, tokenVersion: user.tokenVersion }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  });

// The only account fields that are ever sent to the browser
const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  createdAt: user.createdAt,
});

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
    const token = signToken(newUser);

    res.status(STATUS_CODES.CREATED).json({
      message: MESSAGES.AUTH.USER_REGISTERED,
      token,
      user: toPublicUser(newUser),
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
    const token = signToken(user);

    res.status(STATUS_CODES.SUCCESS).json({
      message: `Welcome back, ${user.name}!`,
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(STATUS_CODES.SERVER_ERROR).json({
      message: MESSAGES.ERRORS.SERVER_ERROR,
    });
  }
};

/**
 * Get your own profile
 * GET /api/auth/me
 * Requires: Authentication
 */
const getProfile = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.status(STATUS_CODES.SUCCESS).json({ user: toPublicUser(user) });
};

/**
 * Change your own name and mobile number
 * PATCH /api/auth/me
 * Requires: Authentication
 */
const updateProfile = async (req, res) => {
  const { name, phone } = req.body || {};
  const badRequest = (message) => res.status(STATUS_CODES.BAD_REQUEST).json({ message });

  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return badRequest('Enter a name of up to 100 characters');
  }
  if (phone && !normalizePhone(phone)) {
    return badRequest('Enter a valid 10-digit mobile number');
  }
  if (!phone && (await Property.exists({ owner: req.user.id }))) {
    return badRequest('Your listings need a mobile number so tenants can reach you');
  }

  const user = await User.findById(req.user.id);
  user.name = name.trim();
  user.phone = phone ? normalizePhone(phone) : undefined;
  await user.save();

  res.status(STATUS_CODES.SUCCESS).json({ message: 'Details saved', user: toPublicUser(user) });
};

/**
 * Change your own password. Logs out every other device.
 * POST /api/auth/password
 * Requires: Authentication
 */
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const badRequest = (message) => res.status(STATUS_CODES.BAD_REQUEST).json({ message });

  if (!isValidPassword(newPassword)) {
    return badRequest('The new password must be at least 6 characters');
  }

  const user = await User.findById(req.user.id);
  const isCorrect =
    typeof currentPassword === 'string' && (await bcrypt.compare(currentPassword, user.password));
  // Not a 401: the session is fine, only the typed password is wrong
  if (!isCorrect) return badRequest('Your current password is incorrect');
  if (currentPassword === newPassword) {
    return badRequest('Choose a password that is different from your current one');
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.tokenVersion += 1;
  await user.save();

  res.status(STATUS_CODES.SUCCESS).json({
    message: 'Password changed. Your other devices have been logged out.',
    token: signToken(user),
    user: toPublicUser(user),
  });
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  register,
  login,
};
