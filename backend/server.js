const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const routes = require('./routes/index');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// When hosted behind a proxy (Render, Railway, Nginx...), set TRUST_PROXY=1 so
// the login rate limit sees each visitor's real IP address
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

// Middleware
app.use(express.json());
app.use(cors());

// Connect to Database
connectDB();

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// API Routes
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});