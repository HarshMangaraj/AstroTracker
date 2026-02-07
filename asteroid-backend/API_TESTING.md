# API Testing Guide

Quick guide to test the Asteroid Tracking API endpoints.

## Setup

1. Install dependencies:
```bash
cd asteroid-backend
npm install
```

2. Configure `.env`:
```bash
cp .env.example .env
# Edit .env with your settings
```

3. Start server:
```bash
npm run dev
```

## Test Sequence

### 1. Health Check
```bash
curl http://localhost:5000/health
```

### 2. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the token from response!

### 3. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 4. Get Current User
```bash
TOKEN="your-token-here"

curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Get Upcoming Asteroids
```bash
curl "http://localhost:5000/api/asteroids/upcoming?days=7" \
  -H "Authorization: Bearer $TOKEN"
```

### 6. Search Asteroids
```bash
curl "http://localhost:5000/api/asteroids/search?q=apophis" \
  -H "Authorization: Bearer $TOKEN"
```

### 7. Add to Watch List
First, get an asteroid ID from search, then:

```bash
curl -X POST http://localhost:5000/api/watch \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "asteroidId": "2099942",
    "notes": "Apophis - close approach in 2029"
  }'
```

### 8. Get Watch List
```bash
curl http://localhost:5000/api/watch \
  -H "Authorization: Bearer $TOKEN"
```

### 9. Get Alerts
```bash
curl http://localhost:5000/api/alerts \
  -H "Authorization: Bearer $TOKEN"
```

### 10. Update Alert Preferences
```bash
curl -X PUT http://localhost:5000/api/auth/alert-preferences \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "emailNotifications": true,
    "riskLevels": ["medium", "high"],
    "advanceNoticeDays": 14
  }'
```

## Postman Collection

Import this JSON into Postman:

```json
{
  "info": {
    "name": "Asteroid Tracker API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    },
    {
      "key": "token",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"username\": \"testuser\",\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{baseUrl}}/auth/register"
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{baseUrl}}/auth/login"
          }
        }
      ]
    }
  ]
}
```

## Common Issues

### "Unauthorized" Error
- Make sure token is valid
- Include "Bearer " prefix
- Token expires after 7 days

### "NASA API Error"
- Check NASA_API_KEY is set
- Verify API key is valid
- Check rate limits (1000/hour)

### "MongoDB Connection Failed"
- Ensure MongoDB is running
- Check MONGODB_URI is correct
- Verify network connectivity

## Next Steps

1. Test all endpoints
2. Try error scenarios
3. Test rate limiting
4. Verify email notifications
5. Check scheduled jobs
