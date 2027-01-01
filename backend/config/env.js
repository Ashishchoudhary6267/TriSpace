const { getCloud } = require('../utils/photos');

/**
 * Stop at startup, with a clear message, when a setting is missing or unsafe
 */
const checkEnv = (isProduction) => {
  const problems = [];
  if (!process.env.MONGO_URI) problems.push('MONGO_URI is missing');
  if (!process.env.JWT_SECRET) {
    problems.push('JWT_SECRET is missing');
  } else if (isProduction && (process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('your_super_secret'))) {
    problems.push('JWT_SECRET must be a random value of at least 32 characters');
  }

  try {
    if (isProduction && !getCloud()) {
      console.warn('WARNING: CLOUDINARY_URL is not set. Uploaded photos may be lost when the server restarts.');
    }
  } catch (error) {
    problems.push(error.message);
  }

  if (problems.length > 0) {
    console.error(`Cannot start:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
};

module.exports = checkEnv;
