const axios = require('axios');

/**
 * Searches for a city in Pakistan using the Photon API (OSM-based autocomplete)
 * @param {string} query - The city name to search for
 * @returns {Promise<Array>} Array of city suggestions { name, lat, lon, placeId }
 */
const searchCity = async (query) => {
    try {
        const baseUrl = process.env.PHOTON_BASE_URL || 'https://photon.komoot.io/api';
        
        const response = await axios.get(baseUrl, {
            params: {
                q: query,
                limit: 10, // Fetch more results initially to filter better
                lang: 'en',
                countrycode: 'pk'
            }
        });

        if (!response.data || !response.data.features) {
            return [];
        }

        // Define priority for place types
        const typePriority = {
            'city': 1,
            'town': 2,
            'village': 3,
            'hamlet': 4,
            'suburb': 5,
            'district': 6
        };

        return response.data.features
            .filter(feature => {
                const p = feature.properties;
                // STRICT FILTER: Only include actual settlements (cities, towns, etc.)
                // Excludes houses, streets, and stations (like the "Peshi" station)
                const isPlace = p.osm_key === 'place';
                const isCityBoundary = p.osm_key === 'boundary' && (p.osm_value === 'administrative' && (p.type === 'city' || p.type === 'county'));
                
                // Also check Photon's internal 'type' field as a fallback
                const isPhotonCityType = p.type === 'city';

                return (isPlace || isCityBoundary || isPhotonCityType) && p.name;
            })
            .sort((a, b) => {
                // Sort by type priority (smaller number = higher priority)
                const priorityA = typePriority[a.properties.osm_value] || typePriority[a.properties.type] || 99;
                const priorityB = typePriority[b.properties.osm_value] || typePriority[b.properties.type] || 99;
                return priorityA - priorityB;
            })
            .slice(0, 5) // Return top 5 best matches
            .map(feature => {
                const p = feature.properties;
                const coords = feature.geometry.coordinates;

                // Build a clearer display name (e.g., "Peshawar, KPK")
                const cityName = p.name;
                const state = p.state ? `, ${p.state}` : '';
                const fullName = `${cityName}${state}`;

                return {
                    name: fullName,
                    lat: coords[1],
                    lon: coords[0],
                    placeId: p.osm_id.toString()
                };
            });

    } catch (error) {
        console.error('❌ Photon API Error:', error.message);
        return []; 
    }
};

module.exports = { searchCity };
