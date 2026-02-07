// src/services/nasaService.js
const axios = require('axios');
const { getConfig } = require('../config/env');
const logger = require('../utils/logger');

const config = getConfig();

/**
 * NASA NeoWs API Service
 * Documentation: https://api.nasa.gov/
 */
class NasaService {
  constructor() {
    this.baseUrl = config.nasa.baseUrl;
    this.apiKey = config.nasa.apiKey;
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      params: {
        api_key: this.apiKey
      }
    });
  }

  /**
   * Get asteroid feed for a date range
   * @param {string} startDate - Start date (YYYY-MM-DD)
   * @param {string} endDate - End date (YYYY-MM-DD)
   * @returns {Promise<Object>} Asteroid feed data
   */
  async getAsteroidFeed(startDate, endDate) {
    try {
      const response = await this.axiosInstance.get('/feed', {
        params: { start_date: startDate, end_date: endDate }
      });

      logger.info(`Fetched asteroid feed from ${startDate} to ${endDate}`);
      return response.data;
    } catch (error) {
      logger.error('Error fetching asteroid feed:', error.message);
      throw new Error('Failed to fetch asteroid data from NASA API');
    }
  }

  /**
   * Get detailed information about a specific asteroid
   * @param {string} asteroidId - NASA JPL asteroid ID
   * @returns {Promise<Object>} Asteroid details
   */
  async getAsteroidDetails(asteroidId) {
    try {
      const response = await this.axiosInstance.get(`/neo/${asteroidId}`);
      logger.info(`Fetched details for asteroid ${asteroidId}`);
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        throw new Error('Asteroid not found');
      }
      logger.error(`Error fetching asteroid ${asteroidId}:`, error.message);
      throw new Error('Failed to fetch asteroid details from NASA API');
    }
  }

  /**
   * Browse all asteroids with pagination
   * @param {number} page - Page number (default: 0)
   * @param {number} size - Page size (default: 20, max: 100)
   * @returns {Promise<Object>} Paginated asteroid list
   */
  async browseAsteroids(page = 0, size = 20) {
    try {
      const response = await this.axiosInstance.get('/neo/browse', {
        params: { page, size }
      });

      logger.info(`Browsed asteroids - page ${page}, size ${size}`);
      return response.data;
    } catch (error) {
      logger.error('Error browsing asteroids:', error.message);
      throw new Error('Failed to browse asteroids from NASA API');
    }
  }

  /**
   * Get today's asteroid feed
   * @returns {Promise<Object>} Today's asteroids
   */
  async getTodayAsteroids() {
    const today = new Date().toISOString().split('T')[0];
    return await this.getAsteroidFeed(today, today);
  }

  /**
   * Get asteroids for the next N days
   * @param {number} days - Number of days to fetch (max: 7 for NASA API)
   * @returns {Promise<Object>} Asteroid feed
   */
  async getUpcomingAsteroids(days = 7) {
    if (days > 7) days = 7; // NASA API limit

    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    return await this.getAsteroidFeed(startDate, endDate);
  }

  /**
   * Parse and format asteroid data from NASA response
   * @param {Object} nasaAsteroid - Raw NASA asteroid object
   * @returns {Object} Formatted asteroid data
   */
  formatAsteroidData(nasaAsteroid) {
    const closeApproach = nasaAsteroid.close_approach_data || [];
    
    return {
      id: nasaAsteroid.id,
      name: nasaAsteroid.name,
      absoluteMagnitude: nasaAsteroid.absolute_magnitude_h,
      estimatedDiameter: nasaAsteroid.estimated_diameter,
      isPotentiallyHazardous: nasaAsteroid.is_potentially_hazardous_asteroid,
      closeApproachData: closeApproach.map(approach => ({
        date: new Date(approach.close_approach_date_full),
        relativeVelocity: {
          kmPerSecond: parseFloat(approach.relative_velocity.kilometers_per_second),
          kmPerHour: parseFloat(approach.relative_velocity.kilometers_per_hour)
        },
        missDistance: {
          astronomical: parseFloat(approach.miss_distance.astronomical),
          kilometers: parseFloat(approach.miss_distance.kilometers),
          lunar: parseFloat(approach.miss_distance.lunar)
        },
        orbitingBody: approach.orbiting_body
      })),
      nasaJplUrl: nasaAsteroid.nasa_jpl_url,
      isPotentiallyHazardousAsteroid: nasaAsteroid.is_potentially_hazardous_asteroid
    };
  }

  /**
   * Search asteroids by name or ID
   * @param {string} query - Search query
   * @param {number} limit - Maximum results
   * @returns {Promise<Array>} Matching asteroids
   */
  async searchAsteroids(query, limit = 10) {
    try {
      // Browse asteroids and filter by name/ID
      const response = await this.browseAsteroids(0, 100);
      const asteroids = response.near_earth_objects || [];

      const results = asteroids
        .filter(asteroid => 
          asteroid.name.toLowerCase().includes(query.toLowerCase()) ||
          asteroid.id.includes(query)
        )
        .slice(0, limit)
        .map(asteroid => this.formatAsteroidData(asteroid));

      return results;
    } catch (error) {
      logger.error('Error searching asteroids:', error.message);
      throw new Error('Failed to search asteroids');
    }
  }
}

module.exports = new NasaService();
