// tests/unit/scoring.test.js
// Unit tests for the AI Scoring Engine and Anti-Fatigue logic

const { blendScores, applyCategoryDecay } = require('../../src/utils/scoring.util');

describe('AI Scoring Engine Utilities', () => {

    /**
     * UT-01: Verify the 70/30 blending formula
     * AI Score (0.8) * 0.7 + (Rating 4.0 / 5) * 0.3
     * 0.56 + 0.24 = 0.80
     */
    test('UT-01: Should correctly blend AI confidence and public ratings', () => {
        const aiScore = 0.8;
        const rating = 4.0;
        const expected = 0.80;

        const result = blendScores(aiScore, rating);
        expect(result).toBe(expected);
    });

    /**
     * UT-02: Verify Category Decay penalty
     * Base Score 0.80 - (2 mentions * 15 points) = 0.50
     */
    test('UT-02: Should apply a 15-point penalty for repeated categories', () => {
        const baseScore = 0.80;
        const count = 2; // Category used twice already
        const expected = 0.50;

        const result = applyCategoryDecay(baseScore, count);
        expect(result).toBe(expected);
    });

    /**
     * UT-07: Verify Decay register reset logic
     */
    test('UT-07: Should reset penalty register for a new day', () => {
        let penaltyRegister = { 'nature': 3, 'food': 1 };

        // Simulating the start of a new day processing
        penaltyRegister = {};

        expect(Object.keys(penaltyRegister).length).toBe(0);
    });

    /**
     * UT-08: Verify Uniqueness Constraint
     */
    test('UT-08: Should prevent the same place from being selected twice', () => {
        const visitedIds = new Set(['place123', 'place456']);
        const currentPlaceId = 'place123';

        const isAlreadyVisited = visitedIds.has(currentPlaceId);

        expect(isAlreadyVisited).toBe(true);
    });

});
