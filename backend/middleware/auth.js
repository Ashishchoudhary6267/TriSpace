const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to authenticate a user via JWT.
 * Expects 'Authorization: Bearer <token>' header.
 */
async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  // The header is typically 'Bearer TOKEN_STRING', so we split it by space
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  const expired = () =>
    res.status(401).json({ message: 'Your session has expired. Please log in again.' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return expired();
  }

  // Use the database, not the token, so a password change, a removed account
  // or a changed role takes effect immediately
  const user = await User.findById(payload.id).select('email role tokenVersion');
  if (!user || user.tokenVersion !== (payload.tokenVersion || 0)) return expired();

  req.user = { id: user.id, email: user.email, role: user.role };
  next();
}

/**
 * Middleware to restrict access to Admins only.
 * Must be placed AFTER authenticateToken in the route middleware chain.
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
  }

  next();
}

module.exports = {
  authenticateToken,
  requireAdmin
};
