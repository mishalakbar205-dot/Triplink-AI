// googlePlaces.service.js
// Calls Google Places API for city search and place fetching
// Uses native fetch (Node.js 18+) — no extra packages needed

/**
 * Search cities using Google Places Autocomplete API
 * @param {string} query - Search text (e.g. "Lah" → "Lahore")
 * @returns {object} - { success, predictions }
 */
const searchCities = async (query) => {
    try {
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;

        if (!apiKey || apiKey === 'your_google_places_api_key_here') {
            // Return dummy data if no API key is set
            const dummyCities = [
                { name: 'Lahore', placeId: 'dummy_lahore' },
                { name: 'Islamabad', placeId: 'dummy_islamabad' },
                { name: 'Karachi', placeId: 'dummy_karachi' },
                { name: 'Hunza', placeId: 'dummy_hunza' },
                { name: 'Swat', placeId: 'dummy_swat' },
                { name: 'Murree', placeId: 'dummy_murree' }
            ].filter(c => c.name.toLowerCase().includes(query.toLowerCase()));

            return { success: true, predictions: dummyCities };
        }

        // Google Places Autocomplete API
        // type=(cities) restricts to cities only
        // components=country:pk restricts to Pakistan
        const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&types=(cities)&components=country:pk&key=${apiKey}`;

        const response = await fetch(url);
        const result = await response.json();

        if (result.status !== 'OK' && result.status !== 'ZERO_RESULTS') {
            return { success: false, error: result.error_message || 'Google Places API error' };
        }

        // Extract city names and place IDs from predictions
        const predictions = (result.predictions || []).map(p => ({
            name: p.structured_formatting?.main_text || p.description,
            placeId: p.place_id
        }));

        return { success: true, predictions };

    } catch (error) {
        console.error('❌ Google Places search error:', error.message);
        return { success: false, error: 'Failed to search cities' };
    }
};

/**
 * Fetch tourist places for a city using Google Places Nearby Search
 * @param {string} city - City name
 * @param {number} lat - Latitude of city center
 * @param {number} lng - Longitude of city center
 * @returns {object} - { success, places }
 */
const fetchPlacesForCity = async (city, lat = 31.5204, lng = 74.3587) => {
    try {
        const apiKey = process.env.GOOGLE_PLACES_API_KEY;

        if (!apiKey || apiKey === 'your_google_places_api_key_here') {
            // Return empty — we'll rely on MongoDB local places
            return { success: true, places: [] };
        }

        // Google Places Nearby Search API
        // type=tourist_attraction finds tourist spots
        // radius=15000 = 15km around city center
        const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=15000&type=tourist_attraction&key=${apiKey}`;

        const response = await fetch(url);
        const result = await response.json();

        if (result.status !== 'OK' && result.status !== 'ZERO_RESULTS') {
            return { success: false, error: result.error_message || 'Google Places API error' };
        }

        // Convert Google Places format to our Place model format
        const places = (result.results || []).map(p => ({
            name: p.name,
            city: city,
            province: 'Punjab',
            // Default province — will be corrected when saved
            category: 'entertainment',
            // Default category — Google doesn't map perfectly to ours
            tags: p.types || [],
            description: p.vicinity || `A tourist attraction in ${city}`,
            rating: p.rating || 0,
            totalReviews: p.user_ratings_total || 0,
            images: p.photos ? [`https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${p.photos[0].photo_reference}&key=${apiKey}`] : [],
            location: {
                lat: p.geometry.location.lat,
                lng: p.geometry.location.lng
            },
            google_place_id: p.place_id,
            source: 'google',
            isActive: true
        }));

        return { success: true, places };

    } catch (error) {
        console.error('❌ Google Places fetch error:', error.message);
        return { success: false, error: 'Failed to fetch places' };
    }
};

module.exports = { searchCities, fetchPlacesForCity };
