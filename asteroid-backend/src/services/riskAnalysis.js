// src/services/riskAnalysis.js
const { getConfig } = require('../config/env');
const logger = require('../utils/logger');

const config = getConfig();

/**
 * Risk Analysis Service
 * Calculates threat levels for asteroids based on multiple factors
 */
class RiskAnalysisService {
  /**
   * Calculate comprehensive risk score for an asteroid
   * @param {Object} asteroidData - Formatted asteroid data
   * @returns {Object} Risk assessment
   */
  calculateRisk(asteroidData) {
    try {
      const factors = {
        size: this.calculateSizeFactor(asteroidData),
        velocity: this.calculateVelocityFactor(asteroidData),
        distance: this.calculateDistanceFactor(asteroidData),
        hazardStatus: asteroidData.isPotentiallyHazardous ? 0.3 : 0
      };

      // Weighted average of factors
      const weights = {
        size: 0.3,
        velocity: 0.2,
        distance: 0.4,
        hazardStatus: 0.1
      };

      const score = 
        factors.size * weights.size +
        factors.velocity * weights.velocity +
        factors.distance * weights.distance +
        factors.hazardStatus * weights.hazardStatus;

      // Normalize to 0-1 range
      const normalizedScore = Math.min(Math.max(score, 0), 1);

      const level = this.getRiskLevel(normalizedScore);

      logger.debug(`Risk calculated for ${asteroidData.name}: ${level} (${normalizedScore.toFixed(3)})`);

      return {
        level,
        score: normalizedScore,
        factors,
        calculatedAt: new Date()
      };
    } catch (error) {
      logger.error('Error calculating risk:', error);
      // Return default low risk on error
      return {
        level: 'low',
        score: 0.1,
        factors: { size: 0, velocity: 0, distance: 0, hazardStatus: 0 },
        calculatedAt: new Date()
      };
    }
  }

  /**
   * Calculate size risk factor
   * Larger asteroids pose greater threat
   * @param {Object} asteroidData - Asteroid data
   * @returns {number} Size factor (0-1)
   */
  calculateSizeFactor(asteroidData) {
    if (!asteroidData.estimatedDiameter?.kilometers) {
      return 0;
    }

    const avgDiameter = 
      (asteroidData.estimatedDiameter.kilometers.min + 
       asteroidData.estimatedDiameter.kilometers.max) / 2;

    // Reference: Chelyabinsk meteor was ~20m (0.02km)
    // Tunguska event was ~50-60m (0.05-0.06km)
    // Dinosaur extinction asteroid was ~10-15km
    
    if (avgDiameter < 0.02) return 0.1;
    if (avgDiameter < 0.05) return 0.3;
    if (avgDiameter < 0.1) return 0.5;
    if (avgDiameter < 0.5) return 0.7;
    if (avgDiameter < 1) return 0.85;
    return 1.0;
  }

  /**
   * Calculate velocity risk factor
   * Faster objects have more kinetic energy
   * @param {Object} asteroidData - Asteroid data
   * @returns {number} Velocity factor (0-1)
   */
  calculateVelocityFactor(asteroidData) {
    const nextApproach = this.getNextApproach(asteroidData);
    if (!nextApproach) return 0;

    const velocity = nextApproach.relativeVelocity.kmPerSecond;

    // Average Earth escape velocity is ~11.2 km/s
    // Typical asteroid velocities range from 5-30 km/s
    
    if (velocity < 10) return 0.2;
    if (velocity < 15) return 0.4;
    if (velocity < 20) return 0.6;
    if (velocity < 30) return 0.8;
    return 1.0;
  }

  /**
   * Calculate distance risk factor
   * Closer approaches are more concerning
   * @param {Object} asteroidData - Asteroid data
   * @returns {number} Distance factor (0-1)
   */
  calculateDistanceFactor(asteroidData) {
    const nextApproach = this.getNextApproach(asteroidData);
    if (!nextApproach) return 0;

    const lunarDistance = nextApproach.missDistance.lunar;

    // Moon is ~1 lunar distance away
    // Geostationary satellites are ~0.1 lunar distances
    
    if (lunarDistance > 20) return 0.1;
    if (lunarDistance > 10) return 0.3;
    if (lunarDistance > 5) return 0.5;
    if (lunarDistance > 2) return 0.7;
    if (lunarDistance > 1) return 0.85;
    return 1.0;
  }

  /**
   * Get next close approach from asteroid data
   * @param {Object} asteroidData - Asteroid data
   * @returns {Object|null} Next approach or null
   */
  getNextApproach(asteroidData) {
    if (!asteroidData.closeApproachData || asteroidData.closeApproachData.length === 0) {
      return null;
    }

    const now = new Date();
    const futureApproaches = asteroidData.closeApproachData
      .filter(approach => new Date(approach.date) > now)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return futureApproaches.length > 0 ? futureApproaches[0] : asteroidData.closeApproachData[0];
  }

  /**
   * Determine risk level from score
   * @param {number} score - Risk score (0-1)
   * @returns {string} Risk level (low/medium/high)
   */
  getRiskLevel(score) {
    if (score >= config.risk.highThreshold) return 'high';
    if (score >= config.risk.mediumThreshold) return 'medium';
    return 'low';
  }

  /**
   * Check if risk level has changed significantly
   * @param {number} oldScore - Previous risk score
   * @param {number} newScore - New risk score
   * @returns {boolean} True if change is significant
   */
  hasSignificantRiskChange(oldScore, newScore) {
    const threshold = 0.2; // 20% change threshold
    return Math.abs(newScore - oldScore) >= threshold;
  }

  /**
   * Get human-readable risk description
   * @param {string} level - Risk level
   * @param {number} score - Risk score
   * @returns {string} Description
   */
  getRiskDescription(level, score) {
    const descriptions = {
      low: 'This asteroid poses minimal threat. It will pass at a safe distance.',
      medium: 'This asteroid warrants monitoring. While not immediately dangerous, it passes relatively close to Earth.',
      high: 'This asteroid requires close attention. It has characteristics that make it potentially hazardous.'
    };

    return descriptions[level] || 'Risk assessment unavailable.';
  }

  /**
   * Generate detailed risk report
   * @param {Object} asteroidData - Asteroid data
   * @param {Object} riskAssessment - Risk assessment
   * @returns {Object} Detailed report
   */
  generateRiskReport(asteroidData, riskAssessment) {
    const nextApproach = this.getNextApproach(asteroidData);
    
    return {
      asteroid: {
        id: asteroidData.id,
        name: asteroidData.name
      },
      risk: {
        level: riskAssessment.level,
        score: riskAssessment.score,
        description: this.getRiskDescription(riskAssessment.level, riskAssessment.score)
      },
      factors: {
        size: {
          value: riskAssessment.factors.size,
          description: this.getSizeDescription(asteroidData)
        },
        velocity: {
          value: riskAssessment.factors.velocity,
          description: nextApproach ? `${nextApproach.relativeVelocity.kmPerSecond.toFixed(2)} km/s` : 'N/A'
        },
        distance: {
          value: riskAssessment.factors.distance,
          description: nextApproach ? `${nextApproach.missDistance.lunar.toFixed(2)} lunar distances` : 'N/A'
        },
        hazardousStatus: asteroidData.isPotentiallyHazardous ? 'Potentially Hazardous' : 'Not Hazardous'
      },
      nextApproach: nextApproach ? {
        date: nextApproach.date,
        distance: `${nextApproach.missDistance.kilometers.toLocaleString()} km`,
        velocity: `${nextApproach.relativeVelocity.kmPerSecond.toFixed(2)} km/s`
      } : null
    };
  }

  /**
   * Get human-readable size description
   * @param {Object} asteroidData - Asteroid data
   * @returns {string} Size description
   */
  getSizeDescription(asteroidData) {
    if (!asteroidData.estimatedDiameter?.kilometers) {
      return 'Size unknown';
    }

    const min = asteroidData.estimatedDiameter.kilometers.min;
    const max = asteroidData.estimatedDiameter.kilometers.max;

    return `${(min * 1000).toFixed(0)}-${(max * 1000).toFixed(0)} meters`;
  }
}

module.exports = new RiskAnalysisService();
