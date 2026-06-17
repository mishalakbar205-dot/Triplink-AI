// tests/unit/googleMaps.test.js
// Unit tests for the Google Maps Directions integration & Multimodal Transportation module

const { getDirections, getMultiPointRoute, getMultimodalRoutes } = require('../../src/services/googleMaps.service');

describe('Google Maps Multimodal Transportation Service', () => {
    let originalEnv;

    beforeAll(() => {
        originalEnv = { ...process.env };
    });

    afterEach(() => {
        jest.restoreAllMocks();
        process.env = { ...originalEnv };
    });

    // ─────────────────────────────────────────────────────────────────────────
    // DUMMY ROUTE BEHAVIOR (No API Key or Default API Key)
    // ─────────────────────────────────────────────────────────────────────────
    describe('Dummy Route Fallback (Local Dev / No API Key)', () => {
        beforeEach(() => {
            process.env.GOOGLE_MAPS_API_KEY = 'your_google_maps_api_key_here';
        });

        test('Should fallback to dummy routes and return 4 modes of transportation', async () => {
            const routes = await getMultimodalRoutes(31.5204, 74.3587, 31.4504, 74.3987, 'excited');
            
            expect(routes).toHaveLength(4);
            const types = routes.map(r => r.type);
            expect(types).toContain('driving');
            expect(types).toContain('walking');
            expect(types).toContain('transit');
            expect(types).toContain('ride-share');
        });

        test('Should sort with Driving first when mood is "tired"', async () => {
            const routes = await getMultimodalRoutes(31.5204, 74.3587, 31.4504, 74.3987, 'tired');
            
            expect(routes[0].type).toBe('driving');
        });

        test('Should sort with Walking first when mood is "happy"', async () => {
            const routes = await getMultimodalRoutes(31.5204, 74.3587, 31.4504, 74.3987, 'happy');
            
            expect(routes[0].type).toBe('walking');
        });

        test('Should sort with Walking first when mood is "neutral"', async () => {
            const routes = await getMultimodalRoutes(31.5204, 74.3587, 31.4504, 74.3987, 'neutral');
            
            expect(routes[0].type).toBe('walking');
        });

        test('Should estimate ride-share fare correctly using standard Pakistani market formula', async () => {
            const routes = await getMultimodalRoutes(31.5204, 74.3587, 31.4504, 74.3987, 'excited');
            const rideShare = routes.find(r => r.type === 'ride-share');
            
            // Formula: 100 + (12.5 * 60) = 850 PKR
            expect(rideShare.costEstimatePKR).toBe(850);
            expect(rideShare.deepLinks.indrive).toContain('indrive://?action=request&pickup_lat=31.5204&pickup_lon=74.3587&dropoff_lat=31.4504&dropoff_lon=74.3987');
        });
    });

    // ─────────────────────────────────────────────────────────────────────────
    // GOOGLE MAPS API INTEGRATION (With Mocked API Key)
    // ─────────────────────────────────────────────────────────────────────────
    describe('Google Maps Directions API Integrations', () => {
        beforeEach(() => {
            process.env.GOOGLE_MAPS_API_KEY = 'real_api_key_mocked';
            global.fetch = jest.fn();
        });

        test('Should successfully fetch and merge route options when Google Maps API responds OK', async () => {
            // Mock success response for driving
            const mockDrivingResponse = {
                status: 'OK',
                routes: [{
                    legs: [{
                        distance: { text: '10.0 km', value: 10000 },
                        duration: { text: '20 mins', value: 1200 },
                        start_address: 'Gulberg III, Lahore',
                        end_address: 'DHA Phase 5, Lahore',
                        steps: [
                            { html_instructions: 'Head <b>north</b> on Main Blvd' },
                            { html_instructions: 'Turn <b>right</b> onto Ring Rd' }
                        ]
                    }]
                }]
            };

            // Mock success response for walking
            const mockWalkingResponse = {
                status: 'OK',
                routes: [{
                    legs: [{
                        distance: { text: '9.0 km', value: 9000 },
                        duration: { text: '2 hours', value: 7200 },
                        start_address: 'Gulberg III, Lahore',
                        end_address: 'DHA Phase 5, Lahore',
                        steps: [{ html_instructions: 'Walk north' }]
                    }]
                }]
            };

            // Mock success response for transit
            const mockTransitResponse = {
                status: 'OK',
                routes: [{
                    legs: [{
                        distance: { text: '11.0 km', value: 11000 },
                        duration: { text: '40 mins', value: 2400 },
                        start_address: 'Gulberg III, Lahore',
                        end_address: 'DHA Phase 5, Lahore',
                        steps: [{ html_instructions: 'Board Speedo Bus <b>Route 12</b>' }]
                    }]
                }]
            };

            global.fetch
                .mockImplementationOnce(() => Promise.resolve({
                    json: () => Promise.resolve(mockDrivingResponse)
                }))
                .mockImplementationOnce(() => Promise.resolve({
                    json: () => Promise.resolve(mockWalkingResponse)
                }))
                .mockImplementationOnce(() => Promise.resolve({
                    json: () => Promise.resolve(mockTransitResponse)
                }));

            const routes = await getMultimodalRoutes(31.5204, 74.3587, 31.4504, 74.3987, 'excited');

            expect(routes).toHaveLength(4);

            const driving = routes.find(r => r.type === 'driving');
            expect(driving.distance).toBe('10.0 km');
            expect(driving.duration).toBe('20 mins');
            // Check HTML stripping in steps
            expect(driving.steps).toEqual([
                'Head north on Main Blvd',
                'Turn right onto Ring Rd'
            ]);

            const transit = routes.find(r => r.type === 'transit');
            expect(transit.available).not.toBe(false);
            expect(transit.steps).toEqual(['Board Speedo Bus Route 12']);

            // Ride-share calculation based on driving distance (10 km)
            const rideShare = routes.find(r => r.type === 'ride-share');
            // Base 100 + (10 * 60) = 700 PKR
            expect(rideShare.costEstimatePKR).toBe(700);
        });

        test('Should gracefully handle transit unavailability and return transit available: false placeholder', async () => {
            const mockDrivingResponse = {
                status: 'OK',
                routes: [{
                    legs: [{
                        distance: { text: '10.0 km', value: 10000 },
                        duration: { text: '20 mins', value: 1200 },
                        start_address: 'Gulberg III, Lahore',
                        end_address: 'DHA Phase 5, Lahore',
                        steps: []
                    }]
                }]
            };

            const mockWalkingResponse = {
                status: 'OK',
                routes: [{
                    legs: [{
                        distance: { text: '9.0 km', value: 9000 },
                        duration: { text: '2 hours', value: 7200 },
                        start_address: 'Gulberg III, Lahore',
                        end_address: 'DHA Phase 5, Lahore',
                        steps: []
                    }]
                }]
            };

            // Mock transit failure (e.g. ZERO_RESULTS or NOT_FOUND)
            const mockTransitResponse = {
                status: 'ZERO_RESULTS',
                routes: []
            };

            global.fetch
                .mockImplementationOnce(() => Promise.resolve({
                    json: () => Promise.resolve(mockDrivingResponse)
                }))
                .mockImplementationOnce(() => Promise.resolve({
                    json: () => Promise.resolve(mockWalkingResponse)
                }))
                .mockImplementationOnce(() => Promise.resolve({
                    json: () => Promise.resolve(mockTransitResponse)
                }));

            const routes = await getMultimodalRoutes(31.5204, 74.3587, 31.4504, 74.3987, 'excited');

            // Still returns 4 modes, but transit is marked as unavailable
            expect(routes).toHaveLength(4);
            const transit = routes.find(r => r.type === 'transit');
            expect(transit.available).toBe(false);
            expect(transit.unavailableNote).toContain('Public transit data is currently unavailable');
        });
    });

    // ─────────────────────────────────────────────────────────────────────────
    // MULTI-POINT ROUTING & POLYLINE DECODER
    // ─────────────────────────────────────────────────────────────────────────
    describe('getMultiPointRoute (Itinerary Maps)', () => {
        beforeEach(() => {
            process.env.GOOGLE_MAPS_API_KEY = 'real_api_key_mocked';
            global.fetch = jest.fn();
        });

        test('Should query Directions API with waypoints, decode the polyline, and convert to [lon, lat]', async () => {
            // Mock Directions API response with 2 legs and overview_polyline
            // Encoded polyline for points: (31.5204, 74.3587) and (31.4504, 74.3987)
            // An example encoded polyline: "_p~iF~ps|U_ulLnnqC"
            const mockApiResponse = {
                status: 'OK',
                routes: [{
                    overview_polyline: {
                        points: '_p~iF~ps|U_ulLnnqC' // a short mock polyline
                    },
                    legs: [
                        { distance: { value: 6000 }, duration: { value: 600 } },
                        { distance: { value: 4000 }, duration: { value: 400 } }
                    ]
                }]
            };

            global.fetch.mockResolvedValue({
                json: () => Promise.resolve(mockApiResponse)
            });

            // coordinates array: [lon, lat] pairs (compatible with ORS format)
            const coordinates = [
                [74.3587, 31.5204], // Origin
                [74.3700, 31.4900], // Waypoint 1
                [74.3987, 31.4504]  // Destination
            ];

            const result = await getMultiPointRoute(coordinates, 'driving-car');

            expect(result).not.toBeNull();
            expect(result.distance).toBe(10.0); // (6000 + 4000) / 1000
            expect(result.duration).toBe(17);   // (600 + 400) / 60 = 16.66 -> round to 17 mins

            // Verify global.fetch URL construction
            const lastCallUrl = global.fetch.mock.calls[0][0];
            expect(lastCallUrl).toContain('origin=31.5204%2C74.3587');
            expect(lastCallUrl).toContain('destination=31.4504%2C74.3987');
            expect(lastCallUrl).toContain('waypoints=31.49%2C74.37');
            expect(lastCallUrl).toContain('mode=driving');

            // Verify decoded polyline geometry is returned as [lon, lat] pairs
            expect(Array.isArray(result.geometry)).toBe(true);
            expect(result.geometry.length).toBeGreaterThan(0);
            // Lon should be first in the returned geometry pairs
            expect(result.geometry[0][0]).toBeCloseTo(74.3587, 2);
            expect(result.geometry[0][1]).toBeCloseTo(31.5204, 2);
        });

        test('Should return null gracefully if Directions API fails or returns non-OK status', async () => {
            global.fetch.mockResolvedValue({
                json: () => Promise.resolve({ status: 'ZERO_RESULTS' })
            });

            const coordinates = [
                [74.3587, 31.5204],
                [74.3987, 31.4504]
            ];

            const result = await getMultiPointRoute(coordinates, 'driving-car');
            expect(result).toBeNull();
        });
    });
});
