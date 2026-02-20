// API Base URL - automatically detects environment
// Uses relative URL if frontend and backend are on same domain, otherwise uses full URL
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000'
    : ''; // Empty string for same-origin requests in production

// DOM elements
const continentFilter = document.getElementById('continentFilter');
const countryFilter = document.getElementById('countryFilter');
const publicOnly = document.getElementById('publicOnly');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');
const resultsDiv = document.getElementById('results');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');

// Load all destinations on page load
window.addEventListener('DOMContentLoaded', () => {
    fetchAllDestinations();
});

// Event listeners
searchBtn.addEventListener('click', handleSearch);
clearBtn.addEventListener('click', clearFilters);

// Allow Enter key to trigger search
countryFilter.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

async function fetchAllDestinations() {
    showLoading();
    hideError();
    
    try {
        const response = await fetch(`${API_BASE_URL}/api`);
        if (!response.ok) throw new Error('Failed to fetch destinations');
        
        const data = await response.json();
        displayResults(data);
    } catch (error) {
        showError('Failed to load destinations. Please check your connection and try again.');
        console.error('Error:', error);
    } finally {
        hideLoading();
    }
}

async function handleSearch() {
    showLoading();
    hideError();
    
    const continent = continentFilter.value.trim();
    const country = countryFilter.value.trim();
    const isPublic = publicOnly.checked;
    
    try {
        let url = `${API_BASE_URL}/api`;
        const params = new URLSearchParams();
        
        if (continent) {
            params.append('continent', continent);
        }
        if (country) {
            params.append('country', country);
        }
        if (isPublic) {
            params.append('is_open_to_public', 'true');
        }
        
        if (params.toString()) {
            url += '?' + params.toString();
        }
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch destinations');
        
        const data = await response.json();
        displayResults(data);
    } catch (error) {
        showError('Failed to search destinations. Please try again.');
        console.error('Error:', error);
    } finally {
        hideLoading();
    }
}

function displayResults(destinations) {
    resultsDiv.innerHTML = '';
    
    if (destinations.length === 0) {
        resultsDiv.innerHTML = '<div class="no-results">No destinations found matching your criteria.</div>';
        return;
    }
    
    destinations.forEach(destination => {
        const card = createDestinationCard(destination);
        resultsDiv.appendChild(card);
    });
}

function createDestinationCard(destination) {
    const card = document.createElement('div');
    card.className = 'destination-card';
    
    const funFact = destination.details.find(d => d.fun_fact);
    const description = destination.details.find(d => d.description);
    
    card.innerHTML = `
        ${destination.image ? `<img src="${destination.image}" alt="${destination.name}" class="destination-image" onerror="this.style.display='none'">` : ''}
        <div class="destination-card-content">
            <h2>${destination.name}</h2>
            <div class="location-info">
                <span>📍 ${destination.location}</span>
                <span>🌎 ${destination.country}</span>
                <span>🗺️ ${destination.continent}</span>
            </div>
            <span class="public-badge ${destination.is_open_to_public ? 'open' : 'closed'}">
                ${destination.is_open_to_public ? '✓ Open to Public' : '✗ Not Open to Public'}
            </span>
            ${description ? `<p class="description">${description.description}</p>` : ''}
            ${funFact ? `<div class="fun-fact">${funFact.fun_fact}</div>` : ''}
        </div>
    `;
    
    return card;
}

function clearFilters() {
    continentFilter.value = '';
    countryFilter.value = '';
    publicOnly.checked = false;
    fetchAllDestinations();
}

function showLoading() {
    loadingDiv.classList.remove('hidden');
    resultsDiv.innerHTML = '';
}

function hideLoading() {
    loadingDiv.classList.add('hidden');
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    errorDiv.classList.add('hidden');
}
