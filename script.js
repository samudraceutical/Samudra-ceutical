// Global variables
let map = null;
let marker = null;
let trackingInterval = null;
let isTracking = false;
let trackingHistory = [];

// DOM Elements
const requestPermissionBtn = document.getElementById('requestPermissionBtn');
const startTrackingBtn = document.getElementById('startTrackingBtn');
const stopTrackingBtn = document.getElementById('stopTrackingBtn');
const permissionStatus = document.getElementById('permissionStatus');
const currentLocation = document.getElementById('currentLocation');
const trackingHistoryEl = document.getElementById('trackingHistory');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// Initialize the application
function init() {
    // Load tracking history from localStorage
    loadTrackingHistory();
    
    // Check if geolocation is supported
    if (!navigator.geolocation) {
        updatePermissionStatus('denied', 'Geolocation not supported by your browser');
        return;
    }
    
    // Check current permission state
    checkPermissionState();
    
    // Initialize map
    initMap();
    
    // Event listeners
    requestPermissionBtn.addEventListener('click', requestLocationPermission);
    startTrackingBtn.addEventListener('click', startTracking);
    stopTrackingBtn.addEventListener('click', stopTracking);
    clearHistoryBtn.addEventListener('click', clearHistory);
}

// Initialize Leaflet map
function initMap() {
    map = L.map('map').setView([0, 0], 2);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);
}

// Check permission state
async function checkPermissionState() {
    if (navigator.permissions) {
        try {
            const result = await navigator.permissions.query({ name: 'geolocation' });
            
            if (result.state === 'granted') {
                updatePermissionStatus('granted', 'Location permission granted');
                showTrackingButtons();
            } else if (result.state === 'denied') {
                updatePermissionStatus('denied', 'Location permission denied');
            } else {
                updatePermissionStatus('pending', 'Permission not requested');
            }
            
            // Listen for permission changes
            result.addEventListener('change', () => {
                checkPermissionState();
            });
        } catch (error) {
            console.log('Permission API not fully supported:', error);
        }
    }
}

// Request location permission
function requestLocationPermission() {
    updatePermissionStatus('pending', 'Requesting permission...');
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            updatePermissionStatus('granted', 'Location permission granted');
            showTrackingButtons();
            displayLocation(position);
            updateMap(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
            handleLocationError(error);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Start tracking
function startTracking() {
    if (isTracking) return;
    
    isTracking = true;
    updatePermissionStatus('tracking', 'Tracking active...');
    startTrackingBtn.style.display = 'none';
    stopTrackingBtn.style.display = 'inline-block';
    
    // Get initial position
    getCurrentLocation();
    
    // Track every 5 seconds
    trackingInterval = setInterval(() => {
        getCurrentLocation();
    }, 5000);
}

// Stop tracking
function stopTracking() {
    if (!isTracking) return;
    
    isTracking = false;
    updatePermissionStatus('granted', 'Tracking stopped');
    stopTrackingBtn.style.display = 'none';
    startTrackingBtn.style.display = 'inline-block';
    
    if (trackingInterval) {
        clearInterval(trackingInterval);
        trackingInterval = null;
    }
}

// Get current location
function getCurrentLocation() {
    navigator.geolocation.getCurrentPosition(
        (position) => {
            displayLocation(position);
            updateMap(position.coords.latitude, position.coords.longitude);
            addToHistory(position);
        },
        (error) => {
            handleLocationError(error);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Display location information
function displayLocation(position) {
    const { latitude, longitude, accuracy, altitude, speed, heading } = position.coords;
    const timestamp = new Date(position.timestamp).toLocaleString();
    
    currentLocation.innerHTML = `
        <p><strong>Latitude:</strong> ${latitude.toFixed(6)}°</p>
        <p><strong>Longitude:</strong> ${longitude.toFixed(6)}°</p>
        <p><strong>Accuracy:</strong> ±${accuracy.toFixed(2)} meters</p>
        ${altitude !== null ? `<p><strong>Altitude:</strong> ${altitude.toFixed(2)} meters</p>` : ''}
        ${speed !== null ? `<p><strong>Speed:</strong> ${speed.toFixed(2)} m/s</p>` : ''}
        ${heading !== null ? `<p><strong>Heading:</strong> ${heading.toFixed(2)}°</p>` : ''}
        <p><strong>Timestamp:</strong> ${timestamp}</p>
    `;
}

// Update map with current location
function updateMap(lat, lng) {
    map.setView([lat, lng], 13);
    
    if (marker) {
        marker.setLatLng([lat, lng]);
    } else {
        marker = L.marker([lat, lng]).addTo(map);
        marker.bindPopup('<b>Your Location</b><br>Samudra Ceutical Tracker').openPopup();
    }
}

// Add location to history
function addToHistory(position) {
    const { latitude, longitude, accuracy } = position.coords;
    const timestamp = new Date(position.timestamp);
    
    const historyItem = {
        latitude,
        longitude,
        accuracy,
        timestamp: timestamp.toISOString(),
        displayTime: timestamp.toLocaleString()
    };
    
    trackingHistory.unshift(historyItem);
    
    // Keep only last 50 entries
    if (trackingHistory.length > 50) {
        trackingHistory = trackingHistory.slice(0, 50);
    }
    
    saveTrackingHistory();
    displayTrackingHistory();
}

// Display tracking history
function displayTrackingHistory() {
    if (trackingHistory.length === 0) {
        trackingHistoryEl.innerHTML = '<p class="no-data">No tracking history available</p>';
        return;
    }
    
    trackingHistoryEl.innerHTML = trackingHistory.map((item, index) => `
        <div class="history-item">
            <span class="timestamp">${item.displayTime}</span>
            <div class="coordinates">
                <strong>Lat:</strong> ${item.latitude.toFixed(6)}° | 
                <strong>Lng:</strong> ${item.longitude.toFixed(6)}° | 
                <strong>Accuracy:</strong> ±${item.accuracy.toFixed(2)}m
            </div>
        </div>
    `).join('');
}

// Save tracking history to localStorage
function saveTrackingHistory() {
    try {
        localStorage.setItem('trackingHistory', JSON.stringify(trackingHistory));
    } catch (error) {
        console.error('Error saving tracking history:', error);
    }
}

// Load tracking history from localStorage
function loadTrackingHistory() {
    try {
        const saved = localStorage.getItem('trackingHistory');
        if (saved) {
            trackingHistory = JSON.parse(saved);
            displayTrackingHistory();
        }
    } catch (error) {
        console.error('Error loading tracking history:', error);
        trackingHistory = [];
    }
}

// Clear tracking history
function clearHistory() {
    if (confirm('Are you sure you want to clear all tracking history?')) {
        trackingHistory = [];
        localStorage.removeItem('trackingHistory');
        displayTrackingHistory();
    }
}

// Update permission status display
function updatePermissionStatus(status, message) {
    const statusIcons = {
        pending: '⏳',
        granted: '✅',
        denied: '❌',
        tracking: '📍'
    };
    
    permissionStatus.className = `status-badge ${status}`;
    permissionStatus.innerHTML = `
        <span class="status-icon">${statusIcons[status]}</span>
        <span class="status-text">${message}</span>
    `;
}

// Show tracking buttons
function showTrackingButtons() {
    requestPermissionBtn.style.display = 'none';
    startTrackingBtn.style.display = 'inline-block';
}

// Handle location errors
function handleLocationError(error) {
    let errorMessage = '';
    
    switch (error.code) {
        case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied';
            updatePermissionStatus('denied', errorMessage);
            break;
        case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            updatePermissionStatus('denied', errorMessage);
            break;
        case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            updatePermissionStatus('denied', errorMessage);
            break;
        default:
            errorMessage = 'An unknown error occurred';
            updatePermissionStatus('denied', errorMessage);
            break;
    }
    
    currentLocation.innerHTML = `<p class="no-data" style="color: #f44336;">${errorMessage}</p>`;
    console.error('Geolocation error:', error);
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
