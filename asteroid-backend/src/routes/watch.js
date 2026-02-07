// src/routes/watch.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  addWatchValidation,
  updateWatchValidation,
  mongoIdValidation
} = require('../utils/validators');
const {
  getWatchedAsteroids,
  addWatchedAsteroid,
  getWatchedAsteroidById,
  updateWatchedAsteroid,
  refreshAsteroidData,
  deleteWatchedAsteroid,
  refreshAllWatchedAsteroids
} = require('../controllers/watchController');

/**
 * @route   GET /api/watch
 * @desc    Get all watched asteroids
 * @access  Private
 */
router.get('/', protect, getWatchedAsteroids);

/**
 * @route   POST /api/watch
 * @desc    Add asteroid to watch list
 * @access  Private
 */
router.post('/', protect, addWatchValidation, validate, addWatchedAsteroid);

/**
 * @route   POST /api/watch/refresh-all
 * @desc    Refresh all watched asteroids
 * @access  Private
 */
router.post('/refresh-all', protect, refreshAllWatchedAsteroids);

/**
 * @route   GET /api/watch/:id
 * @desc    Get single watched asteroid
 * @access  Private
 */
router.get('/:id', protect, mongoIdValidation, validate, getWatchedAsteroidById);

/**
 * @route   PUT /api/watch/:id
 * @desc    Update watched asteroid
 * @access  Private
 */
router.put('/:id', protect, updateWatchValidation, validate, updateWatchedAsteroid);

/**
 * @route   POST /api/watch/:id/refresh
 * @desc    Refresh asteroid data
 * @access  Private
 */
router.post('/:id/refresh', protect, mongoIdValidation, validate, refreshAsteroidData);

/**
 * @route   DELETE /api/watch/:id
 * @desc    Remove asteroid from watch list
 * @access  Private
 */
router.delete('/:id', protect, mongoIdValidation, validate, deleteWatchedAsteroid);

module.exports = router;
