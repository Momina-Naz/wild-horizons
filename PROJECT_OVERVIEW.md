# 🌍 Wild Horizons - Complete Project Overview

## 📋 Table of Contents
1. [Project Architecture](#project-architecture)
2. [Backend (API) Deep Dive](#backend-api-deep-dive)
3. [Frontend Deep Dive](#frontend-deep-dive)
4. [Data Flow](#data-flow)
5. [File Structure Explained](#file-structure-explained)
6. [API Endpoints](#api-endpoints)
7. [How Everything Connects](#how-everything-connects)

---

## 🏗️ Project Architecture

### Overview
**Wild Horizons** is a full-stack web application that displays information about 19 unique destinations around the world. It consists of:

- **Backend**: Node.js HTTP server (no framework, pure Node.js)
- **Frontend**: Vanilla JavaScript, HTML, CSS
- **Data**: Static JSON data stored in JavaScript modules
- **Communication**: RESTful API with CORS enabled

### Technology Stack
- **Backend**: Node.js (ES Modules)
- **Frontend**: Vanilla JavaScript (no frameworks)
- **Styling**: CSS3 with modern features (Grid, Flexbox, Gradients)
- **Data Format**: JSON/JavaScript objects

---

## 🔧 Backend (API) Deep Dive

### 1. **server.js** - The Main Server

```javascript
import http from 'node:http'
```

**What it does:**
- Creates an HTTP server using Node.js's built-in `http` module
- Handles all incoming requests
- Routes requests to appropriate handlers
- Sends JSON responses back to clients

**Key Components:**

#### Port Configuration
```javascript
const PORT = 8000
```
- Server listens on port 8000
- Accessible at `http://localhost:8000`

#### Request Handler
```javascript
const server = http.createServer(async (req, res) => {
  // req = incoming request
  // res = outgoing response
})
```

**Request Processing Flow:**

1. **Load Data**: `await getDataFromDB()` - Gets all destinations
2. **Parse URL**: Creates URL object to extract pathname and query parameters
3. **Extract Query Params**: Converts URL search params to object
4. **Route Matching**: Checks which endpoint was requested
5. **Process Request**: Filters data based on route/params
6. **Send Response**: Returns JSON data

#### Routing Logic

**Route 1: `/api` (GET)**
```javascript
if (urlObj.pathname === '/api' && req.method === 'GET') {
  let filteredData = getDataByQueryParams(destinations, queryObj)
  sendJSONResponse(res, 200, filteredData)
}
```
- Handles query parameters: `?continent=Asia&country=China&is_open_to_public=true`
- Can filter by multiple criteria simultaneously
- Returns filtered results

**Route 2: `/api/continent/:continent` (GET)**
```javascript
else if (req.url.startsWith('/api/continent') && req.method === 'GET') {
  const continent = req.url.split('/').pop()  // Extracts "Asia" from "/api/continent/Asia"
  const filteredData = getDataByPathParams(destinations, 'continent', continent)
  sendJSONResponse(res, 200, filteredData)
}
```
- Path parameter routing
- Example: `/api/continent/Asia` returns all Asian destinations
- Case-insensitive matching

**Route 3: `/api/country/:country` (GET)**
```javascript
else if (req.url.startsWith('/api/country') && req.method === 'GET') {
  const country = req.url.split('/').pop()  // Extracts "USA" from "/api/country/USA"
  const filteredData = getDataByPathParams(destinations, 'country', country)
  sendJSONResponse(res, 200, filteredData)
}
```
- Similar to continent route but filters by country
- Example: `/api/country/USA` returns all USA destinations

**Route 4: 404 Handler**
```javascript
else {
  sendJSONResponse(res, 404, {
    error: "not found",
    message: "The requested route does not exist"
  })
}
```
- Catches all unmatched routes
- Returns 404 error with JSON message

### 2. **database/db.js** - Data Access Layer

```javascript
import { data } from "../data/data.js"

export async function getDataFromDB() {
  return data;
}
```

**Purpose:**
- Abstraction layer between server and data
- Currently returns static data (simulates database)
- Uses `async` to allow for future database integration
- Imports data from `data/data.js`

**Why this pattern?**
- Separation of concerns
- Easy to swap static data for real database later
- Consistent interface for data access

### 3. **utils/sendJSONResponse.js** - Response Helper

```javascript
export const sendJSONResponse = (res, statusCode, payload) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Access-Control-Allow-Origin', '*')  // CORS
    res.setHeader('Access-Control-Allow-Methods', 'GET')
    res.statusCode = statusCode
    res.end(JSON.stringify(payload))
}
```

**What it does:**
1. Sets content type to JSON
2. **Enables CORS** - Allows frontend from any domain to access API
3. Sets allowed HTTP methods
4. Sets status code (200, 404, etc.)
5. Converts JavaScript object to JSON string and sends it

**CORS Explained:**
- Without CORS, browsers block requests from different origins
- `Access-Control-Allow-Origin: *` allows any domain
- Essential for frontend-backend communication

### 4. **utils/getDataByPathParams.js** - Path Parameter Filter

```javascript
export const getDataByPathParams = (data, locationType, locationName) => {
  return data.filter((destination) => {
    return destination[locationType].toLowerCase() === locationName.toLowerCase()
  })
}
```

**How it works:**
- Takes all destinations, field name, and value to match
- Uses `filter()` to create new array with matching items
- Case-insensitive comparison (`.toLowerCase()`)
- Returns filtered array

**Example:**
```javascript
getDataByPathParams(destinations, 'continent', 'Asia')
// Returns: [Waitomo, Door to Hell, Socotra, ...] (all Asian destinations)
```

### 5. **utils/getDataByQueryParams.js** - Query Parameter Filter

```javascript
export const getDataByQueryParams = (data, queryObj) => {
  const { continent, country, is_open_to_public } = queryObj
  
  if (continent) {
    data = data.filter(destination => 
      destination.continent.toLowerCase() === continent.toLowerCase() 
    )
  }
  
  if (country) {
    data = data.filter(destination => 
      destination.country.toLowerCase() === country.toLowerCase() 
    )
  }
  
  if (is_open_to_public) {
    data = data.filter(destination => 
      destination.is_open_to_public === JSON.parse(is_open_to_public) 
    )
  }
  
  return data
}
```

**How it works:**
- Extracts query parameters from URL
- Applies filters sequentially (can combine multiple filters)
- Each filter narrows down the results
- Returns final filtered array

**Example:**
```
/api?continent=Asia&is_open_to_public=true
```
1. Filters by continent = "Asia"
2. Then filters by is_open_to_public = true
3. Returns only Asian destinations that are open to public

**Important:** Filters are applied in sequence (AND logic, not OR)

### 6. **data/data.js** - The Data Source

**Structure:**
```javascript
export const data = [
  {
    name: "Waitomo Glowworm Caves",
    location: "Waitomo",
    country: "New Zealand",
    continent: "Oceania",
    is_open_to_public: true,
    image: "https://images.unsplash.com/...",
    details: [
      { fun_fact: "..." },
      { description: "..." }
    ],
    uuid: "550e8400-e29b-41d4-a716-446655440001"
  },
  // ... 18 more destinations
]
```

**Data Fields:**
- `name`: Destination name
- `location`: Specific location within country
- `country`: Country name
- `continent`: Continent name
- `is_open_to_public`: Boolean (true/false)
- `image`: URL to destination image
- `details`: Array of objects with `fun_fact` and `description`
- `uuid`: Unique identifier

**Total:** 19 destinations across 6 continents

---

## 🎨 Frontend Deep Dive

### 1. **index.html** - The HTML Structure

**Structure:**
```html
<!DOCTYPE html>
<html>
  <head>
    <!-- Meta tags, title, CSS link -->
  </head>
  <body>
    <div class="container">
      <header>...</header>
      <div class="filters">...</div>
      <div id="loading">...</div>
      <div id="error">...</div>
      <div id="results">...</div>
    </div>
    <script src="app.js"></script>
  </body>
</html>
```

**Key Elements:**

**Filters Section:**
- `<select id="continentFilter">` - Dropdown for continents
- `<input id="countryFilter">` - Text input for country
- `<input type="checkbox" id="publicOnly">` - Checkbox for public filter
- `<button id="searchBtn">` - Search button
- `<button id="clearBtn">` - Clear filters button

**Display Areas:**
- `#loading` - Shows "Loading..." message
- `#error` - Shows error messages
- `#results` - Container for destination cards (dynamically populated)

### 2. **app.js** - The Frontend Logic

#### Initialization
```javascript
const API_BASE_URL = 'http://localhost:8000';

// DOM element references
const continentFilter = document.getElementById('continentFilter');
// ... other elements
```

**Why store DOM elements?**
- Performance: Query DOM once, reuse references
- Cleaner code: Easy to access elements
- Better practice than querying repeatedly

#### Event Listeners

**Page Load:**
```javascript
window.addEventListener('DOMContentLoaded', () => {
    fetchAllDestinations();
});
```
- Runs when HTML is fully loaded
- Automatically fetches and displays all destinations

**Button Clicks:**
```javascript
searchBtn.addEventListener('click', handleSearch);
clearBtn.addEventListener('click', clearFilters);
```

**Enter Key:**
```javascript
countryFilter.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});
```
- Allows searching by pressing Enter in country field

#### Core Functions

**fetchAllDestinations()**
```javascript
async function fetchAllDestinations() {
    showLoading();
    hideError();
    
    try {
        const response = await fetch(`${API_BASE_URL}/api`);
        if (!response.ok) throw new Error('Failed to fetch destinations');
        
        const data = await response.json();
        displayResults(data);
    } catch (error) {
        showError('Failed to load destinations...');
    } finally {
        hideLoading();
    }
}
```

**Flow:**
1. Show loading indicator
2. Hide any previous errors
3. Fetch data from API
4. Check if response is OK
5. Parse JSON response
6. Display results
7. Handle errors if any
8. Hide loading indicator

**handleSearch()**
```javascript
async function handleSearch() {
    const continent = continentFilter.value.trim();
    const country = countryFilter.value.trim();
    const isPublic = publicOnly.checked;
    
    let url = `${API_BASE_URL}/api`;
    const params = new URLSearchParams();
    
    if (continent) params.append('continent', continent);
    if (country) params.append('country', country);
    if (isPublic) params.append('is_open_to_public', 'true');
    
    if (params.toString()) {
        url += '?' + params.toString();
    }
    
    // Fetch and display...
}
```

**How it works:**
1. Gets values from form inputs
2. Builds URL with query parameters
3. Only adds parameters that have values
4. Fetches filtered data
5. Displays results

**Example URL generated:**
```
http://localhost:8000/api?continent=Asia&country=China&is_open_to_public=true
```

**displayResults()**
```javascript
function displayResults(destinations) {
    resultsDiv.innerHTML = '';  // Clear previous results
    
    if (destinations.length === 0) {
        resultsDiv.innerHTML = '<div class="no-results">No destinations found...</div>';
        return;
    }
    
    destinations.forEach(destination => {
        const card = createDestinationCard(destination);
        resultsDiv.appendChild(card);
    });
}
```

**createDestinationCard()**
```javascript
function createDestinationCard(destination) {
    const card = document.createElement('div');
    card.className = 'destination-card';
    
    const funFact = destination.details.find(d => d.fun_fact);
    const description = destination.details.find(d => d.description);
    
    card.innerHTML = `
        ${destination.image ? `<img src="${destination.image}" ...>` : ''}
        <h2>${destination.name}</h2>
        <div class="location-info">...</div>
        <span class="public-badge">...</span>
        ${description ? `<p>${description.description}</p>` : ''}
        ${funFact ? `<div class="fun-fact">${funFact.fun_fact}</div>` : ''}
    `;
    
    return card;
}
```

**What it does:**
1. Creates a new `<div>` element
2. Finds fun_fact and description from details array
3. Builds HTML string with destination data
4. Uses template literals for dynamic content
5. Returns the card element

**Helper Functions:**
- `showLoading()` / `hideLoading()` - Toggle loading indicator
- `showError()` / `hideError()` - Toggle error messages
- `clearFilters()` - Reset all filters and reload all destinations

### 3. **styles.css** - The Styling

**Key Features:**

**CSS Reset:**
```css
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}
```
- Removes default browser styles
- `box-sizing: border-box` makes sizing predictable

**Gradient Background:**
```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```
- Modern gradient from purple to violet

**Grid Layout:**
```css
.results {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 25px;
}
```
- Responsive grid that adapts to screen size
- Cards automatically wrap to new rows
- Minimum 350px per card, fills available space

**Card Hover Effects:**
```css
.destination-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
```
- Cards lift up on hover
- Enhanced shadow for depth

**Responsive Design:**
- Uses `flex-wrap` for filters
- Grid adapts to screen size
- Mobile-friendly

---

## 🔄 Data Flow

### Complete Request-Response Cycle

```
1. User opens browser → index.html loads
   ↓
2. app.js executes → DOMContentLoaded event fires
   ↓
3. fetchAllDestinations() called
   ↓
4. Fetch request sent: GET http://localhost:8000/api
   ↓
5. server.js receives request
   ↓
6. getDataFromDB() called → imports data from data.js
   ↓
7. getDataByQueryParams() filters data (if query params exist)
   ↓
8. sendJSONResponse() sends JSON back
   ↓
9. Frontend receives response → response.json() parses JSON
   ↓
10. displayResults() called with data array
   ↓
11. createDestinationCard() creates HTML for each destination
   ↓
12. Cards appended to #results div
   ↓
13. User sees destination cards with images
```

### Search Flow

```
1. User selects "Asia" from dropdown, types "China", checks "Public only"
   ↓
2. Clicks "Search" button
   ↓
3. handleSearch() called
   ↓
4. Builds URL: /api?continent=Asia&country=China&is_open_to_public=true
   ↓
5. Fetch request sent with query parameters
   ↓
6. Server receives request
   ↓
7. getDataByQueryParams() applies filters:
   - Filter by continent = "Asia"
   - Filter by country = "China"  
   - Filter by is_open_to_public = true
   ↓
8. Returns filtered array (e.g., Red Beach in China)
   ↓
9. Frontend displays only matching destinations
```

---

## 📁 File Structure Explained

```
wild-horizons/
│
├── server.js              # Main HTTP server (entry point)
├── package.json           # Project configuration
├── index.html             # Frontend HTML
├── app.js                 # Frontend JavaScript
├── styles.css             # Frontend styling
│
├── data/
│   └── data.js            # 19 destination objects (data source)
│
├── database/
│   └── db.js              # Data access layer (abstraction)
│
└── utils/
    ├── sendJSONResponse.js      # Response helper
    ├── getDataByPathParams.js   # Path param filter
    └── getDataByQueryParams.js  # Query param filter
```

**Why this structure?**
- **Separation of concerns**: Each file has one responsibility
- **Modularity**: Easy to modify one part without affecting others
- **Reusability**: Utility functions can be used anywhere
- **Maintainability**: Easy to find and fix issues

---

## 🌐 API Endpoints

### 1. GET `/api`
**Description:** Get all destinations (with optional filters)

**Query Parameters:**
- `continent` (optional): Filter by continent name
- `country` (optional): Filter by country name
- `is_open_to_public` (optional): Filter by public access (true/false)

**Examples:**
```
GET /api
→ Returns all 19 destinations

GET /api?continent=Asia
→ Returns all Asian destinations

GET /api?continent=Asia&is_open_to_public=true
→ Returns Asian destinations that are open to public

GET /api?country=USA&is_open_to_public=true
→ Returns USA destinations that are open to public
```

**Response:**
```json
[
  {
    "name": "Waitomo Glowworm Caves",
    "location": "Waitomo",
    "country": "New Zealand",
    "continent": "Oceania",
    "is_open_to_public": true,
    "image": "https://...",
    "details": [...],
    "uuid": "..."
  },
  ...
]
```

### 2. GET `/api/continent/:continent`
**Description:** Get destinations by continent

**Path Parameter:**
- `:continent` - Continent name (case-insensitive)

**Examples:**
```
GET /api/continent/Asia
→ Returns all Asian destinations

GET /api/continent/Europe
→ Returns all European destinations
```

### 3. GET `/api/country/:country`
**Description:** Get destinations by country

**Path Parameter:**
- `:country` - Country name (case-insensitive)

**Examples:**
```
GET /api/country/USA
→ Returns all USA destinations

GET /api/country/New Zealand
→ Returns all New Zealand destinations
```

### 4. Any other route
**Response:** 404 Not Found
```json
{
  "error": "not found",
  "message": "The requested route does not exist"
}
```

---

## 🔗 How Everything Connects

### Backend Connections

```
server.js
  ├─→ imports getDataFromDB() from database/db.js
  ├─→ imports sendJSONResponse() from utils/sendJSONResponse.js
  ├─→ imports getDataByPathParams() from utils/getDataByPathParams.js
  └─→ imports getDataByQueryParams() from utils/getDataByQueryParams.js

database/db.js
  └─→ imports data from data/data.js
```

### Frontend Connections

```
index.html
  ├─→ links styles.css (styling)
  └─→ loads app.js (functionality)

app.js
  └─→ fetches data from http://localhost:8000/api
```

### Communication Flow

```
Browser (Frontend)
    ↕ HTTP Requests/Responses
Node.js Server (Backend)
    ↕ Function Calls
Data & Utilities
```

### CORS Configuration

**Why needed?**
- Frontend runs on `http://localhost:8080` (or file://)
- Backend runs on `http://localhost:8000`
- Different origins = CORS required

**How it works:**
```javascript
res.setHeader('Access-Control-Allow-Origin', '*')
```
- Allows requests from any origin
- Essential for development
- In production, replace `*` with specific domain

---

## 🎯 Key Concepts Explained

### 1. **ES Modules (import/export)**
```javascript
// Export
export const data = [...]
export function getDataFromDB() {...}

// Import
import { data } from './data/data.js'
import { getDataFromDB } from './database/db.js'
```
- Modern JavaScript module system
- Allows code splitting and reusability
- `package.json` has `"type": "module"` to enable this

### 2. **Async/Await**
```javascript
async function fetchAllDestinations() {
    const response = await fetch(url)
    const data = await response.json()
}
```
- Handles asynchronous operations (API calls)
- `async` makes function return a Promise
- `await` waits for Promise to resolve
- Prevents blocking the main thread

### 3. **URL Parsing**
```javascript
const urlObj = new URL(req.url, `http://${req.headers.host}`)
const queryObj = Object.fromEntries(urlObj.searchParams)
```
- Parses URL to extract pathname and query parameters
- Converts URLSearchParams to plain object
- Enables easy parameter access

### 4. **Array Methods**
- `filter()`: Creates new array with matching items
- `find()`: Returns first matching item
- `forEach()`: Iterates over array
- `map()`: Transforms array (not used here, but common)

### 5. **DOM Manipulation**
```javascript
const card = document.createElement('div')
card.innerHTML = `...`
resultsDiv.appendChild(card)
```
- Creates elements dynamically
- Updates page content without reload
- Modern approach (vs innerHTML on existing elements)

---

## 🚀 Running the Project

### Start Backend
```bash
npm start
# Server starts on http://localhost:8000
```

### Start Frontend
```bash
# Option 1: Open index.html directly in browser
# Option 2: Use HTTP server
python3 -m http.server 8080
# Then visit http://localhost:8080
```

### Test API
```bash
# Get all destinations
curl http://localhost:8000/api

# Filter by continent
curl "http://localhost:8000/api?continent=Asia"

# Filter by country
curl http://localhost:8000/api/country/USA
```

---

## 🔍 Debugging Tips

### Backend Issues
1. Check server is running: `ps aux | grep node`
2. Check port 8000 is free: `lsof -i :8000`
3. Check server logs for errors
4. Test API directly with curl or browser

### Frontend Issues
1. Open browser DevTools (F12)
2. Check Console tab for JavaScript errors
3. Check Network tab for failed requests
4. Verify API_BASE_URL matches server port
5. Check CORS headers in Network tab

### Common Issues
- **Images not loading**: Check image URLs are valid
- **No results**: Check API is returning data
- **CORS errors**: Verify CORS headers in response
- **404 errors**: Check route paths match exactly

---

## 📚 Learning Points

### What This Project Teaches

1. **Pure Node.js HTTP Server**: No Express, just core modules
2. **RESTful API Design**: Proper routing and status codes
3. **Frontend-Backend Separation**: Clear boundaries
4. **Async Programming**: Promises, async/await
5. **DOM Manipulation**: Dynamic content creation
6. **CSS Grid & Flexbox**: Modern layout techniques
7. **ES Modules**: Modern JavaScript module system
8. **CORS**: Cross-origin resource sharing
9. **Error Handling**: Try/catch, user feedback
10. **Code Organization**: Modular, maintainable structure

---

## 🎓 Next Steps to Enhance

1. **Add a Real Database**: Replace static data with MongoDB/PostgreSQL
2. **Add Authentication**: User login/signup
3. **Add Favorites**: Let users save favorite destinations
4. **Add Search**: Full-text search across destinations
5. **Add Pagination**: Limit results per page
6. **Add Image Upload**: Let users upload destination photos
7. **Add Comments**: User reviews/comments
8. **Add Maps**: Show destinations on interactive map
9. **Add Filtering UI**: More filter options
10. **Add Animations**: Smooth transitions and effects

---

## 📝 Summary

**Wild Horizons** is a well-structured, educational project demonstrating:
- Backend API development with Node.js
- Frontend development with vanilla JavaScript
- RESTful API design
- Modern web development practices
- Clean code organization

The project is **production-ready** in structure but uses static data. To make it production-ready, add a real database and proper error handling.

---

**Created for deep understanding of the Wild Horizons project** 🌍
