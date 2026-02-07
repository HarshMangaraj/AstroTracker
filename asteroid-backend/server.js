// server.js
const createApp = require('./src/app');
const { connectDB, disconnectDB } = require('./src/config/database');
const { validateEnv, getConfig } = require('./src/config/env');
const alertScheduler = require('./src/jobs/alertScheduler');
const logger = require('./src/utils/logger');

/**
 * Main server startup function
 */
const startServer = async () => {
  try {
    // Validate environment variables
    logger.info('Validating environment variables...');
    validateEnv();

    const config = getConfig();

    // Connect to MongoDB
    logger.info('Connecting to MongoDB...');
    await connectDB();

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server running in ${config.nodeEnv} mode on port ${config.port}`);
      logger.info(`Health check: http://localhost:${config.port}/health`);
      logger.info(`API endpoints: http://localhost:${config.port}/api`);
    });

    // Start alert scheduler
    logger.info('Starting alert scheduler...');
    alertScheduler.start();

    // Graceful shutdown handlers
    const shutdown = async (signal) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);

      // Stop accepting new requests
      server.close(async () => {
        logger.info('HTTP server closed');

        // Stop alert scheduler
        alertScheduler.stop();

        // Close database connection
        await disconnectDB();

        logger.info('Graceful shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    // Listen for shutdown signals
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      shutdown('UNCAUGHT_EXCEPTION');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      shutdown('UNHANDLED_REJECTION');
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
