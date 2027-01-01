// Load environment variables before anything reads them
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const checkEnv = require('./config/env');
const routes = require('./routes/index');
const propertyPreview = require('./utils/preview');
const { UPLOADS_DIR } = require('./utils/photos');
const { notFound, errorHandler } = require('./middleware/errorHandler');

checkEnv(process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER));

// Initialize Express app
const app = express();

// Number of proxies in front of the app, so the login rate limit sees each
// visitor's real IP address. Render (which sets RENDER) has at least one.
// Open /api/ip on the live site to check it: it should show your own IP.
app.set('trust proxy', Number(process.env.TRUST_PROXY || (process.env.RENDER ? 1 : 0)));

// Middleware
// The website is on a different address, so it must be able to load photos
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json());
// Open to every origin: logins use a token, not cookies, so this is safe
app.use(cors());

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

// Link previews for WhatsApp and social apps
app.get('/preview/property/:id', propertyPreview);

app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
