// Load environment variables before anything reads them
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const checkEnv = require('./config/env');
const routes = require('./routes/index');
const createWebsite = require('./utils/website');
const { UPLOADS_DIR } = require('./utils/photos');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const isProduction = process.env.NODE_ENV === 'production';
checkEnv(isProduction);

// Initialize Express app
const app = express();

// When hosted behind a proxy (Render, Railway, Nginx...), set TRUST_PROXY to the
// number of proxies so the login rate limit sees each visitor's real IP address.
// Open /api/ip on the live site to check it: it should show your own IP.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      // Photos come from Cloudinary, and a few old listings use other sites
      'img-src': ["'self'", 'data:', 'blob:', 'https:'],
      'upgrade-insecure-requests': null,
    },
  },
  // In development the frontend loads photos from a different port
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(express.json());
// The live site and the API share one address, so only development needs CORS
if (!isProduction) app.use(cors());

// Connect to Database
connectDB();

// Serve photos saved on this computer
app.use('/uploads', express.static(UPLOADS_DIR), notFound);

// For the host: is the app able to answer requests?
app.get('/api/health', (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ ok });
});
app.get('/api/ip', (req, res) => res.json({ ip: req.ip }));

// API Routes
app.use('/api', routes, notFound);

// The website itself (in development, Vite serves it instead)
if (isProduction) app.use(createWebsite());

app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
