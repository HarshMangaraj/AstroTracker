// src/services/alertService.js
const Alert = require('../models/Alert');
const WatchedAsteroid = require('../models/WatchedAsteroid');
const User = require('../models/User');
const emailService = require('./emailService');
const logger = require('../utils/logger');

/**
 * Alert Service
 * Manages alert creation, scheduling, and delivery
 */
class AlertService {
  /**
   * Create a new alert
   * @param {Object} alertData - Alert data
   * @returns {Promise<Alert>} Created alert
   */
  async createAlert(alertData) {
    try {
      const alert = new Alert(alertData);
      await alert.save();
      logger.info(`Alert created: ${alert._id} for user ${alert.userId}`);
      return alert;
    } catch (error) {
      logger.error('Error creating alert:', error);
      throw error;
    }
  }

  /**
   * Create approach alert for an asteroid
   * @param {string} userId - User ID
   * @param {Object} watchedAsteroid - Watched asteroid document
   * @returns {Promise<Alert>} Created alert
   */
  async createApproachAlert(userId, watchedAsteroid) {
    const nextApproach = watchedAsteroid.getNextApproach();
    if (!nextApproach) return null;

    const approachDate = new Date(nextApproach.date);
    const daysUntil = Math.ceil((approachDate - new Date()) / (1000 * 60 * 60 * 24));

    const message = `${watchedAsteroid.asteroidName} will make a close approach in ${daysUntil} days on ${approachDate.toLocaleDateString()}. ` +
      `Miss distance: ${nextApproach.missDistance.lunar.toFixed(2)} lunar distances. ` +
      `Risk level: ${watchedAsteroid.riskAssessment.level}.`;

    return await this.createAlert({
      userId,
      asteroidId: watchedAsteroid.asteroidId,
      asteroidName: watchedAsteroid.asteroidName,
      type: 'approach',
      severity: watchedAsteroid.riskAssessment.level,
      message,
      details: {
        approachDate,
        missDistance: nextApproach.missDistance.lunar,
        velocity: nextApproach.relativeVelocity.kmPerSecond,
        riskScore: watchedAsteroid.riskAssessment.score
      }
    });
  }

  /**
   * Create risk change alert
   * @param {string} userId - User ID
   * @param {Object} watchedAsteroid - Watched asteroid document
   * @param {number} previousScore - Previous risk score
   * @returns {Promise<Alert>} Created alert
   */
  async createRiskChangeAlert(userId, watchedAsteroid, previousScore) {
    const currentScore = watchedAsteroid.riskAssessment.score;
    const change = currentScore > previousScore ? 'increased' : 'decreased';
    const percentChange = Math.abs((currentScore - previousScore) * 100).toFixed(1);

    const message = `Risk level for ${watchedAsteroid.asteroidName} has ${change} by ${percentChange}%. ` +
      `New risk level: ${watchedAsteroid.riskAssessment.level} (score: ${currentScore.toFixed(2)}).`;

    return await this.createAlert({
      userId,
      asteroidId: watchedAsteroid.asteroidId,
      asteroidName: watchedAsteroid.asteroidName,
      type: 'risk_change',
      severity: watchedAsteroid.riskAssessment.level,
      message,
      details: {
        riskScore: currentScore,
        previousRiskScore: previousScore
      }
    });
  }

  /**
   * Process and send pending alerts
   * Called by scheduled job
   * @returns {Promise<Object>} Processing results
   */
  async processPendingAlerts() {
    try {
      const pendingAlerts = await Alert.getPendingAlerts();
      logger.info(`Processing ${pendingAlerts.length} pending alerts`);

      const results = {
        sent: 0,
        failed: 0,
        skipped: 0
      };

      for (const alert of pendingAlerts) {
        try {
          // Check if user has notifications enabled
          if (!alert.userId || !alert.userId.alertPreferences.emailNotifications) {
            await alert.markAsFailed('User notifications disabled');
            results.skipped++;
            continue;
          }

          // Check if alert severity matches user preferences
          if (!alert.userId.alertPreferences.riskLevels.includes(alert.severity)) {
            await alert.markAsFailed('Alert severity not in user preferences');
            results.skipped++;
            continue;
          }

          // Send email notification
          const sent = await this.sendAlertEmail(alert);
          
          if (sent) {
            await alert.markAsSent(['email']);
            results.sent++;
          } else {
            await alert.markAsFailed('Email send failed');
            results.failed++;
          }
        } catch (error) {
          logger.error(`Error processing alert ${alert._id}:`, error);
          await alert.markAsFailed(error.message);
          results.failed++;
        }
      }

      logger.info(`Alert processing complete: ${results.sent} sent, ${results.failed} failed, ${results.skipped} skipped`);
      return results;
    } catch (error) {
      logger.error('Error processing pending alerts:', error);
      throw error;
    }
  }

  /**
   * Send alert via email
   * @param {Alert} alert - Alert document
   * @returns {Promise<boolean>} True if sent successfully
   */
  async sendAlertEmail(alert) {
    try {
      if (!alert.userId || !alert.userId.email) {
        logger.warn(`No email for user ${alert.userId}`);
        return false;
      }

      const subject = `Asteroid Alert: ${alert.asteroidName} [${alert.severity.toUpperCase()}]`;
      
      const html = `
        <h2>Asteroid Alert</h2>
        <p><strong>Asteroid:</strong> ${alert.asteroidName}</p>
        <p><strong>Severity:</strong> ${alert.severity.toUpperCase()}</p>
        <p><strong>Message:</strong> ${alert.message}</p>
        ${alert.details.approachDate ? `<p><strong>Approach Date:</strong> ${new Date(alert.details.approachDate).toLocaleString()}</p>` : ''}
        ${alert.details.missDistance ? `<p><strong>Miss Distance:</strong> ${alert.details.missDistance.toFixed(2)} lunar distances</p>` : ''}
        ${alert.details.velocity ? `<p><strong>Velocity:</strong> ${alert.details.velocity.toFixed(2)} km/s</p>` : ''}
        <hr>
        <p style="color: #666; font-size: 12px;">
          You are receiving this alert because you are watching this asteroid in your Asteroid Tracker account.
          To manage your alert preferences, please log in to your account.
        </p>
      `;

      await emailService.sendEmail(alert.userId.email, subject, html);
      logger.info(`Alert email sent to ${alert.userId.email} for ${alert.asteroidName}`);
      return true;
    } catch (error) {
      logger.error('Error sending alert email:', error);
      return false;
    }
  }

  /**
   * Check all watched asteroids for alert conditions
   * Called by scheduled job
   * @returns {Promise<number>} Number of alerts created
   */
  async checkWatchedAsteroidsForAlerts() {
    try {
      const watchedAsteroids = await WatchedAsteroid.find({ customAlertEnabled: true })
        .populate('userId');

      logger.info(`Checking ${watchedAsteroids.length} watched asteroids for alerts`);

      let alertsCreated = 0;

      for (const watched of watchedAsteroids) {
        try {
          const user = watched.userId;
          if (!user) continue;

          const daysAhead = user.alertPreferences.advanceNoticeDays || 7;

          // Check if asteroid needs approach alert
          if (watched.needsAlert(daysAhead)) {
            // Check if alert already exists for this approach
            const existingAlert = await Alert.findOne({
              userId: user._id,
              asteroidId: watched.asteroidId,
              type: 'approach',
              status: { $in: ['pending', 'sent'] },
              createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
            });

            if (!existingAlert) {
              await this.createApproachAlert(user._id, watched);
              alertsCreated++;
            }
          }
        } catch (error) {
          logger.error(`Error checking asteroid ${watched.asteroidId}:`, error);
        }
      }

      logger.info(`Created ${alertsCreated} new alerts`);
      return alertsCreated;
    } catch (error) {
      logger.error('Error checking watched asteroids:', error);
      throw error;
    }
  }

  /**
   * Get user's alerts
   * @param {string} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} User's alerts
   */
  async getUserAlerts(userId, options = {}) {
    const {
      unreadOnly = false,
      limit = 50,
      skip = 0,
      severity = null
    } = options;

    const query = { userId };
    
    if (unreadOnly) {
      query.read = false;
      query.status = 'sent';
    }

    if (severity) {
      query.severity = severity;
    }

    return await Alert.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);
  }

  /**
   * Mark alert as read
   * @param {string} alertId - Alert ID
   * @param {string} userId - User ID
   * @returns {Promise<Alert>} Updated alert
   */
  async markAlertAsRead(alertId, userId) {
    const alert = await Alert.findOne({ _id: alertId, userId });
    
    if (!alert) {
      throw new Error('Alert not found');
    }

    return await alert.markAsRead();
  }

  /**
   * Delete alert
   * @param {string} alertId - Alert ID
   * @param {string} userId - User ID
   * @returns {Promise<void>}
   */
  async deleteAlert(alertId, userId) {
    const result = await Alert.deleteOne({ _id: alertId, userId });
    
    if (result.deletedCount === 0) {
      throw new Error('Alert not found');
    }
  }
}

module.exports = new AlertService();
