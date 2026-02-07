# Asteroid Tracking Backend - Folder Structure

```
asteroid-backend/
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB connection configuration
│   │   └── env.js                # Environment variables validation
│   ├── controllers/
│   │   ├── authController.js     # Authentication endpoints
│   │   ├── asteroidController.js # Asteroid data & search
│   │   ├── watchController.js    # Watched asteroids CRUD
│   │   └── alertController.js    # Alert management
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication middleware
│   │   ├── errorHandler.js       # Global error handling
│   │   └── validate.js           # Request validation middleware
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── WatchedAsteroid.js    # Watched asteroid schema
│   │   └── Alert.js              # Alert schema
│   ├── routes/
│   │   ├── auth.js               # Auth routes
│   │   ├── asteroids.js          # Asteroid routes
│   │   ├── watch.js              # Watch list routes
│   │   └── alerts.js             # Alert routes
│   ├── services/
│   │   ├── nasaService.js        # NASA NeoWs API integration
│   │   ├── riskAnalysis.js       # Risk calculation logic
│   │   ├── alertService.js       # Alert scheduling & notifications
│   │   └── emailService.js       # Email notification service
│   ├── utils/
│   │   ├── logger.js             # Winston logger setup
│   │   └── validators.js         # Input validation schemas
│   ├── jobs/
│   │   └── alertScheduler.js     # Cron jobs for alerts
│   └── app.js                    # Express app setup
├── server.js                     # Entry point
├── package.json                  # Dependencies
├── .env.example                  # Environment variables template
├── .gitignore                    # Git ignore file
└── README.md                     # Setup and usage instructions
```

## Key Features

1. **Authentication**: JWT-based auth with bcrypt password hashing
2. **NASA API Integration**: Fetch near-Earth objects data
3. **Risk Analysis**: Calculate threat levels based on size, velocity, distance
4. **Watch List**: CRUD operations for tracking specific asteroids
5. **Alerts**: Automated scheduling and notifications
6. **Clean Architecture**: Separation of concerns with controllers, services, models
