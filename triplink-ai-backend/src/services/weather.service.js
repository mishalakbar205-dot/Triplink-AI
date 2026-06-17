const axios = require('axios');
const { normalizeCityName } = require('../utils/city.util');

/**
 * Get current weather data for a city
 * @param {string} city - City name (e.g. "Lahore", "Islamabad")
 * @returns {Promise<object|null>} - Weather data { temperature, condition, description, icon, humidity, city }
 */
const getWeather = async (city) => {
    try {
        const apiKey = process.env.OPENWEATHER_API_KEY;
        const baseUrl = process.env.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5/weather';

        if (!apiKey || apiKey === 'your_openweather_api_key_here') {
            console.error('❌ OpenWeather API Error: API key is missing.');
            return null;
        }

        // Normalize city name using centralized utility
        const normalizedCity = normalizeCityName(city);

        // Call OpenWeather API -> units=metric gives temperature in Celsius
        const response = await axios.get(baseUrl, {
            params: {
                q: normalizedCity,
                appid: apiKey,
                units: 'metric'
            }
        });

        const result = response.data;

        // Extract only what we need from the API response to match the prompt's requested keys
        return {
            temperature: Math.round(result.main.temp),
            condition: result.weather[0].main,
            description: result.weather[0].description,
            humidity: result.main.humidity,
            city: result.name,
            icon: result.weather[0].icon
        };

    } catch (error) {
        console.error('❌ Weather API error:', error.message);
        return null; // Graceful failure, return null on error
    }
};

module.exports = { getWeather };
