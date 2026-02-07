# Asteroid Tracking Backend API

A comprehensive Node.js + Express backend for tracking near-Earth asteroids with risk analysis and automated alerts.

## Features

- 🔐 **Authentication**: JWT-based auth with bcrypt password hashing
- 🌍 **NASA Integration**: Real-time data from NASA NeoWs API
- 📊 **Risk Analysis**: Automated threat assessment based on size, velocity, and distance
- ⭐ **Watch List**: Track specific asteroids with CRUD operations
- 🔔 **Smart Alerts**: Automated scheduling and email notifications
- 📧 **Email Service**: Customizable notification system
- ⏰ **Cron Jobs**: Scheduled data updates and alert processing
- 🛡️ **Security**: Rate limiting, helmet, CORS protection
- 📝 **Logging**: Winston-based comprehensive logging

## Tech Stack

- **Runtime**: Node.js 16+
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT + bcrypt
- **Email**: Nodemailer
- **Scheduling**: node-cron
- **Logging**: Winston
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting

## Project Structure

```
asteroid-backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utilities
│   ├── jobs/            # Scheduled jobs
│   └── app.js           # Express app setup
├── server.js            # Entry point
├── package.json
├── .env.example
└── README.md
```

## Installation

### Prerequisites

- Node.js 16 or higher
- MongoDB (local or Atlas)
- NASA API key (free from https://api.nasa.gov/)

### Setup Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd asteroid-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/asteroid-tracker
JWT_SECRET=your-super-secret-key-here
NASA_API_KEY=your-nasa-api-key
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

4. **Start MongoDB** (if running locally)
```bash
mongod
```

5. **Run the server**
```bash
# Development
npm run dev

# Production
npm start
```

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | Yes | 5000 |
| `NODE_ENV` | Environment | No | development |
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `JWT_EXPIRE` | JWT expiration time | No | 7d |
| `NASA_API_KEY` | NASA API key | Yes | - |
| `EMAIL_SERVICE` | Email service provider | No | gmail |
| `EMAIL_USER` | Email account | No | - |
| `EMAIL_PASSWORD` | Email password | No | - |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | No | 900000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | No | 100 |
| `ALERT_CHECK_CRON` | Alert check schedule | No | 0 */6 * * * |

## API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Update Alert Preferences
```http
PUT /api/auth/alert-preferences
Authorization: Bearer <token>
Content-Type: application/json

{
  "emailNotifications": true,
  "riskLevels": ["medium", "high"],
  "advanceNoticeDays": 7
}
```

### Asteroids

#### Get Asteroid Feed
```http
GET /api/asteroids/feed?startDate=2024-01-01&endDate=2024-01-07
Authorization: Bearer <token>
```

#### Search Asteroids
```http
GET /api/asteroids/search?q=apophis
Authorization: Bearer <token>
```

#### Get Asteroid Details
```http
GET /api/asteroids/:asteroidId
Authorization: Bearer <token>
```

#### Get Upcoming Asteroids
```http
GET /api/asteroids/upcoming?days=7
Authorization: Bearer <token>
```

#### Get Risk Report
```http
GET /api/asteroids/:asteroidId/risk-report
Authorization: Bearer <token>
```

### Watch List

#### Get Watched Asteroids
```http
GET /api/watch
Authorization: Bearer <token>
```

#### Add to Watch List
```http
POST /api/watch
Authorization: Bearer <token>
Content-Type: application/json

{
  "asteroidId": "2029075",
  "notes": "Potentially hazardous"
}
```

#### Update Watched Asteroid
```http
PUT /api/watch/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "notes": "Updated notes",
  "customAlertEnabled": true
}
```

#### Refresh Asteroid Data
```http
POST /api/watch/:id/refresh
Authorization: Bearer <token>
```

#### Delete from Watch List
```http
DELETE /api/watch/:id
Authorization: Bearer <token>
```

### Alerts

#### Get All Alerts
```http
GET /api/alerts?unread=true&severity=high&limit=50
Authorization: Bearer <token>
```

#### Get Unread Count
```http
GET /api/alerts/unread-count
Authorization: Bearer <token>
```

#### Mark Alert as Read
```http
PUT /api/alerts/:id/read
Authorization: Bearer <token>
```

#### Delete Alert
```http
DELETE /api/alerts/:id
Authorization: Bearer <token>
```

## Risk Analysis

The system calculates risk scores (0-1) based on:

- **Size Factor (30%)**: Asteroid diameter
- **Velocity Factor (20%)**: Relative velocity
- **Distance Factor (40%)**: Miss distance from Earth
- **Hazard Status (10%)**: NASA's potentially hazardous classification

Risk Levels:
- **Low**: Score < 0.4
- **Medium**: Score 0.4 - 0.7
- **High**: Score > 0.7

## Alert System

### Scheduled Jobs

1. **Asteroid Check**: Runs every 6 hours (configurable)
   - Checks all watched asteroids for approaching dates
   - Creates alerts for asteroids within user's advance notice period

2. **Alert Sending**: Runs every hour
   - Processes pending alerts
   - Sends email notifications
   - Updates alert status

### Alert Types

- `approach`: Close approach notification
- `risk_change`: Significant risk level change
- `new_data`: New asteroid data available
- `custom`: User-created alerts

## Email Notifications

Configure email service in `.env`:

```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
```

**Gmail Setup**:
1. Enable 2-factor authentication
2. Generate app-specific password
3. Use app password in `EMAIL_PASSWORD`

## Error Handling

All errors return JSON:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Validation errors
}
```

HTTP Status Codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `500`: Server Error

## Logging

Logs are stored in `logs/` directory:
- `combined.log`: All logs
- `error.log`: Error logs only
- `exceptions.log`: Uncaught exceptions
- `rejections.log`: Unhandled promise rejections

Log levels: `error`, `warn`, `info`, `debug`

## Security Features

- JWT authentication
- Password hashing with bcrypt
- Rate limiting (100 req/15min)
- Helmet security headers
- CORS protection
- Input validation
- MongoDB injection prevention

## Testing

```bash
npm test
```

## Development

```bash
# Watch mode with auto-restart
npm run dev

# Manual testing
curl http://localhost:5000/health
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Configure MongoDB Atlas
4. Set up email service
5. Enable HTTPS
6. Configure reverse proxy (nginx)
7. Set up process manager (PM2)

### PM2 Example

```bash
npm install -g pm2
pm2 start server.js --name asteroid-api
pm2 save
pm2 startup
```

## NASA API Information

- **Endpoint**: https://api.nasa.gov/neo/rest/v1
- **Rate Limit**: 1000 requests/hour (with API key)
- **Free API Key**: https://api.nasa.gov/
- **Documentation**: https://api.nasa.gov/

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB is running
mongod --version

# Test connection
mongosh "mongodb://localhost:27017"
```

### Email Not Sending
- Verify EMAIL_USER and EMAIL_PASSWORD
- Check email service allows less secure apps
- Use app-specific password for Gmail

### NASA API Errors
- Verify API key is valid
- Check rate limits (1000/hour)
- Use DEMO_KEY for testing (limited)

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## License

MIT License

## Support

For issues and questions:
- Create an issue on GitHub
- Email: support@example.com

## Acknowledgments

- NASA NeoWs API for asteroid data
- Express.js community
- MongoDB team
