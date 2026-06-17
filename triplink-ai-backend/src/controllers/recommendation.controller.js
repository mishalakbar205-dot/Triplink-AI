// recommendation.controller.js
// Handles city search, place recommendations, and place details
// Calls Python AI service for smart scoring + reranking
// Falls back to basic interest matching if Python service is down

const axios = require('axios');
const Place = require('../models/Place');
const Preference = require('../models/Preference');
const { discoverCityPlaces } = require('../services/discovery.service');
const { searchCity } = require('../services/photon.service');
const { getProjectCategory, CATEGORY_MAP } = require('../utils/category.util');
const { sendSuccess, sendError } = require('../utils/response.util');
const { normalizeCityName } = require('../utils/city.util');

// Python AI service URL (from .env)
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';


// ─────────────────────────────────────────────
// GET /api/v1/recommendations/search?q=Lah
// City autocomplete search
// Returns matching Pakistani cities using Nominatim
// ─────────────────────────────────────────────
const searchCities = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || q.trim().length < 2) {
            return sendError(res, 400, 'Search query must be at least 2 characters.');
        }

        const result = await searchCity(q);

        if (!result || result.length === 0) {
            return sendError(res, 404, 'No cities found.');
        }

        return sendSuccess(res, 200, 'Cities fetched successfully.', {
            query: q,
            count: result.length,
            cities: result
        });

    } catch (error) {
        console.error('❌ Search cities error:', error.message);
        return sendError(res, 500, 'Server error while searching cities.');
    }
};


// ─────────────────────────────────────────────
// GET /api/v1/recommendations?city=Lahore&emotion=joy&weather=sunny&timeOfDay=afternoon
// Get recommended places for a city
// Step 1: Check MongoDB for places in this city
// Step 2: If not enough → fetch from Google Places
// Step 3: Call Python AI for smart scoring
// Step 4: Fallback to basic scoring if AI is down
// ─────────────────────────────────────────────
const getRecommendations = async (req, res) => {
    try {
        const { city: cityRaw, emotion, weather, timeOfDay, category } = req.query;

        if (!cityRaw) {
            return sendError(res, 400, 'City is required. Use ?city=CityName');
        }

        const city = normalizeCityName(cityRaw);

        const query = {
            city: { $regex: new RegExp(city, 'i') },
            isActive: true
        };
        if (category) {
            query.category = category;
        }

        // Step 1: Check MongoDB for existing places in this city
        const cityWideCount = await Place.countDocuments({
            city: { $regex: new RegExp(city, 'i') },
            isActive: true
        });

        // Step 2: If less than 15 total places in MongoDB, trigger Deep Discovery
        if (cityWideCount < 15) {
            console.log(`📡 Insufficient local data for ${city} (${cityWideCount}/15). Triggering Google Deep Discovery...`);
            await discoverCityPlaces(city);
        }

        // Final Filtered Fetch: Ensure we respect the user's category selection
        let places = await Place.find(query);

        // Get user preferences for scoring (guest-safe)
        const userId = req.user ? req.user._id : null;
        let userInterests = [];
        let travelStyle = 'solo';
        
        if (userId) {
            const userPreferences = await Preference.findOne({ userId });
            if (userPreferences) {
                userInterests = userPreferences.interests || [];
                travelStyle = userPreferences.travelType || 'solo';
            }
        }

        // Step 3: Try Python AI Service for smart scoring
        let scoredPlaces = null;

        try {
            const aiResponse = await axios.post(
                `${AI_SERVICE_URL}/recommend`,
                {
                    places: places.map(p => ({
                        id: p._id.toString(),
                        name: p.name,
                        category: p.category,
                        tags: p.tags || [],
                        description: p.description,
                        rating: p.rating
                    })),
                    userInterests: userInterests.length > 0 ? userInterests : ['general'],
                    travelStyle: travelStyle || 'solo',
                    userId: req.user ? req.user._id.toString() : 'anonymous',
                    emotion: emotion || 'neutral',
                    weather: weather || 'sunny',
                    timeOfDay: timeOfDay || 'afternoon'
                },
                { timeout: 15000 }   // 15 second timeout (models can be slow)
            );

            const aiData = aiResponse.data;

            if (aiData.success && aiData.recommendations) {
                console.log(`✅ AI Recommendations: ${aiData.totalResults} categories scored`);

                // Build a map of category → AI score
                const categoryScoreMap = {};
                for (const rec of aiData.recommendations) {
                    categoryScoreMap[rec.category] = {
                        score: rec.score,
                        rank: rec.rank,
                        matchReason: rec.matchReason
                    };
                }

                // Score each MongoDB place using AI category scores
                scoredPlaces = places.map(place => {
                    // FIND THE BEST MATCH FROM SPECIFIC AI CATEGORIES
                    // e.g. if place is 'religious', look for 'mosque', 'temple', etc.
                    const relevantAiScores = Object.keys(categoryScoreMap)
                        .filter(aiCat => CATEGORY_MAP[aiCat] === place.category)
                        .map(aiCat => categoryScoreMap[aiCat]);
                    
                    const bestAiMatch = relevantAiScores.sort((a, b) => b.score - a.score)[0];
                    
                    let score = place.rating / 5;  // base from rating

                    if (bestAiMatch) {
                        // Blend: 70% AI score + 30% rating-based score
                        score = (0.7 * bestAiMatch.score) + (0.3 * score);
                    }

                    // Boost for tag matches with specific AI sub-categories
                    for (const tag of place.tags || []) {
                        if (categoryScoreMap[tag]) {
                            score += 0.1 * categoryScoreMap[tag].score;
                        }
                    }

                    return {
                        id: place._id,
                        name: place.name,
                        city: place.city,
                        category: place.category,
                        description: place.description,
                        rating: place.rating,
                        totalReviews: place.totalReviews,
                        images: place.images,
                        location: place.location,
                        score: Math.min(score, 1).toFixed(4),
                        rawScore: score, // raw numeric for accurate sorting
                        matchReason: bestAiMatch
                            ? bestAiMatch.matchReason
                            : 'Recommended based on your profile and city popular spots',
                        method: 'ai'
                    };
                });
            }

        } catch (aiError) {
            console.log(`⚠️ AI service unavailable for recommendations, using fallback. Error: ${aiError.message}`);
        }

        // Step 4: Fallback — Multi-Factor Weighted Scoring (Matches Report Standard)
        if (!scoredPlaces) {
            scoredPlaces = places.map(place => {
                let score = place.rating || 4.2; // Base weight from rating
                const category = place.category.toLowerCase();
                const name = place.name.toLowerCase();

                // 1. INTEREST MATCHING (High Priority: +10 points)
                if (userInterests && userInterests.includes(category)) score += 10;

                // 2. EMOTION ALIGNMENT (+5 points)
                if (emotion === 'happy' || emotion === 'excited') {
                    if (['adventure', 'entertainment', 'shopping', 'food'].includes(category)) score += 5;
                } else if (emotion === 'sad' || emotion === 'anxious') {
                    if (['nature', 'religious', 'cultural'].includes(category)) score += 5;
                } else if (emotion === 'tired') {
                    if (['nature', 'food', 'other'].includes(category)) score += 5;
                }

                // 3. TRAVEL PERSONA / TRAVEL STYLE (+3 points)
                if (travelStyle === 'group' || travelStyle === 'family') {
                    if (['entertainment', 'cultural', 'adventure'].includes(category)) score += 3;
                } else if (travelStyle === 'solo') {
                    if (['nature', 'other', 'religious'].includes(category)) score += 3;
                }

                // 4. KEYWORD ANALYSIS (+2 points)
                if (userInterests && userInterests.includes('nature') && (name.includes('lake') || name.includes('mountain') || name.includes('park') || name.includes('valley'))) score += 2;
                if (userInterests && userInterests.includes('food') && (name.includes('restaurant') || name.includes('cafe') || name.includes('treat'))) score += 2;
                if (userInterests && userInterests.includes('adventure') && (name.includes('fort') || name.includes('trek') || name.includes('hiking') || name.includes('climb') || name.includes('adventure'))) score += 2;
                if (userInterests && userInterests.includes('culture') && (name.includes('museum') || name.includes('heritage') || name.includes('art'))) score += 2;

                // Normalize score to 0.0 - 1.0 range for the UI
                const normalizedScore = Math.min(score / 20, 1).toFixed(4);

                return {
                    id: place._id,
                    name: place.name,
                    city: place.city,
                    category: place.category,
                    description: place.description,
                    rating: place.rating,
                    totalReviews: place.totalReviews,
                    images: place.images,
                    location: place.location,
                    score: normalizedScore,
                    rawScore: score / 20, // raw numeric for accurate sorting
                    matchReason: (userInterests && userInterests.includes(category))
                        ? `Top-rated ${category} spot matching your interests` 
                        : 'Recommended popular landmark based on city rankings',
                    method: 'fallback'
                };
            });
        }

        // Sort by score descending using precise raw float to avoid string ties
        scoredPlaces.sort((a, b) => b.rawScore - a.rawScore);

        // FINAL LIMIT: Only return the Top 50 highest quality results
        const finalRecommendations = scoredPlaces.slice(0, 50);

        return sendSuccess(res, 200, 'Recommendations fetched successfully.', {
            city: city,
            totalResults: finalRecommendations.length,
            recommendations: finalRecommendations
        });

    } catch (error) {
        console.error('❌ Get recommendations error:', error.message);
        return sendError(res, 500, 'Server error while fetching recommendations.');
    }
};


// ─────────────────────────────────────────────
// GET /api/v1/recommendations/place/:id
// Get single place details by MongoDB ID
// (No AI needed — same as before)
// ─────────────────────────────────────────────
const getPlaceDetails = async (req, res) => {
    try {
        const { id } = req.params;

        const place = await Place.findById(id);

        if (!place) {
            return sendError(res, 404, 'Place not found.');
        }

        return sendSuccess(res, 200, 'Place details fetched successfully.', {
            place: {
                id: place._id,
                name: place.name,
                city: place.city,
                province: place.province,
                category: place.category,
                tags: place.tags,
                description: place.description,
                rating: place.rating,
                totalReviews: place.totalReviews,
                images: place.images,
                location: place.location,
                bestTime: place.bestTime,
                source: place.source,
                google_place_id: place.google_place_id
            }
        });

    } catch (error) {
        console.error('❌ Get place details error:', error.message);
        return sendError(res, 500, 'Server error while fetching place details.');
    }
};

const getGooglePhoto = async (req, res) => {
    try {
        let { name } = req.query;
        if (!name) return sendError(res, 400, 'Photo reference is required.');

        // 1. CLEANUP
        if (name.includes('?name=')) name = name.split('?name=')[1];
        const rawRef = decodeURIComponent(name);
        const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;

        if (!apiKey || apiKey.includes('your_')) {
            return sendError(res, 500, 'Google API Key not configured.');
        }

        // 2. SMART DETECTION & REDIRECT
        if (rawRef.startsWith('places/')) {
            // This is a NEW API reference. 
            // We intelligently extract the classic-compatible ID from it as a primary fallback
            const classicCompatibleId = rawRef.split('/photos/')[1] || rawRef;
            const classicUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photoreference=${classicCompatibleId}&key=${apiKey}`;
            
            res.setHeader('Cache-Control', 'public, max-age=86400');
            return res.redirect(302, classicUrl);
        } else {
            // This is a CLASSIC API reference (Standard)
            const classicUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photoreference=${rawRef}&key=${apiKey}`;
            
            res.setHeader('Cache-Control', 'public, max-age=86400');
            return res.redirect(302, classicUrl);
        }

    } catch (error) {
        console.error('❌ Google Photo Proxy Error:', error.message);
        return sendError(res, 404, 'Photo not found.');
    }
};

module.exports = { searchCities, getRecommendations, getPlaceDetails, getGooglePhoto };
