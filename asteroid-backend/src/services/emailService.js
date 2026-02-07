// src/services/emailService.js
const nodemailer = require('nodemailer');
const { getConfig } = require('../config/env');
const logger = require('../utils/logger');

const config = getConfig();

/**
 * Email Service
 * Handles sending email notifications
 */
class EmailService {
  constructor() {
    this.transporter = null;
    this.initializeTransporter();
  }

  /**
   * Initialize email transporter
   */
  initializeTransporter() {
    // Check if email credentials are configured
    if (!config.email.user || !config.email.password) {
      logger.warn('Email service not configured. Email notifications will be disabled.');
      return;
    }

    try {
      this.transporter = nodemailer.createTransport({
        service: config.email.service,
        auth: {
          user: config.email.user,
          pass: config.email.password
        }
      });

      logger.info('Email service initialized');
    } catch (error) {
      logger.error('Failed to initialize email service:', error);
    }
  }

  /**
   * Send an email
   * @param {string} to - Recipient email
   * @param {string} subject - Email subject
   * @param {string} html - HTML content
   * @param {string} text - Plain text content (optional)
   * @returns {Promise<boolean>} True if sent successfully
   */
  async sendEmail(to, subject, html, text = null) {
    if (!this.transporter) {
      logger.warn('Email transporter not initialized. Cannot send email.');
      return false;
    }

    try {
      const mailOptions = {
        from: config.email.from,
        to,
        subject,
        html,
        text: text || this.htmlToText(html)
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent to ${to}: ${info.messageId}`);
      return true;
    } catch (error) {
      logger.error(`Error sending email to ${to}:`, error);
      return false;
    }
  }

  /**
   * Send welcome email to new user
   * @param {string} email - User email
   * @param {string} username - Username
   * @returns {Promise<boolean>}
   */
  async sendWelcomeEmail(email, username) {
    const subject = 'Welcome to Asteroid Tracker!';
    const html = `
      <h2>Welcome to Asteroid Tracker, ${username}!</h2>
      <p>Thank you for joining our asteroid monitoring community.</p>
      <h3>Get Started:</h3>
      <ul>
        <li>Search for near-Earth asteroids</li>
        <li>Add asteroids to your watch list</li>
        <li>Receive alerts for close approaches</li>
        <li>Monitor risk levels and updates</li>
      </ul>
      <p>Stay informed about celestial objects near our planet!</p>
      <hr>
      <p style="color: #666; font-size: 12px;">
        Powered by NASA's Near-Earth Object Web Service (NeoWs)
      </p>
    `;

    return await this.sendEmail(email, subject, html);
  }

  /**
   * Send password reset email
   * @param {string} email - User email
   * @param {string} resetToken - Password reset token
   * @returns {Promise<boolean>}
   */
  async sendPasswordResetEmail(email, resetToken) {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
    
    const subject = 'Password Reset Request';
    const html = `
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password for your Asteroid Tracker account.</p>
      <p>Click the link below to reset your password:</p>
      <p><a href="${resetUrl}" style="color: #007bff;">Reset Password</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <hr>
      <p style="color: #666; font-size: 12px;">
        For security reasons, this link is only valid for a short time.
      </p>
    `;

    return await this.sendEmail(email, subject, html);
  }

  /**
   * Convert HTML to plain text (basic implementation)
   * @param {string} html - HTML content
   * @returns {string} Plain text
   */
  htmlToText(html) {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Verify email transporter connection
   * @returns {Promise<boolean>}
   */
  async verifyConnection() {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      logger.info('Email service connection verified');
      return true;
    } catch (error) {
      logger.error('Email service verification failed:', error);
      return false;
    }
  }
}

module.exports = new EmailService();
