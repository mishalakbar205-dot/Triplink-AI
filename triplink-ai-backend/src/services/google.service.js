const axios = require('axios');

/**
 * searchNearbyGoogle
 * Uses the CLASSIC Google Places API for maximum compatibility and stable photo references.
 */
const searchNearbyGoogle = async (latitude, longitude, radius = 5000, types = null) => {
    try {
        const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
        if (!apiKey || apiKey.includes('your_')) {
            throw new Error('Google API Key is missing in .env');
        }

        // Classic Nearby Search URL
        const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json`;
        
        const response = await axios.get(url, {
            params: {
                location: `${latitude},${longitude}`,
                radius: radius,
                type: types ? types[0] : 'tourist_attraction', // Classic API takes single type or multiple via keyword
                key: apiKey
            }
        });

        if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
            console.error('❌ Google Classic API Error:', response.data.status, response.data.error_message);
            return [];
        }

        if (!response.data.results) return [];

        return response.data.results.map(p => ({
            name: p.name || 'Unknown Landmark',
            lat: p.geometry?.location?.lat,
            lng: p.geometry?.location?.lng,
            rating: p.rating || 4.2,
            totalReviews: p.user_ratings_total || 5,
            google_place_id: p.place_id,
            types: p.types || [],
            // Classic photo_reference is much more stable
            photoReference: p.photos && p.photos.length > 0 ? p.photos[0].photo_reference : null,
            primaryType: p.types && p.types.length > 0 ? p.types[0] : 'other'
        }));

    } catch (error) {
        console.error('❌ Google Nearby Search Error:', error.message);
        return [];
    }
};

/**
 * Generates a backend-proxied URL for Google Photos.
 */
const getProxiedPhotoUrl = (photoReference) => {
    if (!photoReference) return null;
    return `/api/v1/recommendations/photo?name=${encodeURIComponent(photoReference)}`;
};

module.exports = { searchNearbyGoogle, getProxiedPhotoUrl };
