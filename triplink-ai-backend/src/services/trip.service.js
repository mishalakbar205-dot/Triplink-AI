const Place = require('../models/Place');
const Preference = require('../models/Preference');
const { searchCity } = require('./photon.service');
const { discoverCityPlaces } = require('./discovery.service');
const axios = require('axios');
const { normalizeCityName } = require('../utils/city.util');
const { CATEGORY_MAP } = require('../utils/category.util');

/**
 * Automatically generates a personalized itinerary for a trip.
 * @param {string} city - The destination city.
 * @param {Date} startDate - Trip start date.
 * @param {Date} endDate - Trip end date.
 * @param {string} emotion - User's current emotion.
 * @param {string} userId - ID of the logged-in user.
 * @returns {Promise<Array>} - Array of itinerary items.
 */
const generateAutoItinerary = async (cityRaw, startDate, endDate, emotion = 'neutral', userId = null) => {
    try {
        const city = normalizeCityName(cityRaw);
        console.log(`🧠 AI: Planning trip for ${city} (Emotion: ${emotion})...`);

        // 1. Resolve coordinates for the destination (Crucial for correct matching)
        const cityMatch = await searchCity(cityRaw);
        const lat = cityMatch && cityMatch.length > 0 ? cityMatch[0].lat : null;
        const lon = cityMatch && cityMatch.length > 0 ? cityMatch[0].lon : null;

        // 2. Calculate duration
        const start = new Date(startDate);
        const end = new Date(endDate);
        const totalDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;

        // 3. PARALLEL: Fetch Places (via Geo) + User Preferences
        let [places, userPrefs] = await Promise.all([
            lat && lon ?
                Place.find({
                    location: { $near: { $geometry: { type: 'Point', coordinates: [lon, lat] }, $maxDistance: 30000 } },
                    isActive: true
                }) :
                Place.find({ city: { $regex: new RegExp(city, 'i') }, isActive: true }),
            userId ? Preference.findOne({ userId }) : Promise.resolve(null)
        ]);

        // 4. SMART DISCOVERY: If local data is sparse (<15), trigger Deep Discovery
        // We need 15 places for a 5-day trip (3 slots/day). 
        if (places.length < 15) {
            console.log(`🔎 Sparse data for ${city}. Starting Deep Triple Discovery...`);
            await discoverCityPlaces(city);
            // Refresh places after discovery
            places = lat && lon ?
                await Place.find({
                    location: { $near: { $geometry: { type: 'Point', coordinates: [lon, lat] }, $maxDistance: 30000 } },
                    isActive: true
                }) :
                await Place.find({ city: { $regex: new RegExp(city, 'i') }, isActive: true });
        }

        if (!places || places.length === 0) {
            console.log(`⚠️ Discovery failed or city is unknown. Itinerary will be empty.`);
            return [];
        }

        // 4. AI SCORING (Integration with Python Service on Port 8000)
        let rankedPlaces = [];
        try {
            const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
            console.log(`🤖 AI: Calling Python scoring engine...`);

            const response = await axios.post(`${AI_SERVICE_URL}/recommend`, {
                emotion: emotion || 'neutral',
                userInterests: userPrefs?.interests?.length > 0 ? userPrefs.interests : ['general'],
                weather: 'sunny', // Could be dynamic
                timeOfDay: 'afternoon',
                travelStyle: userPrefs?.travelType || 'solo'
            }, { timeout: 2000 }); // Fast 2-second timeout

            // Sort by AI-calculated scores
            const aiData = response.data;
            const categoryScoreMap = {};
            if (aiData.recommendations) {
                for (const rec of aiData.recommendations) {
                    categoryScoreMap[rec.category] = rec.score;
                }
            }

            rankedPlaces = places.map(p => {
                const placeCategory = (p.category || 'other').toLowerCase();
                let aiBoost = 0;

                // Check if any AI sub-category maps to this place's broad category
                for (const [aiCat, catScore] of Object.entries(categoryScoreMap)) {
                    const broadCat = CATEGORY_MAP[aiCat];
                    if (broadCat === placeCategory) {
                        aiBoost = Math.max(aiBoost, catScore * 10);
                    }
                }
                
                const aiScore = (p.rating || 4.2) + aiBoost;
                return { ...p.toObject(), tempScore: aiScore };
            }).sort((a, b) => b.tempScore - a.tempScore);
            console.log(`✅ AI: Personalized rankings completed.`);

        } catch (aiErr) {
            // LOCAL FALLBACK: Multi-Factor Weighted Scoring (+10 Interest, +5 Emotion)
            const userInterests = userPrefs?.interests || [];
            const travelType = userPrefs?.travelType || 'solo';

            rankedPlaces = places.map(p => {
                let score = p.rating || 4.2;
                const category = p.category?.toLowerCase();

                // 1. INTEREST MATCHING (High Priority: +10)
                if (userInterests.includes(category)) score += 10;

                // 2. EMOTION ALIGNMENT (+5)
                // - Sad/Anxious -> Peaceful Nature/Culture
                // - Happy/Excited -> Adventure/Entertainment
                if (emotion === 'happy' || emotion === 'excited') {
                    if (['adventure', 'entertainment', 'shopping', 'food'].includes(category)) score += 5;
                } else if (emotion === 'sad' || emotion === 'anxious') {
                    if (['nature', 'religious', 'cultural'].includes(category)) score += 5;
                } else if (emotion === 'tired') {
                    if (['nature', 'food', 'other'].includes(category)) score += 5;
                }

                // 3. PREFERENCE / TRAVEL TYPE ALIGNMENT (+3)
                // Group trips favor social/large landmarks, Solos favor viewpoints/quiet spots
                if (travelType === 'group' || travelType === 'family') {
                    if (['entertainment', 'cultural', 'adventure'].includes(category)) score += 3;
                } else if (travelType === 'solo') {
                    if (['nature', 'other', 'religious'].includes(category)) score += 3;
                }

                // 4. Keyword Analysis (+2) - Specific bonuses for all interests
                const name = p.name.toLowerCase();
                if (userInterests.includes('nature') && (name.includes('lake') || name.includes('mountain') || name.includes('park') || name.includes('valley'))) score += 2;
                if (userInterests.includes('food') && (name.includes('restaurant') || name.includes('cafe') || name.includes('treat'))) score += 2;
                if (userInterests.includes('adventure') && (name.includes('fort') || name.includes('trek') || name.includes('hiking') || name.includes('climb') || name.includes('adventure'))) score += 2;
                if (userInterests.includes('culture') && (name.includes('museum') || name.includes('heritage') || name.includes('art') || name.includes('cultural'))) score += 2;
                if (userInterests.includes('shopping') && (name.includes('market') || name.includes('mall') || name.includes('bazaar') || name.includes('shop'))) score += 2;
                if (userInterests.includes('photography') && (name.includes('view') || name.includes('scenic') || name.includes('panoramic') || name.includes('eagle'))) score += 2;

                return { ...p.toObject(), tempScore: score };
            }).sort((a, b) => b.tempScore - a.tempScore);
        }

        // 5. BUILD ITINERARY: Dynamic Category Decay Anti-Fatigue Logic
        const timeSlots = ['morning', 'afternoon', 'evening'];
        const itinerary = [];
        const usedPlaces = new Set();

        for (let day = 1; day <= totalDays; day++) {
            const categoriesUsedToday = new Map(); // Track categories to penalize repeats

            for (const slot of timeSlots) {
                let selectedPlace = null;
                let bestDynamicScore = -Infinity;

                // Evaluate ALL unused places for the highest dynamic score
                for (const candidate of rankedPlaces) {
                    if (usedPlaces.has(candidate._id.toString())) continue;

                    let dynamicScore = candidate.tempScore || candidate.rating || 4.2;
                    const cat = candidate.category?.toLowerCase() || 'other';

                    // Apply Category Decay Penalty (-15 points) if category was already visited today
                    const catCount = categoriesUsedToday.get(cat) || 0;
                    if (catCount > 0) {
                        dynamicScore -= (catCount * 15);
                    }

                    if (dynamicScore > bestDynamicScore) {
                        bestDynamicScore = dynamicScore;
                        selectedPlace = candidate;
                    }
                }

                // Fallback if strict uniqueness runs out but we still need to fill the slot
                if (!selectedPlace && rankedPlaces.length > 0) {
                    selectedPlace = rankedPlaces.find(p => !usedPlaces.has(p._id.toString())) || rankedPlaces[0];
                }

                if (selectedPlace) {
                    itinerary.push({
                        day,
                        timeSlot: slot,
                        placeId: selectedPlace._id
                    });
                    usedPlaces.add(selectedPlace._id.toString());

                    const cat = selectedPlace.category?.toLowerCase() || 'other';
                    categoriesUsedToday.set(cat, (categoriesUsedToday.get(cat) || 0) + 1);
                } else if (rankedPlaces.length > 0) {
                    // Absolute last resort
                    itinerary.push({
                        day,
                        timeSlot: slot,
                        placeId: rankedPlaces[0]._id,
                        activityNote: `Exploration of ${city} local traditions and hidden viewpoints.`
                    });
                }
            }
        }

        return itinerary;

    } catch (error) {
        console.error('❌ Smart Itinerary Error:', error.message);
        return [];
    }
};

module.exports = { generateAutoItinerary };
