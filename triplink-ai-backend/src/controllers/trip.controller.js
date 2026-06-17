// trip.controller.js
// Handles trip creation, fetching, and deletion
// All routes require authentication (JWT token)

const Trip = require('../models/Trip');
const Preference = require('../models/Preference');
const { generateAutoItinerary } = require('../services/trip.service');
const { getMultiPointRoute } = require('../services/googleMaps.service');
const { sendSuccess, sendError } = require('../utils/response.util');
const { createInternalNotification } = require('./notification.controller');

// ─────────────────────────────────────────────
// POST /api/v1/trips
// Create a new trip
// Body: { city, dateFrom, dateTo, numberOfPeople, emotion, weather, timeOfDay }
// ─────────────────────────────────────────────
const createTrip = async (req, res) => {
    try {
        const { city, dateFrom, dateTo, numberOfPeople, emotion, weather, timeOfDay, itinerary: manualItinerary } = req.body;
        // Extract trip details from request body

        // Validate dates
        const startDate = new Date(dateFrom);
        const endDate = new Date(dateTo);

        if (endDate <= startDate) {
            return sendError(res, 400, 'End date must be after start date.');
        }

        // AUTO-POPULATE ITINERARY: 
        // If no itinerary is provided (typical for AI generator), pick places automatically.
        let finalItinerary = manualItinerary;
        if (!finalItinerary || finalItinerary.length === 0) {
            console.log(`🤖 AI: Auto-generating itinerary for ${city}...`);
            finalItinerary = await generateAutoItinerary(city, startDate, endDate, emotion, req.user._id);
        }

        // Create the trip in MongoDB
        const trip = await Trip.create({
            userId: req.user._id,
            city,
            dateFrom: startDate,
            dateTo: endDate,
            numberOfPeople: numberOfPeople || 1,
            emotion: emotion || 'neutral',
            weather: weather || null,
            timeOfDay: timeOfDay || null,
            itinerary: finalItinerary || [],
            status: 'upcoming'
        });

        // Create a notification for the user
        await createInternalNotification({
            recipient: req.user._id,
            type: 'trip',
            title: 'New Trip Planned! ✈️',
            message: `Your adventure to ${city} is ready! Check out your itinerary.`,
            link: `/trips/${trip._id}`
        });

        // Fetch the created trip again with populated place data for the response
        const populatedTrip = await Trip.findById(trip._id).populate('itinerary.placeId');

        return sendSuccess(res, 201, 'Trip created successfully!', {
            trip: {
                id: populatedTrip._id,
                city: populatedTrip.city,
                dateFrom: populatedTrip.dateFrom,
                dateTo: populatedTrip.dateTo,
                numberOfPeople: populatedTrip.numberOfPeople,
                emotion: populatedTrip.emotion,
                status: populatedTrip.status,
                createdAt: populatedTrip.createdAt,
                itinerary: populatedTrip.itinerary || []
            }
        });

    } catch (error) {
        console.error('❌ Create trip error:', error.message);
        return sendError(res, 500, 'Server error while creating trip.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/trips
// Get all trips for the logged-in user
// ─────────────────────────────────────────────
const getTrips = async (req, res) => {
    try {
        const { saved } = req.query;
        const query = { userId: req.user._id };
        
        if (saved === 'true') {
            query.isSaved = true;
        }

        const trips = await Trip.find(query)
            .sort({ createdAt: -1 })
            .select('city dateFrom dateTo numberOfPeople emotion status isSaved createdAt');

        // --- LIVE STATUS LOGIC ---
        // Dynamically calculate status based on current date
        const now = new Date();
        const tripsWithLiveStatus = trips.map(trip => {
            const tripObj = trip.toObject();
            let liveStatus = 'upcoming';
            
            const start = new Date(trip.dateFrom);
            const end = new Date(trip.dateTo);
            
            if (now >= start && now <= end) {
                liveStatus = 'ongoing';
            } else if (now > end) {
                liveStatus = 'completed';
            }
            
            return { ...tripObj, status: liveStatus };
        });

        return sendSuccess(res, 200, 'Trips fetched successfully.', {
            count: trips.length,
            trips: tripsWithLiveStatus
        });

    } catch (error) {
        console.error('❌ Get trips error:', error.message);
        return sendError(res, 500, 'Server error while fetching trips.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/trips/:id
// Get a single trip by ID (with populated itinerary places)
// ─────────────────────────────────────────────
const getTrip = async (req, res) => {
    try {
        const { id } = req.params;

        const trip = await Trip.findOne({
            _id: id,
            userId: req.user._id
            // Only allow owner to view their trip
        }).populate('itinerary.placeId', 'name city category rating images location');
        // populate replaces placeId ObjectIds with actual Place data

        if (!trip) {
            return sendError(res, 404, 'Trip not found.');
        }

        // --- LIVE STATUS LOGIC ---
        const now = new Date();
        const tripObj = trip.toObject();
        let liveStatus = 'upcoming';
        
        const start = new Date(trip.dateFrom);
        const end = new Date(trip.dateTo);
        
        if (now >= start && now <= end) {
            liveStatus = 'ongoing';
        } else if (now > end) {
            liveStatus = 'completed';
        }
        tripObj.status = liveStatus;

        return sendSuccess(res, 200, 'Trip fetched successfully.', { trip: tripObj });

    } catch (error) {
        console.error('❌ Get trip error:', error.message);
        return sendError(res, 500, 'Server error while fetching trip.');
    }
};

// ─────────────────────────────────────────────
// DELETE /api/v1/trips/:id
// Delete a trip (owner only)
// ─────────────────────────────────────────────
const deleteTrip = async (req, res) => {
    try {
        const { id } = req.params;

        const trip = await Trip.findOneAndDelete({
            _id: id,
            userId: req.user._id
            // Only owner can delete their trip
        });

        if (!trip) {
            return sendError(res, 404, 'Trip not found or you are not the owner.');
        }

        return sendSuccess(res, 200, 'Trip deleted successfully.');

    } catch (error) {
        console.error('❌ Delete trip error:', error.message);
        return sendError(res, 500, 'Server error while deleting trip.');
    }
};

// ─────────────────────────────────────────────
// PUT /api/v1/trips/:id/itinerary
// Generate and save itinerary for a trip
// Organizes places into day-by-day time slots
// ─────────────────────────────────────────────
const generateItinerary = async (req, res) => {
    try {
        const { id } = req.params;
        const { placeIds } = req.body;
        // placeIds = array of Place IDs to include in itinerary

        const trip = await Trip.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!trip) {
            return sendError(res, 404, 'Trip not found.');
        }

        if (!placeIds || placeIds.length === 0) {
            return sendError(res, 400, 'Please provide at least one place for the itinerary.');
        }

        // Calculate number of trip days
        const startDate = new Date(trip.dateFrom);
        const endDate = new Date(trip.dateTo);
        const tripDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        // Convert milliseconds to days

        // Time slots for each day
        const timeSlots = ['morning', 'afternoon', 'evening'];

        // Build itinerary: assign places to days and time slots
        const itinerary = [];
        let placeIndex = 0;

        for (let day = 1; day <= tripDays && placeIndex < placeIds.length; day++) {
            for (const slot of timeSlots) {
                if (placeIndex >= placeIds.length) break;

                itinerary.push({
                    day: day,
                    timeSlot: slot,
                    placeId: placeIds[placeIndex]
                });

                placeIndex++;
            }
        }

        // Save itinerary to trip
        trip.itinerary = itinerary;
        await trip.save();

        // Return trip with populated places
        const updatedTrip = await Trip.findById(id)
            .populate('itinerary.placeId', 'name city category rating images location');

        return sendSuccess(res, 200, 'Itinerary generated successfully!', {
            tripId: trip._id,
            totalDays: tripDays,
            totalPlaces: itinerary.length,
            itinerary: updatedTrip.itinerary
        });

    } catch (error) {
        console.error('❌ Generate itinerary error:', error.message);
        return sendError(res, 500, 'Server error while generating itinerary.');
    }
};

// ─────────────────────────────────────────────
// PUT /api/v1/trips/:id/save-itinerary
// MANUALLY save a finalized itinerary from frontend
// ─────────────────────────────────────────────
const updateItinerary = async (req, res) => {
    try {
        const { id } = req.params;
        const { itinerary } = req.body; 
        // Expects array of { day, timeSlot, placeId }

        const trip = await Trip.findOne({ _id: id, userId: req.user._id });

        if (!trip) {
            return sendError(res, 404, 'Trip not found.');
        }

        if (!itinerary || !Array.isArray(itinerary)) {
            return sendError(res, 400, 'Invalid itinerary data.');
        }

        // Save exactly what the user sent from the frontend
        trip.itinerary = itinerary;
        await trip.save();

        const updatedTrip = await Trip.findById(id)
            .populate('itinerary.placeId', 'name city category rating images location');

        return sendSuccess(res, 200, 'Itinerary saved successfully!', {
            trip: updatedTrip
        });

    } catch (error) {
        console.error('❌ Save itinerary error:', error.message);
        return sendError(res, 500, 'Server error while saving itinerary.');
    }
};

// ─────────────────────────────────────────────
// PATCH /api/v1/trips/:id/toggle-save
// Pin or unpin a trip to/from user profile collection
// ─────────────────────────────────────────────
const toggleSaveTrip = async (req, res) => {
    try {
        const { id } = req.params;

        const trip = await Trip.findOne({ _id: id, userId: req.user._id });

        if (!trip) {
            return sendError(res, 404, 'Trip not found.');
        }

        // Toggle the saved status
        trip.isSaved = !trip.isSaved;
        await trip.save();

        return sendSuccess(res, 200, trip.isSaved ? 'Trip pinned to collection!' : 'Trip removed from collection.', {
            isSaved: trip.isSaved
        });

    } catch (error) {
        console.error('❌ Toggle save trip error:', error.message);
        return sendError(res, 500, 'Server error while toggling save status.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/trips/:id/route/:day
// Get the professional road-route geometry for a specific day
// ─────────────────────────────────────────────
const getTripDayRoute = async (req, res) => {
    try {
        const { id, day } = req.params;
        const dayNum = parseInt(day);

        // 1. Fetch trip and populate itinerary locations
        const trip = await Trip.findOne({ _id: id, userId: req.user._id })
            .populate('itinerary.placeId', 'location');

        if (!trip) return sendError(res, 404, 'Trip not found.');

        // 2. Filter itinerary for the specific day
        const dailyItems = trip.itinerary
            .filter(item => item.day === dayNum && item.placeId?.location?.coordinates)
            .sort((a, b) => {
                const order = { morning: 1, afternoon: 2, evening: 3 };
                return order[a.timeSlot] - order[b.timeSlot];
            });

        if (dailyItems.length < 2) {
            return sendSuccess(res, 200, 'Not enough points for a route.', { geometry: null });
        }

        // 3. Extract coordinates [lon, lat]
        const coordinates = dailyItems.map(item => item.placeId.location.coordinates);

        // 4. Get User Preference for transport
        const prefs = await Preference.findOne({ userId: req.user._id });
        // Map user preference to ORS-compatible profile strings (googleMaps.service handles the conversion internally)
        let profile = 'driving-car';
        if (prefs?.transportPreference?.includes('public') || prefs?.transportPreference?.includes('walking')) {
            profile = 'foot-walking';
        }

        // 5. Fetch Route from Google Maps (via getMultiPointRoute — ORS replacement)
        const routeData = await getMultiPointRoute(coordinates, profile);

        if (!routeData) {
            console.warn(`⚠️ No road route found for trip ${id} (Day ${day}) using profile ${profile}. It might be a remote area.`);
            // Graceful fallback: return success with null geometry so the UI doesn't break
            return sendSuccess(res, 200, 'No route available for this location.', { geometry: null, distance: 0, duration: 0 });
        }

        return sendSuccess(res, 200, 'Daily route fetched successfully.', routeData);

    } catch (error) {
        console.error('❌ Get trip day route error:', error.message);
        return sendError(res, 500, 'Server error while fetching day route.');
    }
};

module.exports = { createTrip, getTrips, getTrip, deleteTrip, generateItinerary, updateItinerary, toggleSaveTrip, getTripDayRoute };
