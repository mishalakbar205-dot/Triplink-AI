/**
 * Category Utility
 * Bridges the gap between specific AI/OpenStreetMap categories
 * and the broad categories used in our Database model.
 */

const CATEGORY_MAP = {
    // --- NATURE ---
    'hiking_trail': 'nature',
    'national_park': 'nature',
    'botanical_garden': 'nature',
    'park': 'nature',
    'waterfall': 'nature',
    'beach': 'nature',
    'lake': 'nature',
    'mountain_viewpoint': 'nature',
    'sunset_point': 'nature',
    'zoo': 'nature',
    'aquarium': 'nature',

    // --- HISTORICAL ---
    'historical_site': 'historical',
    'museum': 'historical',
    'art_gallery': 'historical',
    'monument': 'historical',
    'fort': 'historical',

    // --- RELIGIOUS ---
    'mosque': 'religious',
    'temple': 'religious',
    'church': 'religious',
    'shrine': 'religious',

    // --- FOOD ---
    'restaurant': 'food',
    'cafe': 'food',
    'fine_dining': 'food',
    'street_food_market': 'food',
    'romantic_restaurant': 'food',
    'fast_food': 'food',
    'food_court': 'food',

    // --- ADVENTURE ---
    'adventure_park': 'adventure',
    'amusement_park': 'adventure',
    'trampoline_park': 'adventure',
    'escape_room': 'adventure',
    'indoor_gaming': 'adventure',
    'shuttlecock': 'adventure',
    'stadium': 'adventure',

    // --- SHOPPING ---
    'shopping_mall': 'shopping',
    'market': 'shopping',
    'bazaar': 'shopping',
    'bookstore': 'shopping',

    // --- ENTERTAINMENT ---
    'movie_theater': 'entertainment',
    'nightclub': 'entertainment',
    'comedy_club': 'entertainment',
    'karaoke': 'entertainment',
    'bowling_alley': 'entertainment',
    'rooftop_bar': 'entertainment',

    // --- CULTURAL ---
    'cultural_center': 'cultural',
    'theatre': 'cultural',
    'community_centre': 'cultural',
    'library': 'cultural',

    // --- OTHER ---
    'gym': 'other',
    'yoga_studio': 'other',
    'swimming_pool': 'other',
    'spa': 'other',
    'meditation_center': 'other',
    'couples_spa': 'other',
    'cycling_path': 'other'
};

/**
 * Get the broad project category for a specific tag
 */
const getProjectCategory = (specificTag) => {
    return CATEGORY_MAP[specificTag] || 'other';
};

/**
 * Get all specific AI categories that belong to a broad project category
 */
const getSpecificTagsForCategory = (projectCategory) => {
    return Object.keys(CATEGORY_MAP).filter(tag => CATEGORY_MAP[tag] === projectCategory);
};

module.exports = {
    CATEGORY_MAP,
    getProjectCategory,
    getSpecificTagsForCategory
};
