const Place = require('../models/Place');
const { searchCity } = require('./photon.service');
const { searchNearbyGoogle, getProxiedPhotoUrl } = require('./google.service');
const { samplePlaces } = require('../data/samplePlaces');
const { getProjectCategory } = require('../utils/category.util');
const { normalizeCityName } = require('../utils/city.util');

/**
 * Discovers and saves new places for a city using Google Places API (New).
 * Replaces old Overpass/Unsplash logic for professional results.
 * @param {string} city - The city name to discover.
 * @returns {Promise<number>} - The number of places now available in DB.
 */
const discoverCityPlaces = async (cityRaw) => {
    try {
        const city = normalizeCityName(cityRaw);
        console.log(`🔎 Starting Google-Powered Discovery for ${city}...`);

        // 1. Get coordinates for the city
        const cityMatch = await searchCity(city);
        if (!cityMatch || cityMatch.length === 0) {
            console.log(`⚠️ Could not find coordinates for ${city}.`);
            return 0;
        }

        const { lat, lon } = cityMatch[0];

        // 2. TRIPLE DISCOVERY: Perform 3 parallel searches for maximum variety
        console.log(`📡 Fetching specialized landmarks from Google (Triple Discovery Mode)...`);
        const searchRadius = 25000; // 25km Max Radius (Prevents cross-valley contamination)

        const [sights, nature, culture] = await Promise.all([
            searchNearbyGoogle(lat, lon, searchRadius, ['tourist_attraction', 'historical_landmark', 'museum']),
            searchNearbyGoogle(lat, lon, searchRadius, ['park', 'national_park', 'hiking_area']),
            searchNearbyGoogle(lat, lon, searchRadius, ['restaurant', 'cafe', 'market', 'cultural_center'])
        ]);

        // Combine and deduplicate by Google Place ID
        const allResults = [...sights, ...nature, ...culture];
        const uniqueGoogleResults = Array.from(new Map(allResults.map(p => [p.google_place_id, p])).values());

        if (uniqueGoogleResults.length > 0) {
            console.log(`✨ Triple Discovery Found ${uniqueGoogleResults.length} unique landmarks.`);

            // 3. Map Google results to our DB schema
            const dbPlaces = uniqueGoogleResults.map(p => {
                const projectCategory = getProjectCategory(p.primaryType);
                
                // Heuristic for Best Time to Visit
                let bestTimeHint = ["Daytime (9 AM - 5 PM)"];
                if (projectCategory === 'nature') bestTimeHint = ["Golden Hour (4 PM - 6 PM)", "Early Morning"];
                else if (projectCategory === 'food') bestTimeHint = ["Lunch Hours", "Dinner Time"];
                else if (projectCategory === 'historical' || projectCategory === 'cultural') bestTimeHint = ["Morning (Avoid Crowds)"];
                else if (projectCategory === 'adventure') bestTimeHint = ["Daylight Hours"];

                return {
                    name: p.name,
                    city: city, 
                    category: projectCategory,
                    location: { 
                        type: 'Point', 
                        coordinates: [p.lng, p.lat] 
                    },
                    source: 'google',
                    google_place_id: p.google_place_id,
                    isActive: true,
                    rating: p.rating, 
                    totalReviews: p.totalReviews,
                    description: p.editorialSummary || `A top-rated landmark in ${city} discovered via TripLink AI Deep Discovery.`,
                    images: p.photoReference ? [getProxiedPhotoUrl(p.photoReference)] : [],
                    tags: [...p.types, projectCategory],
                    openingHours: p.openingHours,
                    bestTime: bestTimeHint
                };
            });

            // 4. Save to DB (Upsert)
            for (const p of dbPlaces) {
                await Place.findOneAndUpdate(
                    { $or: [{ google_place_id: p.google_place_id }, { name: p.name, city: p.city }] },
                    p,
                    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
                ).catch(() => {});
            }
        }

        // 5. Final Sync & Fallback to Internal Library
        let finalCount = await Place.countDocuments({ city: { $regex: new RegExp(city, 'i') }, isActive: true });

        console.log(`📈 Discovery complete. Found ${finalCount} items for ${city}.`);

        // If Google found nothing or data is sparse, use our high-quality manual library
        if (finalCount < 15) {
            console.log(`🚨 Sparse data for ${city}. Syncing with internal professional library...`);
            const internalMatches = samplePlaces.filter(p =>
                p.city.toLowerCase().includes(city.toLowerCase()) ||
                city.toLowerCase().includes(p.city.toLowerCase())
            );

            if (internalMatches.length > 0) {
                for (const p of internalMatches) {
                    await Place.findOneAndUpdate({ name: p.name, city: p.city }, p, { upsert: true }).catch(() => { });
                }
            }
        }

        return await Place.countDocuments({ city: { $regex: new RegExp(city, 'i') }, isActive: true });

    } catch (error) {
        console.error('❌ Discovery Service Error:', error.message);
        return 0;
    }
};

module.exports = { discoverCityPlaces };
