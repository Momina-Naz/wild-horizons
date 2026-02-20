# Deployment Guide

This guide covers the changes made to prepare the Wild Horizons project for deployment.

## Changes Made

### 1. Environment-Aware API Configuration
- **File**: `app.js`
- **Change**: API_BASE_URL now automatically detects the environment
  - Development: Uses `http://localhost:8000`
  - Production: Uses relative URLs (same-origin requests)

### 2. Configurable Server Port
- **File**: `server.js`
- **Change**: Port now configurable via `PORT` environment variable
  - Default: 8000
  - Set via: `PORT=3000 npm start`

### 3. CORS Configuration
- **File**: `utils/sendJSONResponse.js`
- **Change**: CORS now respects environment
  - Development: Allows all origins (`*`)
  - Production: Can be configured via `FRONTEND_URL` environment variable

### 4. Static File Serving
- **File**: `server.js`
- **Change**: Server now serves static files (HTML, CSS, JS, images)
  - Frontend can be served from the same server
  - Supports all common file types
  - Includes security measures to prevent directory traversal

### 5. Security Headers
- **File**: `utils/sendJSONResponse.js`
- **Change**: Added security headers in production:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `X-XSS-Protection: 1; mode=block`
  - `Strict-Transport-Security` (HSTS)

### 6. Error Handling
- **File**: `server.js`
- **Change**: Added comprehensive error handling:
  - Server error handling
  - Unhandled promise rejection handling
  - Uncaught exception handling
  - Better error messages (environment-aware)

### 7. Production Scripts
- **File**: `package.json`
- **Change**: Added npm scripts:
  - `npm start` - Default (uses environment or defaults to development)
  - `npm run dev` - Explicitly sets development mode
  - `npm run prod` - Explicitly sets production mode

## Environment Variables

Create a `.env` file in the project root (see `.env.example` for template):

```env
NODE_ENV=production
PORT=8000
FRONTEND_URL=https://yourdomain.com
```

### Variables:
- `NODE_ENV`: Set to `production` for production deployment
- `PORT`: Server port (default: 8000)
- `FRONTEND_URL`: Frontend domain for CORS (optional, defaults to `*`)

## Deployment Options

### Option 1: Single Server Deployment
Deploy both frontend and backend on the same server:

1. Set environment variables
2. Run `npm run prod`
3. Server will serve both API and static files
4. Access at `http://yourdomain.com`

### Option 2: Separate Frontend/Backend Deployment
Deploy frontend and backend separately:

**Backend:**
1. Set `NODE_ENV=production`
2. Set `FRONTEND_URL` to your frontend domain
3. Deploy backend server
4. API accessible at `https://api.yourdomain.com`

**Frontend:**
1. Update `app.js` API_BASE_URL if needed
2. Deploy to static hosting (Netlify, Vercel, etc.)
3. Frontend accessible at `https://yourdomain.com`

## Pre-Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure `FRONTEND_URL` for CORS (if deploying separately)
- [ ] Set appropriate `PORT` (or use default 8000)
- [ ] Test API endpoints
- [ ] Test static file serving
- [ ] Verify images load correctly
- [ ] Check error handling
- [ ] Review security headers
- [ ] Set up HTTPS (recommended for production)
- [ ] Configure reverse proxy (nginx) if needed
- [ ] Set up process manager (PM2, systemd, etc.)
- [ ] Configure logging/monitoring

## Production Recommendations

1. **HTTPS**: Always use HTTPS in production
2. **Process Manager**: Use PM2 or systemd to manage the Node.js process
3. **Reverse Proxy**: Use nginx as a reverse proxy for better performance
4. **Monitoring**: Set up error tracking (Sentry, etc.)
5. **Logging**: Configure proper logging
6. **Rate Limiting**: Consider adding rate limiting for API endpoints
7. **Database**: If scaling, consider moving from static data to a real database

## Testing Deployment Locally

Test production mode locally:

```bash
# Set environment variables
export NODE_ENV=production
export PORT=8000

# Start server
npm run prod

# Test in browser
open http://localhost:8000
```

## Troubleshooting

### Port Already in Use
```bash
# Use a different port
PORT=3000 npm start
```

### CORS Errors
- Check `FRONTEND_URL` environment variable
- Verify frontend domain matches CORS configuration

### Static Files Not Loading
- Check file paths in `data/data.js`
- Verify files exist in `public/` directory
- Check server logs for 404 errors

### Images Not Displaying
- Verify image paths start with `/public/`
- Check that image files exist in `public/` directory
- Check browser console for 404 errors
