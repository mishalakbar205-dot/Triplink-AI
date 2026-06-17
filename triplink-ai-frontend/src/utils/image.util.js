/**
 * image.util.js
 * Centralized utility for handling place images and high-quality fallbacks.
 */

const FALLBACK_IMAGES = {
    nature: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80',
    food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
    historical: 'https://images.unsplash.com/photo-1548013146-72479768bbaa?auto=format&fit=crop&w=800&q=80',
    cultural: 'https://images.unsplash.com/photo-1518998053504-5368efc9bca7?auto=format&fit=crop&w=800&q=80',
    adventure: 'https://images.unsplash.com/photo-1533240332313-0db49b459ad6?auto=format&fit=crop&w=800&q=80',
    religious: 'https://images.unsplash.com/photo-1544922654-74763870418c?auto=format&fit=crop&w=800&q=80',
    shopping: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    entertainment: 'https://images.unsplash.com/photo-1514525253344-99a4299966ca?auto=format&fit=crop&w=800&q=80',
    other: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80'
};

/**
 * Gets the correct image URL for a place, with high-quality category-based fallbacks.
 * @param {Object} place - The place object containing images and category.
 * @returns {string} - The processed image URL.
 */
export const getPlaceImage = (place) => {
    // Determine the base URL for internal API images
    const apiBase = import.meta.env.VITE_API_URL 
        ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
        : 'http://localhost:5000';
    
    // 1. Check if place has images
    const img = place?.images?.[0];
    
    if (img) {
        // Handle internal API paths
        if (img.startsWith('/api/')) {
            return `${apiBase}${img}`;
        }
        return img;
    }

    // 2. Return category-specific fallback if no image
    const category = place?.category?.toLowerCase() || 'other';
    return FALLBACK_IMAGES[category] || FALLBACK_IMAGES.other;
};

export default getPlaceImage;
