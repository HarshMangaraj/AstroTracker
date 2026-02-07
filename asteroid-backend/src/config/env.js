// src/config/env.js
require('dotenv').config();

/**
 * Validate that all required environment variables are set
 * @throws {Error} If required variables are missing
 */
const validateEnv = () => {
  const required = [
    'PORT',
    'MONGODB_URI',
    'JWT_SECRET',
    'NASA_API_KEY'
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // Warn about optional variables
  const optional = ['EMAIL_USER', 'EMAIL_PASSWORD'];
  const missingOptional = optional.filter(key => !process.env[key]);
  
  if (missingOptional.length > 0) {
    console.warn(`Warning: Optional environment variables not set: ${missingOptional.join(', ')}`);
    console.warn('Email notifications will be disabled.');
  }
};

/**
 * Get configuration object from environment variables
 * @returns {Object} Configuration object
 */
const getConfig = () => {
  return {
    port: parseInt(process.env.PORT, 10) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    mongodb: {
      uri: process.env.MONGODB_URI
    },
    jwt: {
      secret: process.env.JWT_SECRET,
      expire: process.env.JWT_EXPIRE || '7d'
    },
    nasa: {
      apiKey: process.env.NASA_API_KEY,
      baseUrl: 'https://api.nasa.gov/neo/rest/v1'
    },
    email: {
      service: process.env.EMAIL_SERVICE || 'gmail',
      user: process.env.EMAIL_USER,
      password: process.env.EMAIL_PASSWORD,
      from: process.env.EMAIL_FROM || 'Asteroid Alert <noreply@asteroid-tracker.com>'
    },
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000,
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100
    },
    alerts: {
      checkCron: process.env.ALERT_CHECK_CRON || '0 */6 * * *'
    },
    risk: {
      highThreshold: parseFloat(process.env.RISK_HIGH_THRESHOLD) || 0.7,
      mediumThreshold: parseFloat(process.env.RISK_MEDIUM_THRESHOLD) || 0.4
    },
    logging: {
      level: process.env.LOG_LEVEL || 'info'
    }
  };
};

module.exports = { validateEnv, getConfig };
