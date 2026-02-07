// src/controllers/asteroidController.js
const nasaService = require('../services/nasaService');
const riskAnalysis = require('../services/riskAnalysis');
const { asyncHandler } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

/**
 * Get asteroid feed for date range
 * @route GET /api/asteroids/feed
 * @access Private
 */
const getAsteroidFeed = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  let start = startDate;
  let end = endDate;

  // Default to today if no dates provided
  if (!start && !end) {
    start = new Date().toISOString().split('T')[0];
    end = start;
  } else if (!end) {
    end = start;
  }

  const feedData = await nasaService.getAsteroidFeed(start, end);

  // Process and enhance asteroid data with risk analysis
  const nearEarthObjects = feedData.near_earth_objects || {};
  const enhancedData = {};

  for (const date in nearEarthObjects) {
    enhancedData[date] = nearEarthObjects[date].map(asteroid => {
      const formatted = nasaService.formatAsteroidData(asteroid);
      const risk = riskAnalysis.calculateRisk(formatted);
      return {
        ...formatted,
        riskAssessment: risk
      };
    });
  }

  res.json({
    success: true,
    data: {
      elementCount: feedData.element_count,
      nearEarthObjects: enhancedData
    }
  });
});

/**
 * Get asteroid details by ID
 * @route GET /api/asteroids/:asteroidId
 * @access Private
 */
const getAsteroidDetails = asyncHandler(async (req, res) => {
  const { asteroidId } = req.params;

  const asteroidData = await nasaService.getAsteroidDetails(asteroidId);
  const formatted = nasaService.formatAsteroidData(asteroidData);
  const risk = riskAnalysis.calculateRisk(formatted);

  res.json({
    success: true,
    data: {
      asteroid: {
        ...formatted,
        riskAssessment: risk
      }
    }
  });
});

/**
 * Browse all asteroids with pagination
 * @route GET /api/asteroids/browse
 * @access Private
 */
const browseAsteroids = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 0;
  const size = parseInt(req.query.limit) || 20;

  const data = await nasaService.browseAsteroids(page, size);

  // Enhance with risk analysis
  const asteroids = (data.near_earth_objects || []).map(asteroid => {
    const formatted = nasaService.formatAsteroidData(asteroid);
    const risk = riskAnalysis.calculateRisk(formatted);
    return {
      ...formatted,
      riskAssessment: risk
    };
  });

  res.json({
    success: true,
    data: {
      asteroids,
      pagination: {
        page: data.page?.number || page,
        size: data.page?.size || size,
        totalElements: data.page?.total_elements || 0,
        totalPages: data.page?.total_pages || 0
      }
    }
  });
});

/**
 * Search asteroids by name or ID
 * @route GET /api/asteroids/search
 * @access Private
 */
const searchAsteroids = asyncHandler(async (req, res) => {
  const { q: query } = req.query;
  const limit = parseInt(req.query.limit) || 10;

  if (!query || query.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be at least 2 characters'
    });
  }

  const results = await nasaService.searchAsteroids(query, limit);

  // Enhance with risk analysis
  const asteroids = results.map(asteroid => {
    const risk = riskAnalysis.calculateRisk(asteroid);
    return {
      ...asteroid,
      riskAssessment: risk
    };
  });

  logger.info(`Search performed: "${query}" - ${asteroids.length} results`);

  res.json({
    success: true,
    data: {
      query,
      results: asteroids,
      count: asteroids.length
    }
  });
});

/**
 * Get upcoming asteroids for next N days
 * @route GET /api/asteroids/upcoming
 * @access Private
 */
const getUpcomingAsteroids = asyncHandler(async (req, res) => {
  const days = parseInt(req.query.days) || 7;

  if (days > 7) {
    return res.status(400).json({
      success: false,
      message: 'Maximum 7 days allowed due to NASA API limitations'
    });
  }

  const feedData = await nasaService.getUpcomingAsteroids(days);

  // Process and enhance with risk analysis
  const nearEarthObjects = feedData.near_earth_objects || {};
  const allAsteroids = [];

  for (const date in nearEarthObjects) {
    const dateAsteroids = nearEarthObjects[date].map(asteroid => {
      const formatted = nasaService.formatAsteroidData(asteroid);
      const risk = riskAnalysis.calculateRisk(formatted);
      return {
        ...formatted,
        riskAssessment: risk,
        approachDate: date
      };
    });
    allAsteroids.push(...dateAsteroids);
  }

  // Sort by risk level and approach date
  const sorted = allAsteroids.sort((a, b) => {
    // Sort by risk score (descending)
    const riskDiff = b.riskAssessment.score - a.riskAssessment.score;
    if (Math.abs(riskDiff) > 0.1) return riskDiff;
    
    // Then by approach date (ascending)
    return new Date(a.approachDate) - new Date(b.approachDate);
  });

  res.json({
    success: true,
    data: {
      days,
      asteroids: sorted,
      count: sorted.length
    }
  });
});

/**
 * Get risk analysis report for an asteroid
 * @route GET /api/asteroids/:asteroidId/risk-report
 * @access Private
 */
const getRiskReport = asyncHandler(async (req, res) => {
  const { asteroidId } = req.params;

  const asteroidData = await nasaService.getAsteroidDetails(asteroidId);
  const formatted = nasaService.formatAsteroidData(asteroidData);
  const risk = riskAnalysis.calculateRisk(formatted);
  const report = riskAnalysis.generateRiskReport(formatted, risk);

  res.json({
    success: true,
    data: {
      report
    }
  });
});

module.exports = {
  getAsteroidFeed,
  getAsteroidDetails,
  browseAsteroids,
  searchAsteroids,
  getUpcomingAsteroids,
  getRiskReport
};
