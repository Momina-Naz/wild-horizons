# Vercel Deployment Guide

This guide covers deploying Wild Horizons to Vercel with both frontend and backend.

## What Was Changed

### 1. Created `vercel.json`
- Configuration file for Vercel deployment
- Routes API requests to serverless functions
- Serves static files (HTML, CSS, JS, images)

### 2. Created `api/[...path].js`
- Serverless function that handles all API routes
- Supports:
  - `/api` - Get all destinations (with query params)
  - `/api/continent/:continent` - Filter by continent
  - `/api/country/:country` - Filter by country

### 3. Updated `utils/sendJSONResponse.js`
- Now supports both Node.js http.ServerResponse and Vercel's Express-like response
- Works in both local development and Vercel production

### 4. Updated `package.json`
- Added `vercel-dev` script for local testing

## Deployment Steps

### Option 1: Deploy via Vercel CLI (Recommended)

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   # First deployment (will ask questions)
   vercel
   
   # Production deployment
   vercel --prod
   ```

4. **Test locally (optional):**
   ```bash
   vercel dev
   ```
   This runs your app locally with Vercel's environment.

### Option 2: Deploy via GitHub (Easiest)

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "Ready for Vercel deployment"
   git push origin main
   ```

2. **Go to Vercel:**
   - Visit [vercel.com](https://vercel.com)
   - Sign up/Login with GitHub

3. **Import Project:**
   - Click "Add New Project"
   - Select your `wild-horizons` repository
   - Vercel will auto-detect settings:
     - Framework Preset: **Other**
     - Root Directory: `./` (leave as is)
     - Build Command: (leave empty)
     - Output Directory: (leave empty)
     - Install Command: (leave empty)

4. **Environment Variables (Optional):**
   - Click "Environment Variables"
   - Add: `NODE_ENV` = `production`
   - Click "Deploy"

5. **Wait for deployment:**
   - Vercel will build and deploy automatically
   - Your app will be live at: `https://wild-horizons.vercel.app`

## Project Structure

```
wild-horizons/
├── api/
│   └── [...path].js          # Serverless function (handles all API routes)
├── data/
│   └── data.js
├── database/
│   └── db.js
├── public/                    # Static images (served automatically)
├── utils/
│   ├── sendJSONResponse.js
│   ├── getDataByPathParams.js
│   └── getDataByQueryParams.js
├── index.html                 # Frontend (served automatically)
├── app.js                     # Frontend JavaScript
├── styles.css                 # Frontend CSS
├── vercel.json                # Vercel configuration
└── package.json
```

## How It Works

### Frontend
- Static files (HTML, CSS, JS) are served automatically by Vercel
- Images in `public/` folder are accessible at `/public/image-name.jpg`
- `app.js` uses relative URLs (`/api`) which works perfectly on Vercel

### Backend (API)
- All API routes (`/api/*`) are handled by the serverless function in `api/[...path].js`
- Vercel automatically creates serverless functions from files in the `api/` folder
- The catch-all route `[...path].js` handles all API endpoints

## API Endpoints

Once deployed, these endpoints will work:

- `GET /api` - Get all destinations
- `GET /api?continent=Asia` - Filter by continent
- `GET /api?country=USA&is_open_to_public=true` - Multiple filters
- `GET /api/continent/Asia` - Get destinations by continent
- `GET /api/country/USA` - Get destinations by country

## Testing Locally

Before deploying, test with Vercel's local environment:

```bash
# Install Vercel CLI
npm install -g vercel

# Run local dev server
vercel dev
```

This will:
- Start a local server (usually on port 3000)
- Mimic Vercel's production environment
- Hot-reload on file changes

## Environment Variables

You can set environment variables in Vercel dashboard:

1. Go to your project on Vercel
2. Settings → Environment Variables
3. Add variables:
   - `NODE_ENV` = `production`
   - `FRONTEND_URL` = (optional, for CORS)

## Custom Domain

To use a custom domain:

1. Go to your project on Vercel
2. Settings → Domains
3. Add your domain
4. Follow DNS configuration instructions

## Troubleshooting

### API Routes Not Working
- Check that `api/[...path].js` exists
- Verify `vercel.json` is configured correctly
- Check Vercel deployment logs

### Images Not Loading
- Verify images are in `public/` folder
- Check image paths in `data/data.js` start with `/public/`
- Check browser console for 404 errors

### CORS Errors
- Shouldn't happen since frontend and API are on same domain
- If deploying separately, set `FRONTEND_URL` environment variable

### Build Errors
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility

## Free Tier Limits

Vercel's free tier includes:
- ✅ Unlimited deployments
- ✅ 100GB bandwidth/month
- ✅ Serverless functions (100GB-hours/month)
- ✅ Automatic HTTPS
- ✅ Custom domains
- ✅ Preview deployments for every push

## Next Steps

1. Deploy to Vercel using one of the methods above
2. Test all API endpoints
3. Test frontend functionality
4. Share your live URL!

Your app will be live at: `https://wild-horizons.vercel.app` (or your custom domain)
