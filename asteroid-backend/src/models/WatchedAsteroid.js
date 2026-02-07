// src/models/WatchedAsteroid.js
const mongoose = require('mongoose');

/**
 * Watched Asteroid Schema
 * Stores asteroids that users are actively tracking
 */
const watchedAsteroidSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  asteroidId: {
    type: String,
    required: [true, 'Asteroid ID is required'],
    index: true
  },
  asteroidName: {
    type: String,
    required: [true, 'Asteroid name is required']
  },
  // Cached data from NASA API
  nasaData: {
    absoluteMagnitude: Number,
    estimatedDiameter: {
      kilometers: {
        min: Number,
        max: Number
      }
    },
    isPotentiallyHazardous: Boolean,
    closeApproachData: [{
      date: Date,
      relativeVelocity: {
        kmPerSecond: Number,
        kmPerHour: Number
      },
      missDistance: {
        astronomical: Number,
        kilometers: Number,
        lunar: Number
      },
      orbitingBody: String
    }],
    nasaJplUrl: String
  },
  // Calculated risk assessment
  riskAssessment: {
    level: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true
    },
    score: {
      type: Number,
      min: 0,
      max: 1,
      required: true
    },
    factors: {
      size: Number,
      velocity: Number,
      distance: Number,
      hazardStatus: Number
    },
    calculatedAt: {
      type: Date,
      default: Date.now
    }
  },
  // User notes and settings
  notes: {
    type: String,
    maxlength: 500
  },
  customAlertEnabled: {
    type: Boolean,
    default: true
  },
  addedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

/**
 * Compound index to ensure a user can't watch the same asteroid twice
 */
watchedAsteroidSchema.index({ userId: 1, asteroidId: 1 }, { unique: true });

/**
 * Update lastUpdated timestamp before saving
 */
watchedAsteroidSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

/**
 * Get the next closest approach date
 * @returns {Date|null} Next approach date or null
 */
watchedAsteroidSchema.methods.getNextApproach = function() {
  if (!this.nasaData.closeApproachData || this.nasaData.closeApproachData.length === 0) {
    return null;
  }

  const now = new Date();
  const futureApproaches = this.nasaData.closeApproachData
    .filter(approach => new Date(approach.date) > now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  return futureApproaches.length > 0 ? futureApproaches[0] : null;
};

/**
 * Check if asteroid needs alert based on approach date
 * @param {number} daysAhead - Days in advance to alert
 * @returns {boolean} True if alert should be triggered
 */
watchedAsteroidSchema.methods.needsAlert = function(daysAhead = 7) {
  const nextApproach = this.getNextApproach();
  if (!nextApproach) return false;

  const approachDate = new Date(nextApproach.date);
  const now = new Date();
  const daysUntilApproach = (approachDate - now) / (1000 * 60 * 60 * 24);

  return daysUntilApproach <= daysAhead && daysUntilApproach > 0;
};

module.exports = mongoose.model('WatchedAsteroid', watchedAsteroidSchema);
