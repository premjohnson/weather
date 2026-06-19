/**
 * Nimbus Weather App - Core JavaScript
 * Uses Open-Meteo free API (no keys required)
 */

// --- Global App State ---
let weatherData = null;
let currentUnit = localStorage.getItem('weather_unit') || 'C'; // 'C' or 'F'
let activeLocation = JSON.parse(localStorage.getItem('weather_location')) || {
    name: "London",
    country: "United Kingdom",
    lat: 51.5085,
    lon: -0.1257
};

// --- Weather WMO Codes Config ---
const WMO_CONFIG = {
    0: { label: 'Clear Sky', theme: 'clear-day', themeNight: 'clear-night', icon: 'clear' },
    1: { label: 'Mainly Clear', theme: 'clear-day', themeNight: 'clear-night', icon: 'clear' },
    2: { label: 'Partly Cloudy', theme: 'cloudy', themeNight: 'cloudy', icon: 'cloudy' },
    3: { label: 'Overcast', theme: 'cloudy', themeNight: 'cloudy', icon: 'cloudy' },
    45: { label: 'Foggy', theme: 'cloudy', themeNight: 'cloudy', icon: 'fog' },
    48: { label: 'Depositing Rime Fog', theme: 'cloudy', themeNight: 'cloudy', icon: 'fog' },
    51: { label: 'Light Drizzle', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    53: { label: 'Moderate Drizzle', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    55: { label: 'Dense Drizzle', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    56: { label: 'Light Freezing Drizzle', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    57: { label: 'Dense Freezing Drizzle', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    61: { label: 'Slight Rain', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    63: { label: 'Moderate Rain', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    65: { label: 'Heavy Rain', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    66: { label: 'Light Freezing Rain', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    67: { label: 'Heavy Freezing Rain', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    71: { label: 'Slight Snowfall', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    73: { label: 'Moderate Snowfall', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    75: { label: 'Heavy Snowfall', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    77: { label: 'Snow Grains', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    80: { label: 'Slight Rain Showers', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    81: { label: 'Moderate Rain Showers', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    82: { label: 'Violent Rain Showers', theme: 'rainy', themeNight: 'rainy', icon: 'rainy' },
    85: { label: 'Slight Snow Showers', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    86: { label: 'Heavy Snow Showers', theme: 'snowy', themeNight: 'snowy', icon: 'snowy' },
    95: { label: 'Thunderstorm', theme: 'stormy', themeNight: 'stormy', icon: 'stormy' },
    96: { label: 'Thunderstorm with Hail', theme: 'stormy', themeNight: 'stormy', icon: 'stormy' },
    99: { label: 'Thunderstorm with Heavy Hail', theme: 'stormy', themeNight: 'stormy', icon: 'stormy' }
};

// --- Custom SVG Icons Generator ---
function getSVGIcon(iconType, isDay = true) {
    const strokeWidth = 2;
    
    switch (iconType) {
        case 'clear':
            if (isDay) {
                return `
                <svg viewBox="0 0 24 24" fill="none" stroke="#ffd043" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="5" fill="#ffd043" fill-opacity="0.25"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>`;
            } else {
                return `
                <svg viewBox="0 0 24 24" fill="none" stroke="#c9dcf8" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#c9dcf8" fill-opacity="0.15"></path>
                </svg>`;
            }
            
        case 'cloudy':
            return `
            <svg viewBox="0 0 24 24" fill="none" stroke="#f1f3f7" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
                ${isDay ? `
                    <circle cx="12" cy="10" r="3" stroke="#ffd043" fill="#ffd043" fill-opacity="0.2" transform="translate(-3, -2)"></circle>
                ` : `
                    <path d="M16 10c0-1.5-1.5-3-3.5-3s-3.5 1.5-3.5 3a4 4 0 0 0-4 4h14a3 3 0 0 0-3-4z" stroke="#c9dcf8" fill="none" transform="translate(-1, -2)"></path>
                `}
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="#f1f3f7" fill-opacity="0.15"></path>
            </svg>`;
            
        case 'rainy':
            return `
            <svg viewBox="0 0 24 24" fill="none" stroke="#71b1fc" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" stroke="#f1f3f7" fill="#f1f3f7" fill-opacity="0.15"></path>
                <line x1="8" y1="21" x2="7" y2="23" stroke="#71b1fc"></line>
                <line x1="12" y1="21" x2="11" y2="23" stroke="#71b1fc"></line>
                <line x1="16" y1="21" x2="15" y2="23" stroke="#71b1fc"></line>
            </svg>`;
            
        case 'snowy':
            return `
            <svg viewBox="0 0 24 24" fill="none" stroke="#a5f3fc" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" stroke="#f1f3f7" fill="#f1f3f7" fill-opacity="0.15"></path>
                <circle cx="8" cy="22" r="0.75" fill="#a5f3fc" stroke="none"></circle>
                <circle cx="12" cy="22" r="0.75" fill="#a5f3fc" stroke="none"></circle>
                <circle cx="16" cy="22" r="0.75" fill="#a5f3fc" stroke="none"></circle>
            </svg>`;

        case 'stormy':
            return `
            <svg viewBox="0 0 24 24" fill="none" stroke="#f1f3f7" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="#f1f3f7" fill-opacity="0.15"></path>
                <path d="M13 19l-2 3h3.5l-1.5 3" stroke="#ffd043" stroke-width="1.8" stroke-linejoin="miter" fill="#ffd043" fill-opacity="0.3"></path>
            </svg>`;

        case 'fog':
        default:
            return `
            <svg viewBox="0 0 24 24" fill="none" stroke="#bacbdc" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">
                <line x1="4" y1="9" x2="20" y2="9"></line>
                <line x1="6" y1="13" x2="18" y2="13"></line>
                <line x1="3" y1="17" x2="21" y2="17"></line>
                <line x1="7" y1="5" x2="17" y2="5"></line>
            </svg>`;
    }
}

// --- DOM References ---
const searchInput = document.getElementById('search-input');
const suggestionsBox = document.getElementById('suggestions');
const geoBtn = document.getElementById('geo-btn');
const unitToggle = document.getElementById('unit-toggle');
const unitC = document.getElementById('unit-c');
const unitF = document.getElementById('unit-f');

const locationNameEl = document.getElementById('location-name');
const currentDateEl = document.getElementById('current-date');
const currentTempEl = document.getElementById('current-temp');
const weatherIconContainer = document.getElementById('weather-icon-container');
const weatherDescriptionEl = document.getElementById('weather-description');
const tempMaxEl = document.getElementById('temp-max');
const tempMinEl = document.getElementById('temp-min');

const feelsLikeEl = document.getElementById('feels-like');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const uvIndexEl = document.getElementById('uv-index');

const hourlyTrack = document.getElementById('hourly-track');
const dailyList = document.getElementById('daily-list');
const currentWeatherCard = document.getElementById('current-weather-card');

// --- Helper Functions ---

// Convert temperature Celsius -> Fahrenheit
function cToF(celsius) {
    return Math.round((celsius * 9) / 5 + 32);
}

// Format temp display based on current unit
function formatTemp(tempC) {
    const val = currentUnit === 'F' ? cToF(tempC) : Math.round(tempC);
    return val;
}

// Format Date string: "Thursday, June 18"
function formatLocalDate(isoString, timezone = 'auto') {
    const date = new Date(isoString);
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Get day name for 7-day list
function getDayName(isoString, isToday = false) {
    if (isToday) return 'Today';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

// Map WMO Weather Code to details
function getCodeDetails(code) {
    return WMO_CONFIG[code] || { label: 'Unknown', theme: 'clear-day', themeNight: 'clear-night', icon: 'clear' };
}

// Debounce helper for search input suggestions
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// --- Weather Rendering Logic ---

function updateUI() {
    if (!weatherData) return;

    const current = weatherData.current;
    const codeDetails = getCodeDetails(current.weather_code);
    const isDay = current.is_day === 1;

    // 1. Shift Background Themes smoothly
    const themeClass = isDay ? codeDetails.theme : codeDetails.themeNight;
    document.body.className = `weather-${themeClass}`;

    // 2. Set Current Weather Metadata
    locationNameEl.textContent = `${activeLocation.name}, ${activeLocation.country}`;
    currentDateEl.textContent = formatLocalDate(current.time);
    currentTempEl.textContent = formatTemp(current.temperature_2m);
    
    // Inject dynamic large SVG icon
    weatherIconContainer.innerHTML = getSVGIcon(codeDetails.icon, isDay);
    weatherDescriptionEl.textContent = codeDetails.label;

    // Current day's min/max temperatures
    const dailyData = weatherData.daily;
    tempMaxEl.textContent = formatTemp(dailyData.temperature_2m_max[0]);
    tempMinEl.textContent = formatTemp(dailyData.temperature_2m_min[0]);

    // 3. Update Weather Details Grid
    feelsLikeEl.textContent = `${formatTemp(current.apparent_temperature)}°`;
    humidityEl.textContent = `${Math.round(current.relative_humidity_2m)}%`;
    
    // Wind Speed Conversion if F (uses mph for US feel, km/h for metric)
    if (currentUnit === 'F') {
        const windMph = Math.round(current.wind_speed_10m * 0.621371);
        windSpeedEl.textContent = `${windMph} mph`;
    } else {
        windSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    }
    uvIndexEl.textContent = dailyData.uv_index_max[0].toFixed(1);

    // 4. Update Hourly Track (Next 24 hours starting from the closest current hour)
    hourlyTrack.innerHTML = '';
    const hourly = weatherData.hourly;
    const currentHourString = current.time.slice(0, 13) + ':00'; // Get current ISO hour prefix
    
    let startIndex = hourly.time.findIndex(t => t.includes(currentHourString));
    if (startIndex === -1) startIndex = 0; // Fallback

    // Render 24 consecutive hours
    for (let i = startIndex; i < startIndex + 24 && i < hourly.time.length; i++) {
        const hourTime = new Date(hourly.time[i]);
        const formattedHour = hourTime.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
        
        const hourCodeDetails = getCodeDetails(hourly.weather_code[i]);
        // Simple heuristic: consider hours from 6 AM to 7 PM as day for hourly icons
        const hourIsDay = hourTime.getHours() >= 6 && hourTime.getHours() < 19;

        const hourItem = document.createElement('div');
        hourItem.className = 'hourly-item';
        hourItem.innerHTML = `
            <span class="hourly-time">${i === startIndex ? 'Now' : formattedHour}</span>
            <div class="hourly-icon">
                ${getSVGIcon(hourCodeDetails.icon, hourIsDay)}
            </div>
            <span class="hourly-temp">${formatTemp(hourly.temperature_2m[i])}&deg;</span>
        `;
        hourlyTrack.appendChild(hourItem);
    }

    // 5. Update 7-Day Forecast Sidebar
    dailyList.innerHTML = '';
    
    // Calculate global highs/lows of this 7-day period to display temperature progress bar contextually
    const globalMin = Math.min(...dailyData.temperature_2m_min);
    const globalMax = Math.max(...dailyData.temperature_2m_max);
    const globalRange = globalMax - globalMin;

    for (let d = 0; d < 7; d++) {
        const dayDateStr = dailyData.time[d];
        const dayMin = dailyData.temperature_2m_min[d];
        const dayMax = dailyData.temperature_2m_max[d];
        const dayCode = dailyData.weather_code[d];
        const dayDetails = getCodeDetails(dayCode);

        // Find location of current day's temperature range relative to global min-max
        const leftPercent = globalRange > 0 ? ((dayMin - globalMin) / globalRange) * 100 : 0;
        const widthPercent = globalRange > 0 ? ((dayMax - dayMin) / globalRange) * 100 : 100;

        const dailyItem = document.createElement('div');
        dailyItem.className = 'daily-item';
        dailyItem.innerHTML = `
            <span class="daily-day">${getDayName(dayDateStr, d === 0)}</span>
            <div class="daily-icon" title="${dayDetails.label}">
                ${getSVGIcon(dayDetails.icon, true)}
            </div>
            <div class="daily-bar-container">
                <span class="daily-temp-low">${formatTemp(dayMin)}&deg;</span>
                <div class="daily-bar">
                    <div class="daily-bar-fill" style="margin-left: ${leftPercent}%; width: ${widthPercent}%;"></div>
                </div>
                <span class="daily-temp-high">${formatTemp(dayMax)}&deg;</span>
            </div>
            <span class="daily-condition">${dayDetails.label}</span>
        `;
        dailyList.appendChild(dailyItem);
    }
}

// --- Data Fetching Operations ---

async function fetchWeather(lat, lon) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,wind_speed_10m_max&timezone=auto`
        );
        if (!response.ok) throw new Error('Failed to retrieve forecast data');
        
        weatherData = await response.json();
        
        // Remove loading styles and render UI
        currentWeatherCard.classList.remove('loading-skeleton');
        updateUI();
    } catch (error) {
        console.error('Error fetching weather:', error);
        weatherDescriptionEl.textContent = "Error loading weather data.";
    }
}

// --- Search Geocoding suggestions ---

async function getSearchSuggestions(query) {
    if (!query || query.trim().length < 2) {
        suggestionsBox.classList.add('hidden');
        return;
    }

    try {
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
        );
        if (!response.ok) throw new Error('Geocoding search failed');
        
        const data = await response.json();
        renderSuggestions(data.results || []);
    } catch (error) {
        console.error('Error listing suggestions:', error);
    }
}

function renderSuggestions(results) {
    suggestionsBox.innerHTML = '';
    
    if (results.length === 0) {
        suggestionsBox.classList.add('hidden');
        return;
    }

    results.forEach(city => {
        const cityItem = document.createElement('div');
        cityItem.className = 'suggestion-item';
        
        const stateStr = city.admin1 ? `, ${city.admin1}` : '';
        const countryStr = city.country ? `${city.country}` : '';
        
        cityItem.innerHTML = `
            <span class="suggestion-city">${city.name}${stateStr}</span>
            <span class="suggestion-country">${countryStr}</span>
        `;

        // Handle suggestion click
        cityItem.addEventListener('click', () => {
            activeLocation = {
                name: city.name,
                country: city.country || '',
                lat: city.latitude,
                lon: city.longitude
            };

            // Save to local storage
            localStorage.setItem('weather_location', JSON.stringify(activeLocation));
            
            // Set input text and hide suggestions
            searchInput.value = city.name;
            suggestionsBox.classList.add('hidden');
            
            // Reload forecast
            fetchWeather(activeLocation.lat, activeLocation.lon);
        });

        suggestionsBox.appendChild(cityItem);
    });

    suggestionsBox.classList.remove('hidden');
}

// --- Browser GPS Locator ---

function getUserLocation() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser");
        return;
    }

    geoBtn.classList.add('loading');
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            // Reverse-geocode coordinates using open-meteo's geocoding to find city name
            // Open-Meteo doesn't support reverse geocoding directly via the search API, 
            // so we will query a free reverse geocoding endpoint or simply call it "Current Location"
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`);
                let name = "Current Location";
                let country = "";
                
                if (response.ok) {
                    const data = await response.json();
                    name = data.address.city || data.address.town || data.address.village || data.address.suburb || "Current Location";
                    country = data.address.country || "";
                }
                
                activeLocation = { name, country, lat, lon };
                localStorage.setItem('weather_location', JSON.stringify(activeLocation));
                fetchWeather(lat, lon);
            } catch (e) {
                activeLocation = { name: "Current Location", country: "", lat, lon };
                localStorage.setItem('weather_location', JSON.stringify(activeLocation));
                fetchWeather(lat, lon);
            } finally {
                geoBtn.classList.remove('loading');
                searchInput.value = '';
            }
        },
        (error) => {
            console.warn(`Geolocation error (${error.code}): ${error.message}`);
            geoBtn.classList.remove('loading');
            alert("Unable to retrieve your location. Check browser location permissions.");
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
}

// --- Event Listeners ---

// Listen for input with debounced geocoding search
searchInput.addEventListener('input', debounce((e) => {
    getSearchSuggestions(e.target.value);
}, 300));

// Close suggestions dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
        suggestionsBox.classList.add('hidden');
    }
});

// GPS button triggers geocoding
geoBtn.addEventListener('click', getUserLocation);

// Toggle Celsius / Fahrenheit units
unitToggle.addEventListener('click', () => {
    currentUnit = currentUnit === 'C' ? 'F' : 'C';
    localStorage.setItem('weather_unit', currentUnit);
    
    // Toggle active classes on UI
    if (currentUnit === 'C') {
        unitC.classList.add('active');
        unitF.classList.remove('active');
    } else {
        unitF.classList.add('active');
        unitC.classList.remove('active');
    }
    
    // Re-render UI elements immediately without fetching
    updateUI();
});

// --- Initialize App ---

document.addEventListener('DOMContentLoaded', () => {
    // Select correct toggle state visual on load
    if (currentUnit === 'C') {
        unitC.classList.add('active');
        unitF.classList.remove('active');
    } else {
        unitF.classList.add('active');
        unitC.classList.remove('active');
    }

    // Load active weather
    fetchWeather(activeLocation.lat, activeLocation.lon);
});
