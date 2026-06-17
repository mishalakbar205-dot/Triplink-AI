/**
 * city.util.js
 * Utilities for normalizing city names across the application.
 */

/**
 * Normalizes a city name by extracting the base name and removing administrative suffixes.
 * Example: "Lahore Cant, Pakistan" -> "Lahore"
 * Example: "Islamabad Sector F-7" -> "Islamabad"
 * @param {string} city - The raw city name from frontend or search API.
 * @returns {string} - The simplified city name.
 */
const normalizeCityName = (city) => {
    if (!city) return '';
    
    // 1. Take the part before the first comma
    let base = city.split(',')[0].trim();
    
    // 2. Remove common administrative/residential suffixes
    // We target: Cant/Cantt, Cantonment, Town, Township, Colony, Scheme, Phase, Block, Sector, City, Area, etc.
    base = base
        .replace(/\b(cantonment|cantt?|colony|town|township|scheme|phase|block|sector|city|capital|federal|territory|area)\b/gi, '')
        .replace(/\s+/g, ' ') // Clean extra spaces
        .trim();
        
    return base;
};

module.exports = {
    normalizeCityName
};
