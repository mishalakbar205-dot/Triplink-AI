/**
 * discovery.util.js
 * Logic for transforming external Google data into our internal DB schema.
 */

/**
 * UT-05: Normalizes a Google Place result into our internal Place model.
 */
const normalizePlaceData = (p, city, projectCategory, proxiedPhotoUrl) => {
    // Heuristic for Best Time to Visit (UT-05 Logic)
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
            coordinates: [p.lng, p.lat] // UT-04: GeoJSON [lng, lat]
        },
        source: 'google',
        google_place_id: p.google_place_id,
        isActive: true,
        rating: p.rating,
        totalReviews: p.totalReviews,
        description: p.editorialSummary || `A top-rated landmark in ${city} discovered via TripLink AI Deep Discovery.`,
        images: proxiedPhotoUrl ? [proxiedPhotoUrl] : [],
        tags: [...(p.types || []), projectCategory],
        openingHours: p.openingHours,
        bestTime: bestTimeHint
    };
};

module.exports = {
    normalizePlaceData
};
