// src/controllers/alertController.js
const alertService = require('../services/alertService');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * Get all alerts for current user
 * @route GET /api/alerts
 * @access Private
 */
const getAlerts = asyncHandler(async (req, res) => {
  const { unread, severity, limit, page } = req.query;

  const options = {
    unreadOnly: unread === 'true',
    severity,
    limit: parseInt(limit) || 50,
    skip: parseInt(page) * parseInt(limit || 50) || 0
  };

  const alerts = await alertService.getUserAlerts(req.user._id, options);

  res.json({
    success: true,
    data: {
      alerts,
      count: alerts.length
    }
  });
});

/**
 * Get unread alerts count
 * @route GET /api/alerts/unread-count
 * @access Private
 */
const getUnreadCount = asyncHandler(async (req, res) => {
  const alerts = await alertService.getUserAlerts(req.user._id, { unreadOnly: true });

  res.json({
    success: true,
    data: {
      count: alerts.length
    }
  });
});

/**
 * Mark alert as read
 * @route PUT /api/alerts/:id/read
 * @access Private
 */
const markAsRead = asyncHandler(async (req, res) => {
  const alert = await alertService.markAlertAsRead(req.params.id, req.user._id);

  res.json({
    success: true,
    message: 'Alert marked as read',
    data: {
      alert
    }
  });
});

/**
 * Mark all alerts as read
 * @route PUT /api/alerts/mark-all-read
 * @access Private
 */
const markAllAsRead = asyncHandler(async (req, res) => {
  const Alert = require('../models/Alert');
  
  const result = await Alert.updateMany(
    { userId: req.user._id, read: false },
    { read: true, readAt: new Date() }
  );

  res.json({
    success: true,
    message: 'All alerts marked as read',
    data: {
      updated: result.modifiedCount
    }
  });
});

/**
 * Delete an alert
 * @route DELETE /api/alerts/:id
 * @access Private
 */
const deleteAlert = asyncHandler(async (req, res) => {
  await alertService.deleteAlert(req.params.id, req.user._id);

  res.json({
    success: true,
    message: 'Alert deleted'
  });
});

/**
 * Delete all read alerts
 * @route DELETE /api/alerts/clear-read
 * @access Private
 */
const clearReadAlerts = asyncHandler(async (req, res) => {
  const Alert = require('../models/Alert');
  
  const result = await Alert.deleteMany({
    userId: req.user._id,
    read: true
  });

  res.json({
    success: true,
    message: 'Read alerts cleared',
    data: {
      deleted: result.deletedCount
    }
  });
});

module.exports = {
  getAlerts,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteAlert,
  clearReadAlerts
};
