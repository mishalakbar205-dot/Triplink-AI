/**
 * scoring.util.js
 * Centralized logic for the TripLink AI Scoring Engine.
 * This allows for clean unit testing without database overhead.
 */

/**
 * UT-01: Blends AI category confidence with venue public rating.
 * @param {number} aiScore - Confidence score from Python service (0.0 - 1.0)
 * @param {number} publicRating - Venue rating (0.0 - 5.0)
 * @returns {number} - Blended score
 */
const blendScores = (aiScore, publicRating) => {
    const normalizedRating = publicRating / 5;
    const finalScore = (aiScore * 0.7) + (normalizedRating * 0.3);
    return parseFloat(finalScore.toFixed(4));
};

/**
 * UT-02: Applies Anti-Fatigue Category Decay penalty.
 * @param {number} baseScore - The initial blended score
 * @param {number} categoryCount - Number of times category was used today
 * @returns {number} - Penalized score
 */
const applyCategoryDecay = (baseScore, categoryCount) => {
    if (categoryCount <= 0) return baseScore;
    
    // -15 points penalty for repeated categories
    // Scores are usually scaled to 100 for this calculation or used as decimals
    // Here we use the 15-point standard which assumes a 0-100 scale
    let penalizedScore = (baseScore * 100) - (categoryCount * 15);
    
    // Ensure score doesn't go below 0
    return Math.max(penalizedScore / 100, 0);
};

module.exports = {
    blendScores,
    applyCategoryDecay
};
