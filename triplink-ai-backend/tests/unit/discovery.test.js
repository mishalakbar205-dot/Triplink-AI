// tests/unit/discovery.test.js
// Unit tests for Deep Discovery data transformation

const { normalizePlaceData } = require('../../src/utils/discovery.util');

describe('Deep Discovery Utilities', () => {

    const mockGooglePlace = {
        name: 'Badshahi Mosque',
        lat: 31.588,
        lng: 74.309,
        google_place_id: 'google123',
        rating: 4.8,
        totalReviews: 25000,
        editorialSummary: 'A major landmark of Lahore.',
        types: ['mosque', 'place_of_worship']
    };

    /**
     * UT-04: GeoJSON coordinate transformer check
     */
    test('UT-04: Should correctly transform coordinates into GeoJSON [lng, lat] format', () => {
        const normalized = normalizePlaceData(mockGooglePlace, 'Lahore', 'religious', 'proxied-url');
        
        expect(normalized.location.type).toBe('Point');
        expect(normalized.location.coordinates).toEqual([74.309, 31.588]); // Lng first!
    });

    /**
     * UT-05: Place normalizer check
     */
    test('UT-05: Should normalize Google results into internal Place schema', () => {
        const normalized = normalizePlaceData(mockGooglePlace, 'Lahore', 'religious', 'proxied-url');
        
        expect(normalized.name).toBe('Badshahi Mosque');
        expect(normalized.city).toBe('Lahore');
        expect(normalized.category).toBe('religious');
        expect(normalized.images).toContain('proxied-url');
    });

});
