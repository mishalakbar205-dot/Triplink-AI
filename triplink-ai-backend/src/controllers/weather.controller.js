// weather.controller.js
// Handles weather data and trending places for the home screen
// Both routes require authentication (JWT token)

const { getWeather: fetchWeather } = require('../services/weather.service');
const Place = require('../models/Place');
const { discoverCityPlaces } = require('../services/discovery.service');
const { sendSuccess, sendError } = require('../utils/response.util');
const { normalizeCityName } = require('../utils/city.util');

// ─────────────────────────────────────────────
// GET /api/v1/weather?city=Lahore
// Returns current weather for a city
// Used on home screen to show weather info
// ─────────────────────────────────────────────
const getWeather = async (req, res) => {
    try {
        const { city } = req.query;
        // City comes from query parameter: /weather?city=Lahore

        if (!city) {
            return sendError(res, 400, 'City is required. Use ?city=CityName');
        }

        // Call weather service
        const weatherResult = await fetchWeather(city);

        if (!weatherResult) {
            return sendError(res, 404, 'Could not fetch weather data.');
        }

        return sendSuccess(res, 200, 'Weather fetched successfully.', {
            weather: weatherResult
        });

    } catch (error) {
        console.error('❌ Get weather error:', error.message);
        return sendError(res, 500, 'Server error while fetching weather.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/weather/trending?city=Lahore
// Returns top rated places in a city
// Used on home screen below the weather card
// ─────────────────────────────────────────────
const getTrending = async (req, res) => {
    try {
        const { city } = req.query;
        // City comes from query parameter: /weather/trending?city=Lahore

        if (!city) {
            return sendError(res, 400, 'City is required. Use ?city=CityName');
        }

        // Normalize city name using centralized utility
        const normalizedCity = normalizeCityName(city);

        // Only return needed fields
        let trendingPlaces = await Place.find({
            city: { $regex: new RegExp(normalizedCity, 'i') },
            isActive: true
        })
        .sort({ rating: -1, totalReviews: -1 })
        .limit(10)
        .select('name city category rating totalReviews images location description');

        // DEEP DISCOVERY TRIGGER: If data is sparse (<10), trigger Google Deep Discovery
        // This ensures the Home screen is always populated with high-quality landmarks
        if (trendingPlaces.length < 10) {
            console.log(`📡 Home Screen: Sparse data for ${normalizedCity} (${trendingPlaces.length}/10). Triggering Google Deep Discovery...`);
            await discoverCityPlaces(city); // Use raw city for discovery
            
            // Re-fetch after discovery
            trendingPlaces = await Place.find({
                city: { $regex: new RegExp(normalizedCity, 'i') },
                isActive: true
            })
            .sort({ rating: -1, totalReviews: -1 })
            .limit(10)
            .select('name city category rating totalReviews images location description');
        }

        return sendSuccess(res, 200, 'Trending places fetched successfully.', {
            city: city,
            count: trendingPlaces.length,
            places: trendingPlaces
        });

    } catch (error) {
        console.error('❌ Get trending error:', error.message);
        return sendError(res, 500, 'Server error while fetching trending places.');
    }
};

module.exports = { getWeather, getTrending };
