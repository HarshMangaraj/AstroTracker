// src/utils/validators.js
const { body, param, query } = require('express-validator');

/**
 * Validation rules for user registration
 */
const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be 3-30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
];

/**
 * Validation rules for user login
 */
const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

/**
 * Validation rules for adding asteroid to watch list
 */
const addWatchValidation = [
  body('asteroidId')
    .trim()
    .notEmpty()
    .withMessage('Asteroid ID is required'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

/**
 * Validation rules for updating watched asteroid
 */
const updateWatchValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid watch ID'),
  
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  
  body('customAlertEnabled')
    .optional()
    .isBoolean()
    .withMessage('customAlertEnabled must be a boolean')
];

/**
 * Validation rules for asteroid ID parameter
 */
const asteroidIdValidation = [
  param('asteroidId')
    .trim()
    .notEmpty()
    .withMessage('Asteroid ID is required')
];

/**
 * Validation rules for date range query
 */
const dateRangeValidation = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be in ISO 8601 format (YYYY-MM-DD)'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be in ISO 8601 format (YYYY-MM-DD)')
];

/**
 * Validation rules for pagination
 */
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Page must be a non-negative integer')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt()
];

/**
 * Validation rules for search query
 */
const searchValidation = [
  query('q')
    .trim()
    .notEmpty()
    .withMessage('Search query is required')
    .isLength({ min: 2 })
    .withMessage('Search query must be at least 2 characters')
];

/**
 * Validation rules for alert preferences
 */
const alertPreferencesValidation = [
  body('emailNotifications')
    .optional()
    .isBoolean()
    .withMessage('emailNotifications must be a boolean'),
  
  body('riskLevels')
    .optional()
    .isArray()
    .withMessage('riskLevels must be an array'),
  
  body('riskLevels.*')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Risk level must be low, medium, or high'),
  
  body('advanceNoticeDays')
    .optional()
    .isInt({ min: 1, max: 30 })
    .withMessage('Advance notice days must be between 1 and 30')
    .toInt()
];

/**
 * Validation rules for MongoDB ID parameter
 */
const mongoIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];

module.exports = {
  registerValidation,
  loginValidation,
  addWatchValidation,
  updateWatchValidation,
  asteroidIdValidation,
  dateRangeValidation,
  paginationValidation,
  searchValidation,
  alertPreferencesValidation,
  mongoIdValidation
};
