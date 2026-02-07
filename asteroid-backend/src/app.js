// src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { getConfig } = require('./config/env');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Import routes
const authRoutes = require('./routes/auth');
const asteroidRoutes = require('./routes/asteroids');
const watchRoutes = require('./routes/watch');
const alertRoutes = require('./routes/alerts');

const config = getConfig();

/**
 * Create and configure Express application
 * @returns {Express} Configured Express app
 */
const createApp = () => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS configuration
  app.use(cors({
    origin: process.env.CLIENT_URL || '*',
    credentials: true
  }));

  // Compression middleware
  app.use(compression());

  // Body parser middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: {
      success: false,
      message: 'Too many requests, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
  });

  // Apply rate limiting to all routes
  app.use('/api/', limiter);

  // Request logging middleware
  app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent')
    });
    next();
  });

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      success: true,
      message: 'Server is running',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  // API info endpoint
  app.get('/api', (req, res) => {
    res.json({
      success: true,
      message: 'Asteroid Tracking API',
      version: '1.0.0',
      endpoints: {
        auth: '/api/auth',
        asteroids: '/api/asteroids',
        watch: '/api/watch',
        alerts: '/api/alerts'
      },
      documentation: 'See README.md for API documentation'
    });
  });

  // Mount routes
  app.use('/api/auth', authRoutes);
  app.use('/api/asteroids', asteroidRoutes);
  app.use('/api/watch', watchRoutes);
  app.use('/api/alerts', alertRoutes);

  // 404 handler
  app.use(notFound);

  // Global error handler
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
