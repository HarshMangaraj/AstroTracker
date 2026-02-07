// src/controllers/watchController.js
const WatchedAsteroid = require('../models/WatchedAsteroid');
const nasaService = require('../services/nasaService');
const riskAnalysis = require('../services/riskAnalysis');
const alertService = require('../services/alertService');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

/**
 * Get all watched asteroids for current user
 * @route GET /api/watch
 * @access Private
 */
const getWatchedAsteroids = asyncHandler(async (req, res) => {
  const watchedAsteroids = await WatchedAsteroid.find({ userId: req.user._id })
    .sort({ addedAt: -1 });

  res.json({
    success: true,
    data: {
      asteroids: watchedAsteroids,
      count: watchedAsteroids.length
    }
  });
});

/**
 * Add asteroid to watch list
 * @route POST /api/watch
 * @access Private
 */
const addWatchedAsteroid = asyncHandler(async (req, res) => {
  const { asteroidId, notes } = req.body;
  const userId = req.user._id;

  // Check if already watching
  const existing = await WatchedAsteroid.findOne({ userId, asteroidId });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'Asteroid is already in your watch list'
    });
  }

  // Fetch asteroid data from NASA
  const asteroidData = await nasaService.getAsteroidDetails(asteroidId);
  const formatted = nasaService.formatAsteroidData(asteroidData);
  const risk = riskAnalysis.calculateRisk(formatted);

  // Create watched asteroid entry
  const watchedAsteroid = await WatchedAsteroid.create({
    userId,
    asteroidId,
    asteroidName: formatted.name,
    nasaData: {
      absoluteMagnitude: formatted.absoluteMagnitude,
      estimatedDiameter: formatted.estimatedDiameter,
      isPotentiallyHazardous: formatted.isPotentiallyHazardous,
      closeApproachData: formatted.closeApproachData,
      nasaJplUrl: formatted.nasaJplUrl
    },
    riskAssessment: risk,
    notes
  });

  // Create initial alert if asteroid is approaching soon
  const user = req.user;
  const daysAhead = user.alertPreferences.advanceNoticeDays || 7;
  
  if (watchedAsteroid.needsAlert(daysAhead)) {
    await alertService.createApproachAlert(userId, watchedAsteroid);
  }

  logger.info(`User ${user.username} added asteroid ${formatted.name} to watch list`);

  res.status(201).json({
    success: true,
    message: 'Asteroid added to watch list',
    data: {
      asteroid: watchedAsteroid
    }
  });
});

/**
 * Get single watched asteroid details
 * @route GET /api/watch/:id
 * @access Private
 */
const getWatchedAsteroidById = asyncHandler(async (req, res) => {
  const watchedAsteroid = await WatchedAsteroid.findOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!watchedAsteroid) {
    return res.status(404).json({
      success: false,
      message: 'Watched asteroid not found'
    });
  }

  res.json({
    success: true,
    data: {
      asteroid: watchedAsteroid
    }
  });
});

/**
 * Update watched asteroid
 * @route PUT /api/watch/:id
 * @access Private
 */
const updateWatchedAsteroid = asyncHandler(async (req, res) => {
  const { notes, customAlertEnabled } = req.body;

  const watchedAsteroid = await WatchedAsteroid.findOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!watchedAsteroid) {
    return res.status(404).json({
      success: false,
      message: 'Watched asteroid not found'
    });
  }

  if (notes !== undefined) {
    watchedAsteroid.notes = notes;
  }

  if (customAlertEnabled !== undefined) {
    watchedAsteroid.customAlertEnabled = customAlertEnabled;
  }

  await watchedAsteroid.save();

  logger.info(`User ${req.user.username} updated watched asteroid ${watchedAsteroid.asteroidName}`);

  res.json({
    success: true,
    message: 'Watched asteroid updated',
    data: {
      asteroid: watchedAsteroid
    }
  });
});

/**
 * Refresh asteroid data from NASA
 * @route POST /api/watch/:id/refresh
 * @access Private
 */
const refreshAsteroidData = asyncHandler(async (req, res) => {
  const watchedAsteroid = await WatchedAsteroid.findOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (!watchedAsteroid) {
    return res.status(404).json({
      success: false,
      message: 'Watched asteroid not found'
    });
  }

  // Fetch latest data from NASA
  const asteroidData = await nasaService.getAsteroidDetails(watchedAsteroid.asteroidId);
  const formatted = nasaService.formatAsteroidData(asteroidData);
  const newRisk = riskAnalysis.calculateRisk(formatted);

  // Check for significant risk change
  const oldScore = watchedAsteroid.riskAssessment.score;
  const hasRiskChange = riskAnalysis.hasSignificantRiskChange(oldScore, newRisk.score);

  // Update asteroid data
  watchedAsteroid.nasaData = {
    absoluteMagnitude: formatted.absoluteMagnitude,
    estimatedDiameter: formatted.estimatedDiameter,
    isPotentiallyHazardous: formatted.isPotentiallyHazardous,
    closeApproachData: formatted.closeApproachData,
    nasaJplUrl: formatted.nasaJplUrl
  };
  watchedAsteroid.riskAssessment = newRisk;

  await watchedAsteroid.save();

  // Create risk change alert if significant
  if (hasRiskChange) {
    await alertService.createRiskChangeAlert(req.user._id, watchedAsteroid, oldScore);
  }

  logger.info(`Refreshed data for asteroid ${watchedAsteroid.asteroidName}`);

  res.json({
    success: true,
    message: 'Asteroid data refreshed',
    data: {
      asteroid: watchedAsteroid,
      riskChanged: hasRiskChange
    }
  });
});

/**
 * Delete watched asteroid
 * @route DELETE /api/watch/:id
 * @access Private
 */
const deleteWatchedAsteroid = asyncHandler(async (req, res) => {
  const result = await WatchedAsteroid.deleteOne({
    _id: req.params.id,
    userId: req.user._id
  });

  if (result.deletedCount === 0) {
    return res.status(404).json({
      success: false,
      message: 'Watched asteroid not found'
    });
  }

  logger.info(`User ${req.user.username} removed asteroid from watch list`);

  res.json({
    success: true,
    message: 'Asteroid removed from watch list'
  });
});

/**
 * Refresh all watched asteroids for current user
 * @route POST /api/watch/refresh-all
 * @access Private
 */
const refreshAllWatchedAsteroids = asyncHandler(async (req, res) => {
  const watchedAsteroids = await WatchedAsteroid.find({ userId: req.user._id });

  let updated = 0;
  let errors = 0;

  for (const watched of watchedAsteroids) {
    try {
      const asteroidData = await nasaService.getAsteroidDetails(watched.asteroidId);
      const formatted = nasaService.formatAsteroidData(asteroidData);
      const newRisk = riskAnalysis.calculateRisk(formatted);

      const oldScore = watched.riskAssessment.score;
      const hasRiskChange = riskAnalysis.hasSignificantRiskChange(oldScore, newRisk.score);

      watched.nasaData = {
        absoluteMagnitude: formatted.absoluteMagnitude,
        estimatedDiameter: formatted.estimatedDiameter,
        isPotentiallyHazardous: formatted.isPotentiallyHazardous,
        closeApproachData: formatted.closeApproachData,
        nasaJplUrl: formatted.nasaJplUrl
      };
      watched.riskAssessment = newRisk;

      await watched.save();

      if (hasRiskChange) {
        await alertService.createRiskChangeAlert(req.user._id, watched, oldScore);
      }

      updated++;
    } catch (error) {
      logger.error(`Error refreshing asteroid ${watched.asteroidId}:`, error);
      errors++;
    }
  }

  logger.info(`Refreshed ${updated} asteroids for user ${req.user.username}, ${errors} errors`);

  res.json({
    success: true,
    message: 'Watch list refreshed',
    data: {
      updated,
      errors,
      total: watchedAsteroids.length
    }
  });
});

module.exports = {
  getWatchedAsteroids,
  addWatchedAsteroid,
  getWatchedAsteroidById,
  updateWatchedAsteroid,
  refreshAsteroidData,
  deleteWatchedAsteroid,
  refreshAllWatchedAsteroids
};
