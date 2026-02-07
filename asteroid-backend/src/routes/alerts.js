// src/routes/alerts.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { mongoIdValidation } = require('../utils/validators');
const {
  getAlerts,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteAlert,
  clearReadAlerts
} = require('../controllers/alertController');

/**
 * @route   GET /api/alerts
 * @desc    Get all alerts for current user
 * @access  Private
 */
router.get('/', protect, getAlerts);

/**
 * @route   GET /api/alerts/unread-count
 * @desc    Get count of unread alerts
 * @access  Private
 */
router.get('/unread-count', protect, getUnreadCount);

/**
 * @route   PUT /api/alerts/mark-all-read
 * @desc    Mark all alerts as read
 * @access  Private
 */
router.put('/mark-all-read', protect, markAllAsRead);

/**
 * @route   DELETE /api/alerts/clear-read
 * @desc    Delete all read alerts
 * @access  Private
 */
router.delete('/clear-read', protect, clearReadAlerts);

/**
 * @route   PUT /api/alerts/:id/read
 * @desc    Mark alert as read
 * @access  Private
 */
router.put('/:id/read', protect, mongoIdValidation, validate, markAsRead);

/**
 * @route   DELETE /api/alerts/:id
 * @desc    Delete an alert
 * @access  Private
 */
router.delete('/:id', protect, mongoIdValidation, validate, deleteAlert);

module.exports = router;
