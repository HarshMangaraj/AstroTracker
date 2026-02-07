// src/jobs/alertScheduler.js
const cron = require('node-cron');
const alertService = require('../services/alertService');
const logger = require('../utils/logger');
const { getConfig } = require('../config/env');

const config = getConfig();

/**
 * Alert Scheduler
 * Runs scheduled jobs for checking and sending alerts
 */
class AlertScheduler {
  constructor() {
    this.jobs = [];
  }

  /**
   * Start all scheduled jobs
   */
  start() {
    logger.info('Starting alert scheduler...');

    // Job 1: Check watched asteroids for alerts
    const checkAsteroidsJob = cron.schedule(config.alerts.checkCron, async () => {
      logger.info('Running scheduled check for asteroid alerts...');
      try {
        const count = await alertService.checkWatchedAsteroidsForAlerts();
        logger.info(`Alert check complete. Created ${count} new alerts.`);
      } catch (error) {
        logger.error('Error in asteroid alert check job:', error);
      }
    });

    this.jobs.push(checkAsteroidsJob);

    // Job 2: Process and send pending alerts
    // Run every hour
    const sendAlertsJob = cron.schedule('0 * * * *', async () => {
      logger.info('Running scheduled alert sending...');
      try {
        const results = await alertService.processPendingAlerts();
        logger.info(`Alert sending complete. Sent: ${results.sent}, Failed: ${results.failed}, Skipped: ${results.skipped}`);
      } catch (error) {
        logger.error('Error in alert sending job:', error);
      }
    });

    this.jobs.push(sendAlertsJob);

    logger.info(`Alert scheduler started with ${this.jobs.length} jobs`);
    logger.info(`Asteroid check schedule: ${config.alerts.checkCron}`);
    logger.info('Alert sending schedule: Every hour');
  }

  /**
   * Stop all scheduled jobs
   */
  stop() {
    logger.info('Stopping alert scheduler...');
    this.jobs.forEach(job => job.stop());
    this.jobs = [];
    logger.info('Alert scheduler stopped');
  }

  /**
   * Run alert check manually (for testing)
   * @returns {Promise<number>} Number of alerts created
   */
  async runAlertCheck() {
    logger.info('Manual alert check triggered');
    return await alertService.checkWatchedAsteroidsForAlerts();
  }

  /**
   * Run alert sending manually (for testing)
   * @returns {Promise<Object>} Results
   */
  async runAlertSending() {
    logger.info('Manual alert sending triggered');
    return await alertService.processPendingAlerts();
  }
}

module.exports = new AlertScheduler();
