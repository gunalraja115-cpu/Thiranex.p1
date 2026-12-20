
// =======================================
// WEATHER NOW - WEATHER DASHBOARD
// =======================================

const searchForm = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const searchButton = document.querySelector("#search-button");

const loadingMessage = document.querySelector("#loading");
const errorMessage = document.querySelector("#error-message");
const welcomeMessage = document.querySelector("#welcome-message");

const weatherSection = document.querySelector("#weather");

const cityName = document.querySelector("#city-name");
const countryName = document.querySelector("#country-name");
const weatherTime = document.querySelector("#weather-time");
const weatherIcon = document.querySelector("#weather-icon");

const temperature = document.querySelector("#temperature");
const weatherDescription = document.querySelector("#weather-description");

const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#wind-speed");
const windUnit = document.querySelector("#wind-unit");
const feelsLike = document.querySelector("#feels-like");

// =======================================
// WEATHER CONDITION MAPPING
// =======================================

function getWeatherCondition(code, isDay) {

    const conditions = {
        0: {
            text: "Clear Sky",
            icon: isDay ? "☀️" : "🌙"
        },
        1: {
            text: "Mainly Clear",
            icon: isDay ? "🌤️" : "🌙"
        },
        2: {
            text: "Partly Cloudy",
            icon: "⛅"
        },
        3: {
            text: "Overcast",
            icon: "☁️"
        },
        45: {
            text: "Fog",
            icon: "🌫️"
        },
        48: {
            text: "Depositing Rime Fog",
            icon: "🌫️"
        },
        51: {
            text: "Light Drizzle",
            icon: "🌦️"
        },
        53: {
            text: "Moderate Drizzle",
            icon: "🌦️"
        },
        55: {
            text: "Dense Drizzle",
            icon: "🌧️"
        },
        61: {
            text: "Slight Rain",
            icon: "🌧️"
        },
        63: {
            text: "Moderate Rain",
            icon: "🌧️"
        },
        65: {
            text: "Heavy Rain",
            icon: "🌧️"
        },
        71: {
            text: "Slight Snow",
            icon: "🌨️"
        },
        73: {
            text: "Moderate Snow",
            icon: "🌨️"
        },
        75: {
            text: "Heavy Snow",
            icon: "❄️"
        },
        80: {
            text: "Rain Showers",
            icon: "🌦️"
        },
        81: {
            text: "Moderate Rain Showers",
            icon: "🌧️"
        },
        82: {
            text: "Violent Rain Showers",
            icon: "⛈️"
        },
        95: {
            text: "Thunderstorm",
            icon: "⛈️"
        },
        96: {
            text: "Thunderstorm with Hail",
            icon: "⛈️"
        },
        99: {
            text: "Heavy Thunderstorm with Hail",
            icon: "⛈️"
        }
    };

    return conditions[code] || {
        text: "Weather conditions unavailable",
        icon: "🌡️"
    };
}

// =======================================
// FETCH JSON DATA
// =======================================

async function fetchJSON(url) {

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(
            `Request failed. Status: ${response.status}`
        );
    }

    const data = await response.json();

    if (data.error) {
        throw new Error(
            data.reason || "Weather API returned an error."
        );
    }

    return data;
}

// =======================================
// SEARCH CITY LOCATION
// =======================================

async function getCityLocation(city) {

    const url = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.search = new URLSearchParams({
        name: city,
        count: "5",
        language: "en",
        format: "json"
    });

    const data = await fetchJSON(url);

    if (!data.results || data.results.length === 0) {
        throw new Error(
            "City not found. Please check the spelling and try again."
        );
    }

    return data.results[0];
}

// =======================================
// FETCH CURRENT WEATHER
// =======================================

async function getCurrentWeather(latitude, longitude) {

    const url = new URL(
        "https://api.open-meteo.com/v1/forecast"
    );

    url.search = new URLSearchParams({
        latitude: latitude,
        longitude: longitude,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "wind_speed_10m",
            "weather_code",
            "is_day"
        ].join(","),
        timezone: "auto",
        wind_speed_unit: "kmh"
    });

    return await fetchJSON(url);
}

// =======================================
// DISPLAY WEATHER INFORMATION
// =======================================

function displayWeather(location, data) {

    const current = data.current;

    if (!current) {
        throw new Error(
            "Current weather information is unavailable."
        );
    }

    cityName.textContent = location.name;

    countryName.textContent = [
        location.admin1,
        location.country
    ].filter(Boolean).join(", ");

    temperature.textContent =
        Math.round(current.temperature_2m);

    humidity.textContent =
        current.relative_humidity_2m;

    windSpeed.textContent =
        Number(current.wind_speed_10m).toFixed(1);

    feelsLike.textContent =
        Math.round(current.apparent_temperature);

    windUnit.textContent =
        data.current_units?.wind_speed_10m || "km/h";

    const condition = getWeatherCondition(
        current.weather_code,
        current.is_day
    );

    weatherDescription.textContent = condition.text;
    weatherIcon.textContent = condition.icon;

    // Display time using the city's timezone

    weatherTime.textContent = new Intl.DateTimeFormat(
        "en-IN",
        {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: data.timezone || "UTC"
        }
    ).format(new Date(current.time));

    weatherSection.hidden = false;
    welcomeMessage.hidden = true;
}

// =======================================
// SHOW ERROR MESSAGE
// =======================================

function showError(message) {

    errorMessage.textContent = message;
    errorMessage.hidden = false;

    weatherSection.hidden = true;
}

// =======================================
// LOADING STATE
// =======================================

function setLoading(isLoading) {

    loadingMessage.hidden = !isLoading;

    searchButton.disabled = isLoading;

    searchButton.textContent = isLoading
        ? "Searching..."
        : "Search";
}

// =======================================
// SEARCH WEATHER
// =======================================

searchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        cityInput.focus();
        return;
    }

    errorMessage.hidden = true;
    weatherSection.hidden = true;
    welcomeMessage.hidden = true;

    setLoading(true);

    try {

        // Step 1: Find city coordinates

        const location = await getCityLocation(city);

        // Step 2: Fetch weather using coordinates

        const weatherData = await getCurrentWeather(
            location.latitude,
            location.longitude
        );

        // Step 3: Display the weather

        displayWeather(location, weatherData);

    } catch (error) {

        console.error("Weather Error:", error);

        showError(error.message || "Something went wrong. Please try again.");

    } finally {

        setLoading(false);

    }

});

// =======================================
// INITIAL MESSAGE
// =======================================

welcomeMessage.hidden = false;
weatherSection.hidden = true;
errorMessage.hidden = true;
setLoading(false);
