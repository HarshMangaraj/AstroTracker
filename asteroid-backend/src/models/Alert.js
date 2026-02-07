// src/models/Alert.js
const mongoose = require('mongoose');

/**
 * Alert Schema
 * Stores alert history and scheduled notifications
 */
const alertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  asteroidId: {
    type: String,
    required: true,
    index: true
  },
  asteroidName: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['approach', 'risk_change', 'new_data', 'custom'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  details: {
    approachDate: Date,
    missDistance: Number,
    velocity: Number,
    riskScore: Number,
    previousRiskScore: Number
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'dismissed'],
    default: 'pending'
  },
  sentAt: Date,
  sentVia: [{
    type: String,
    enum: ['email', 'push', 'sms']
  }],
  scheduledFor: {
    type: Date,
    index: true
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  error: String,
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

/**
 * Compound indexes for efficient queries
 */
alertSchema.index({ userId: 1, createdAt: -1 });
alertSchema.index({ userId: 1, status: 1 });
alertSchema.index({ status: 1, scheduledFor: 1 });

/**
 * Mark alert as read
 * @returns {Promise<Alert>}
 */
alertSchema.methods.markAsRead = async function() {
  this.read = true;
  this.readAt = new Date();
  return await this.save();
};

/**
 * Mark alert as sent
 * @param {Array<string>} channels - Channels used to send alert
 * @returns {Promise<Alert>}
 */
alertSchema.methods.markAsSent = async function(channels = ['email']) {
  this.status = 'sent';
  this.sentAt = new Date();
  this.sentVia = channels;
  return await this.save();
};

/**
 * Mark alert as failed
 * @param {string} errorMessage - Error description
 * @returns {Promise<Alert>}
 */
alertSchema.methods.markAsFailed = async function(errorMessage) {
  this.status = 'failed';
  this.error = errorMessage;
  return await this.save();
};

/**
 * Static method to get pending alerts ready to be sent
 * @returns {Promise<Array<Alert>>}
 */
alertSchema.statics.getPendingAlerts = function() {
  const now = new Date();
  return this.find({
    status: 'pending',
    $or: [
      { scheduledFor: { $lte: now } },
      { scheduledFor: { $exists: false } }
    ]
  })
  .populate('userId', 'email username alertPreferences')
  .sort({ createdAt: 1 })
  .limit(100); // Process in batches
};

/**
 * Static method to get user's unread alerts
 * @param {string} userId - User ID
 * @returns {Promise<Array<Alert>>}
 */
alertSchema.statics.getUnreadByUser = function(userId) {
  return this.find({
    userId,
    read: false,
    status: 'sent'
  }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Alert', alertSchema);
