const axios = require("axios");
require("dotenv").config();

const API_KEY = process.env.API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

function buildUrl(city, unit) {
    return `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${unit}`;
}

function createError(type, message) {
    const error = new Error(message);
    error.type = type;
    return error;
}

async function getWeather(city, unit) {
    if (!API_KEY) {
        throw createError("NO_KEY", "API key not found. Please check your .env file.");
    }

    try {
        const response = await axios.get(buildUrl(city, unit));
        return response.data;

    } catch (error) {
        if (error.response && error.response.status === 404) {
            throw createError("CITY_NOT_FOUND", "City not found. Please check spelling.");
        }

        if (error.response && error.response.status === 401) {
            throw createError("INVALID_KEY", "Invalid API key. Generate a new key or wait for activation.");
        }

        throw createError("NETWORK_ERROR", "Network error. Please check your internet connection.");
    }
}

module.exports = { getWeather };