const axios = require('axios');
const os = require('os');

// Helper to get local IP address automatically (ignoring virtual networks like VMware)
const getLocalIp = () => {
    const interfaces = os.networkInterfaces();
    
    // First, look specifically for Wi-Fi or Ethernet
    const priorityNames = ['wi-fi', 'wifi', 'ethernet', 'wlan', 'en0'];
    for (const name of Object.keys(interfaces)) {
        if (priorityNames.some(p => name.toLowerCase().includes(p))) {
            for (const iface of interfaces[name]) {
                if (iface.family === 'IPv4' && !iface.internal) return iface.address;
            }
        }
    }

    // Fallback: any non-internal IPv4 that isn't a virtual bridge
    for (const name of Object.keys(interfaces)) {
        if (name.toLowerCase().includes('vmware') || name.toLowerCase().includes('virtualbox')) continue;
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) return iface.address;
        }
    }
    return 'localhost';
};

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
const BASE_URL = 'https://maps.googleapis.com/maps/api/directions/json';

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Ride-Share Fare Estimation (PKR)
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Estimate Careem/InDrive fare in PKR based on driving distance.
 * Rates are based on standard Pakistani market rates (2024-2025).
 *   Base Fare:   PKR 100 (flag fall)
 *   Per KM Rate: PKR 60
 */
const estimateRideShareFare = (distanceKm) => {
    const BASE_FARE   = 100;
    const RATE_PER_KM = 60;
    return Math.round(BASE_FARE + (distanceKm * RATE_PER_KM));
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Generate Deep Links for Careem and InDrive
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Generate native app deep links for Careem and InDrive.
 * On mobile (Flutter): these intent URIs are launched directly via url_launcher.
 * On web (React): these URIs are encoded into a QR Code for the user to scan.
 * InDrive does NOT have a web portal — QR code is the only web strategy.
 *
 * @param {number} originLat
 * @param {number} originLon
 * @param {number} destLat
 * @param {number} destLon
 */
const generateDeepLinks = (originLat, originLon, destLat, destLon) => {
    return {
        careem: `careem://?action=setPickup&pickup[latitude]=${originLat}&pickup[longitude]=${originLon}&dropoff[latitude]=${destLat}&dropoff[longitude]=${destLon}`,
        indrive: `indrive://?action=request&pickup_lat=${originLat}&pickup_lon=${originLon}&dropoff_lat=${destLat}&dropoff_lon=${destLon}`
    };
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: Fetch a single route for a given mode from Google Maps
// ─────────────────────────────────────────────────────────────────────────────
/**
 * @param {string} origin      - "lat,lng" string
 * @param {string} destination - "lat,lng" string
 * @param {string} mode        - 'driving' | 'walking' | 'transit'
 * @param {string} apiKey
 * @returns {object|null}      - Parsed route data, or null on failure
 */
const fetchSingleRoute = async (origin, destination, mode, apiKey) => {
    try {
        const url = `${BASE_URL}?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${mode}&key=${apiKey}`;
        const response = await fetch(url);
        const result   = await response.json();

        if (result.status !== 'OK') {
            // Graceful degradation: log and return null (caller will omit this mode)
            console.warn(`⚠️ Google Maps [${mode}]: ${result.status} — ${result.error_message || 'No route found'}`);
            return null;
        }

        const leg  = result.routes[0].legs[0];
        const steps = leg.steps.map(step =>
            step.html_instructions.replace(/<[^>]*>/g, '') // strip HTML tags from instructions
        );

        return {
            distance:     leg.distance.text,
            distanceKm:   parseFloat((leg.distance.value / 1000).toFixed(2)), // raw km for calculations
            duration:     leg.duration.text,
            startAddress: leg.start_address,
            endAddress:   leg.end_address,
            steps
        };

    } catch (error) {
        console.error(`❌ Google Maps fetchSingleRoute [${mode}]:`, error.message);
        return null;
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC: getDirections (backward-compatible single-mode helper)
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Get directions between two points for a single transport mode.
 * Accepts addresses OR "lat,lng" strings as origin/destination.
 *
 * @param {string} origin
 * @param {string} destination
 * @param {string} mode - 'driving' | 'walking' | 'transit'
 * @returns {{ success: boolean, data?: object, error?: string }}
 */
const getDirections = async (origin, destination, mode = 'driving') => {
    try {
        const apiKey = process.env.GOOGLE_MAPS_API_KEY;

        // ── Fallback dummy data when API key is absent (local dev) ──────────
        if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
            const dummyDurations = { driving: '25 mins', transit: '45 mins', walking: '1 hour 30 mins' };
            return {
                success: true,
                data: {
                    mode,
                    distance: '12.5 km',
                    duration: dummyDurations[mode] || '30 mins',
                    startAddress: origin,
                    endAddress: destination,
                    steps: [
                        { instruction: 'Head north',                  distance: '2 km',   duration: '5 mins'  },
                        { instruction: 'Turn right onto Main Road',   distance: '5 km',   duration: '10 mins' },
                        { instruction: 'Continue to destination',     distance: '5.5 km', duration: '10 mins' }
                    ]
                }
            };
        }

        const routeData = await fetchSingleRoute(origin, destination, mode, apiKey);
        if (!routeData) {
            return { success: false, error: `No ${mode} route found between the given locations.` };
        }

        return {
            success: true,
            data: {
                mode,
                distance:     routeData.distance,
                duration:     routeData.duration,
                startAddress: routeData.startAddress,
                endAddress:   routeData.endAddress,
                steps:        routeData.steps.map(s => ({ instruction: s }))
            }
        };

    } catch (error) {
        console.error(`❌ Google Maps getDirections [${mode}]:`, error.message);
        return { success: false, error: `Failed to fetch ${mode} route` };
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC: getMultiPointRoute (replaces ORS getMultiPointRoute for daily routes)
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Fetch a continuous route connecting multiple waypoints for a trip day's map.
 * Replaces the legacy ors.service.js getMultiPointRoute function.
 *
 * @param {Array<[number, number]>} coordinates - Array of [longitude, latitude] pairs (ORS format kept for compatibility)
 * @param {string} profile - ORS-style profile: 'driving-car' | 'foot-walking'
 * @returns {Promise<object|null>} { geometry: [[lon,lat],...], distance: km, duration: mins } or null
 */
const getMultiPointRoute = async (coordinates, profile = 'driving-car') => {
    try {
        const apiKey = process.env.GOOGLE_MAPS_API_KEY;
        if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
            console.warn('⚠️ Google Maps API key not set — skipping multi-point route.');
            return null;
        }

        if (!coordinates || coordinates.length < 2) return null;

        // Map ORS profiles to Google Maps mode strings
        const modeMap = { 'driving-car': 'driving', 'foot-walking': 'walking' };
        const mode = modeMap[profile] || 'driving';

        // Google Maps Directions API accepts waypoints between origin and destination
        // coordinates are [lon, lat] — convert to "lat,lng" strings for Google
        const toLatLng = ([lon, lat]) => `${lat},${lon}`;

        const origin      = toLatLng(coordinates[0]);
        const destination = toLatLng(coordinates[coordinates.length - 1]);
        const waypoints   = coordinates.slice(1, -1).map(toLatLng);

        let url = `${BASE_URL}?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${mode}&key=${apiKey}`;
        if (waypoints.length > 0) {
            url += `&waypoints=${encodeURIComponent(waypoints.join('|'))}`;
        }

        const response = await fetch(url);
        const result   = await response.json();

        if (result.status !== 'OK') {
            console.warn(`⚠️ Google Maps multi-point [${mode}]: ${result.status}`);
            return null;
        }

        // Aggregate distance and duration across all legs
        let totalDistanceM  = 0;
        let totalDurationSec = 0;

        // Build a flat polyline-like geometry from overview_polyline (decoded)
        // Google returns an encoded polyline — we decode it to [lat, lng] pairs
        // then convert to [lon, lat] to preserve ORS-compatible format for the map renderer
        const encodedPolyline = result.routes[0].overview_polyline.points;
        const geometry        = decodePolyline(encodedPolyline).map(([lat, lon]) => [lon, lat]); // → [lon, lat]

        result.routes[0].legs.forEach(leg => {
            totalDistanceM   += leg.distance.value;
            totalDurationSec += leg.duration.value;
        });

        return {
            geometry,
            distance: parseFloat((totalDistanceM  / 1000).toFixed(2)),  // km
            duration: Math.round(totalDurationSec / 60)                   // minutes
        };

    } catch (error) {
        console.error('❌ Google Maps getMultiPointRoute:', error.message);
        return null;
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC: getMultimodalRoutes — Core Multimodal Aggregator
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Fetch all transport modes for a single O→D pair and return a ranked list.
 * Modes returned: Car (driving), Walk (walking), Bus/Metro (transit), Ride-Share.
 *
 * Ride-Share is ALWAYS computed from the Car distance (no separate API call).
 * Transit is gracefully degraded — omitted if Google Maps returns no data.
 *
 * Mood-based ranking:
 *   tired   → Car first (fastest, least effort)
 *   happy / neutral → Walk first (scenic, healthy)
 *   excited → natural order preserved
 *
 * @param {number} originLat
 * @param {number} originLon
 * @param {number} destLat
 * @param {number} destLon
 * @param {string} mood
 * @returns {Promise<Array>} Ranked array of route objects
 */
const getMultimodalRoutes = async (originLat, originLon, destLat, destLon, mood) => {
    try {
        const apiKey = process.env.GOOGLE_MAPS_API_KEY;

        const origin      = `${originLat},${originLon}`;
        const destination = `${destLat},${destLon}`;

        // ── No API key — return dummy multimodal response for local dev ──────
        if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
            console.warn('⚠️ Google Maps API key not set — returning dummy multimodal routes.');
            return buildDummyRoutes(originLat, originLon, destLat, destLon);
        }

        // ── Fetch Car, Walk, Transit in parallel ─────────────────────────────
        const [carData, walkData, transitData] = await Promise.all([
            fetchSingleRoute(origin, destination, 'driving', apiKey),
            fetchSingleRoute(origin, destination, 'walking', apiKey),
            fetchSingleRoute(origin, destination, 'transit', apiKey)
        ]);

        const routes = [];

        // Car
        if (carData) {
            routes.push({
                type:         'driving',
                label:        'Car',
                icon:         '🚗',
                distance:     carData.distance,
                duration:     carData.duration,
                startAddress: carData.startAddress,
                endAddress:   carData.endAddress,
                steps:        carData.steps
            });
        }

        // Walk
        if (walkData) {
            routes.push({
                type:         'walking',
                label:        'Walk',
                icon:         '🚶',
                distance:     walkData.distance,
                duration:     walkData.duration,
                startAddress: walkData.startAddress,
                endAddress:   walkData.endAddress,
                steps:        walkData.steps
            });
        }

        // Transit (graceful degradation — omitted if unavailable)
        if (transitData) {
            routes.push({
                type:         'transit',
                label:        'Bus / Metro',
                icon:         '🚌',
                distance:     transitData.distance,
                duration:     transitData.duration,
                startAddress: transitData.startAddress,
                endAddress:   transitData.endAddress,
                steps:        transitData.steps,
                transitNote:  'Route uses available public transit (bus/metro). Check local schedules.'
            });
        } else {
            // Include a placeholder so the frontend knows transit is unavailable
            routes.push({
                type:            'transit',
                label:           'Bus / Metro',
                icon:            '🚌',
                available:       false,
                unavailableNote: 'Public transit data is currently unavailable for this route. Consider Ride-Share or Car.'
            });
        }

        // Ride-Share — always computed from Car distance
        const rideDistanceKm = carData ? carData.distanceKm : 12.5; // fallback if car also failed
        const rideDuration   = carData ? carData.duration   : '30 mins';
        const fareEstimate   = estimateRideShareFare(rideDistanceKm);
        const deepLinks      = generateDeepLinks(originLat, originLon, destLat, destLon);

        // Bridge URL for QR codes (Web -> App)
        // Automatically detects IP so it works on any Wi-Fi
        const localIp = getLocalIp();
        const port    = process.env.PORT || 5000;
        const backendUrl = (process.env.BACKEND_URL && !process.env.BACKEND_URL.includes('192.168')) 
                           ? process.env.BACKEND_URL 
                           : `http://${localIp}:${port}`;

        const bridgeBase = `${backendUrl}/api/v1/routes/redirect/indrive`;
        const bridgeUrl  = `${bridgeBase}?lat=${originLat}&lon=${originLon}&dlat=${destLat}&dlon=${destLon}`;
        const qrCodeUrl  = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(bridgeUrl)}`;

        routes.push({
            type:              'ride-share',
            label:             'Ride-Share',
            icon:              '🛵',
            distance:          carData ? carData.distance : `${rideDistanceKm} km`,
            duration:          rideDuration,
            startAddress:      carData ? carData.startAddress : 'Pickup Point',
            endAddress:        carData ? carData.endAddress : 'Destination',
            costEstimatePKR:   fareEstimate,
            deepLinks:         { indrive: deepLinks.indrive },
            qrCodeUrls:        { indrive: qrCodeUrl },
            webNote: 'Scan the QR code below with your phone to open InDrive.',
            steps: [
                'Open InDrive on your phone camera',
                'Scan the QR code shown below',
                'Confirm your ride and enjoy your trip!'
            ]
        });

        // ── Apply mood-based sorting ──────────────────────────────────────────
        const normalizedMood = (mood || '').toLowerCase();
        const available      = routes.filter(r => r.available !== false);
        const unavailable    = routes.filter(r => r.available === false);

        if (normalizedMood === 'tired') {
            available.sort((a, b) => (a.type === 'driving' ? -1 : b.type === 'driving' ? 1 : 0));
        } else if (normalizedMood === 'happy' || normalizedMood === 'neutral') {
            available.sort((a, b) => (a.type === 'walking' ? -1 : b.type === 'walking' ? 1 : 0));
        }
        // 'excited' or unlisted moods → preserve natural fetch order

        return [...available, ...unavailable];

    } catch (error) {
        console.error('❌ getMultimodalRoutes error:', error.message);
        return [];
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// INTERNAL: Dummy routes for local development (no API key)
// ─────────────────────────────────────────────────────────────────────────────
const buildDummyRoutes = (originLat, originLon, destLat, destLon) => {
    const deepLinks = generateDeepLinks(originLat, originLon, destLat, destLon);
    return [
        {
            type: 'driving',  label: 'Car',        icon: '🚗',
            distance: '12.5 km', duration: '25 mins',
            startAddress: 'Origin (Demo)', endAddress: 'Destination (Demo)',
            steps: ['Head north on Main Blvd', 'Turn right onto Ring Road', 'Arrive at destination']
        },
        {
            type: 'walking',  label: 'Walk',       icon: '🚶',
            distance: '11.8 km', duration: '2 hrs 30 mins',
            startAddress: 'Origin (Demo)', endAddress: 'Destination (Demo)',
            steps: ['Walk north', 'Continue along Canal Road', 'Arrive at destination']
        },
        {
            type: 'transit',  label: 'Bus / Metro', icon: '🚌',
            distance: '13.2 km', duration: '45 mins',
            startAddress: 'Origin (Demo)', endAddress: 'Destination (Demo)',
            steps: ['Walk to nearby stop', 'Board Bus Route 12', 'Exit at destination stop'],
            transitNote: 'Demo transit data.'
        },
        {
            type: 'ride-share', label: 'Ride-Share', icon: '🛵',
            distance: '12.5 km',  duration: '25 mins',
            startAddress: 'Origin (Demo)', endAddress: 'Destination (Demo)',
            costEstimatePKR: estimateRideShareFare(12.5),
            deepLinks: { indrive: deepLinks.indrive },
            qrCodeUrls: { indrive: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`http://${getLocalIp()}:5000/api/v1/routes/redirect/indrive?lat=31.52&lon=74.35&dlat=31.55&dlon=74.38`)}` },
            webNote: 'Scan the QR code below with your phone to open InDrive.',
            steps: [
                'Open InDrive on your phone camera',
                'Scan the QR code shown below',
                'Enjoy your ride!'
            ]
        }
    ];
};

// ─────────────────────────────────────────────────────────────────────────────
// INTERNAL: Google Polyline Decoder
// Decodes an encoded polyline string into [[lat, lng], ...] pairs.
// Spec: https://developers.google.com/maps/documentation/utilities/polylinealgorithm
// ─────────────────────────────────────────────────────────────────────────────
const decodePolyline = (encoded) => {
    const points = [];
    let index = 0, lat = 0, lng = 0;

    while (index < encoded.length) {
        let b, shift = 0, result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlat = result & 1 ? ~(result >> 1) : result >> 1;
        lat += dlat;

        shift = 0; result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlng = result & 1 ? ~(result >> 1) : result >> 1;
        lng += dlng;

        points.push([lat / 1e5, lng / 1e5]);
    }

    return points;
};

module.exports = { getDirections, getMultiPointRoute, getMultimodalRoutes };
