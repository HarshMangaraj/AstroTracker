// src/routes/asteroids.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  asteroidIdValidation,
  dateRangeValidation,
  paginationValidation,
  searchValidation
} = require('../utils/validators');
const {
  getAsteroidFeed,
  getAsteroidDetails,
  browseAsteroids,
  searchAsteroids,
  getUpcomingAsteroids,
  getRiskReport
} = require('../controllers/asteroidController');

/**
 * @route   GET /api/asteroids/feed
 * @desc    Get asteroid feed for date range
 * @access  Private
 */
router.get('/feed', protect, dateRangeValidation, validate, getAsteroidFeed);

/**
 * @route   GET /api/asteroids/browse
 * @desc    Browse all asteroids with pagination
 * @access  Private
 */
router.get('/browse', protect, paginationValidation, validate, browseAsteroids);

/**
 * @route   GET /api/asteroids/search
 * @desc    Search asteroids by name or ID
 * @access  Private
 */
router.get('/search', protect, searchValidation, validate, searchAsteroids);

/**
 * @route   GET /api/asteroids/upcoming
 * @desc    Get upcoming asteroids
 * @access  Private
 */
router.get('/upcoming', protect, getUpcomingAsteroids);

/**
 * @route   GET /api/asteroids/:asteroidId
 * @desc    Get asteroid details by ID
 * @access  Private
 */
router.get('/:asteroidId', protect, asteroidIdValidation, validate, getAsteroidDetails);

/**
 * @route   GET /api/asteroids/:asteroidId/risk-report
 * @desc    Get risk analysis report
 * @access  Private
 */
router.get('/:asteroidId/risk-report', protect, asteroidIdValidation, validate, getRiskReport);

module.exports = router;
