// companion.controller.js
// Handles companion matching, requests, blocking, and reporting
// All routes require authentication (JWT token)

const Trip = require('../models/Trip');
const Preference = require('../models/Preference');
const Companion = require('../models/Companion');
const CompanionRequest = require('../models/CompanionRequest');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/response.util');
const { normalizeCityName } = require('../utils/city.util');
const { createInternalNotification } = require('./notification.controller');

// ─────────────────────────────────────────────
// GET /api/v1/companions/suggestions
// Find users traveling to same city around same dates
// Query: ?city=Lahore&dateFrom=2026-03-20&dateTo=2026-03-25
// ─────────────────────────────────────────────
const getSuggestions = async (req, res) => {
    try {
        const { city: cityRaw, dateFrom, dateTo } = req.query;

        if (!cityRaw) {
            return sendError(res, 400, 'City is required for companion suggestions.');
        }

        const city = normalizeCityName(cityRaw);

        // Build trip date filter
        const dateFilter = {};
        if (dateFrom) dateFilter.dateFrom = { $lte: new Date(dateTo || dateFrom) };
        if (dateTo) dateFilter.dateTo = { $gte: new Date(dateFrom || dateTo) };
        // This finds trips that OVERLAP with the given date range

        // Find trips to the same city by OTHER users (not the logged-in user)
        const matchingTrips = await Trip.find({
            city: { $regex: new RegExp(city, 'i') },
            userId: { $ne: req.user._id },
            // $ne = not equal — exclude current user's trips
            ...dateFilter,
            status: { $in: ['upcoming', 'ongoing'] }
        }).populate('userId', 'name email profilePhoto');

        // Get current user's preferences for interest matching
        const myPreferences = await Preference.findOne({ userId: req.user._id });

        // Build suggestions with match info
        const suggestions = [];
        const seenUsers = new Set();
        // Avoid duplicate users if they have multiple trips

        for (const trip of matchingTrips) {
            const otherUserId = trip.userId._id.toString();

            if (seenUsers.has(otherUserId)) continue;
            seenUsers.add(otherUserId);

            // Check if already connected or has pending request
            const existingConnection = await Companion.findOne({
                $or: [
                    { user1: req.user._id, user2: otherUserId },
                    { user1: otherUserId, user2: req.user._id }
                ]
            });

            const existingRequest = await CompanionRequest.findOne({
                $or: [
                    { senderId: req.user._id, receiverId: otherUserId, status: 'pending' },
                    { senderId: otherUserId, receiverId: req.user._id, status: 'pending' }
                ]
            });

            if (existingConnection || existingRequest) continue;
            // Skip users who are already connected or have pending requests

            // Get other user's preferences for interest matching
            const otherPreferences = await Preference.findOne({ userId: otherUserId });

            // Calculate interest match score
            let matchScore = 0;
            let sharedInterests = [];
            if (myPreferences && otherPreferences) {
                sharedInterests = myPreferences.interests.filter(
                    i => otherPreferences.interests.includes(i)
                );
                matchScore = myPreferences.interests.length > 0
                    ? (sharedInterests.length / myPreferences.interests.length)
                    : 0;
            }

            suggestions.push({
                user: {
                    id: trip.userId._id,
                    name: trip.userId.name,
                    profilePhoto: trip.userId.profilePhoto
                },
                trip: {
                    city: trip.city,
                    dateFrom: trip.dateFrom,
                    dateTo: trip.dateTo
                },
                matchScore: parseFloat(matchScore.toFixed(2)),
                sharedInterests
            });
        }

        // Sort by match score (highest first)
        suggestions.sort((a, b) => b.matchScore - a.matchScore);

        return sendSuccess(res, 200, 'Companion suggestions fetched.', {
            count: suggestions.length,
            suggestions
        });

    } catch (error) {
        console.error('❌ Get suggestions error:', error.message);
        return sendError(res, 500, 'Server error while fetching suggestions.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/companions/request
// Send a companion request to another user
// Body: { receiverId, tripCity, tripDateFrom, tripDateTo }
// ─────────────────────────────────────────────
const sendRequest = async (req, res) => {
    try {
        const { receiverId, tripCity, tripDateFrom, tripDateTo } = req.body;

        if (!receiverId || !tripCity) {
            return sendError(res, 400, 'Receiver ID and trip city are required.');
        }

        // Can't send request to yourself
        if (receiverId === req.user._id.toString()) {
            return sendError(res, 400, 'You cannot send a request to yourself.');
        }

        // Check if receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
            return sendError(res, 404, 'User not found.');
        }

        // Check for existing pending request
        const existingRequest = await CompanionRequest.findOne({
            senderId: req.user._id,
            receiverId: receiverId,
            status: 'pending'
        });

        if (existingRequest) {
            return sendError(res, 400, 'You already have a pending request to this user.');
        }

        // Check if already connected
        const existingConnection = await Companion.findOne({
            $or: [
                { user1: req.user._id, user2: receiverId },
                { user1: receiverId, user2: req.user._id }
            ],
            isBlocked: false
        });

        if (existingConnection) {
            return sendError(res, 400, 'You are already connected with this user.');
        }

        // Create the companion request
        const request = await CompanionRequest.create({
            senderId: req.user._id,
            receiverId,
            tripCity,
            tripDates: {
                from: tripDateFrom ? new Date(tripDateFrom) : new Date(),
                to: tripDateTo ? new Date(tripDateTo) : new Date()
            },
            status: 'pending'
        });

        // Create a notification for the receiver
        await createInternalNotification({
            recipient: receiverId,
            sender: req.user._id,
            type: 'companion',
            title: 'New Companion Request',
            message: `${req.user.name} wants to join you in ${tripCity}!`,
            link: '/chat'
        });

        return sendSuccess(res, 201, 'Companion request sent!', {
            request: {
                id: request._id,
                receiverId: request.receiverId,
                tripCity: request.tripCity,
                status: request.status,
                createdAt: request.createdAt
            }
        });

    } catch (error) {
        console.error('❌ Send request error:', error.message);
        return sendError(res, 500, 'Server error while sending companion request.');
    }
};

// ─────────────────────────────────────────────
// PUT /api/v1/companions/request/:id
// Accept or reject a companion request
// Body: { status: "accepted" or "rejected" }
// ─────────────────────────────────────────────
const respondToRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['accepted', 'rejected'].includes(status)) {
            return sendError(res, 400, 'Status must be "accepted" or "rejected".');
        }

        // Find the request (must be sent TO the logged-in user)
        const request = await CompanionRequest.findOne({
            _id: id,
            receiverId: req.user._id,
            status: 'pending'
        });

        if (!request) {
            return sendError(res, 404, 'Companion request not found or already responded.');
        }

        // Update request status
        request.status = status;
        await request.save();

        // If accepted, create a Companion connection
        if (status === 'accepted') {
            await Companion.create({
                user1: request.senderId,
                user2: request.receiverId,
                sharedCity: request.tripCity
            });

            // Notify the sender
            await createInternalNotification({
                recipient: request.senderId,
                sender: req.user._id,
                type: 'companion',
                title: 'Companion Request Accepted!',
                message: `${req.user.name} accepted your request for ${request.tripCity}!`,
                link: '/chat'
            });
        }

        return sendSuccess(res, 200, `Companion request ${status}.`, {
            requestId: request._id,
            status: request.status
        });

    } catch (error) {
        console.error('❌ Respond to request error:', error.message);
        return sendError(res, 500, 'Server error while responding to request.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/companions/requests
// Get all companion requests for the logged-in user
// (both sent and received)
// ─────────────────────────────────────────────
const getRequests = async (req, res) => {
    try {
        // Get requests received by the user
        const received = await CompanionRequest.find({
            receiverId: req.user._id
        })
            .populate('senderId', 'name email profilePhoto')
            .sort({ createdAt: -1 });

        // Get requests sent by the user
        const sent = await CompanionRequest.find({
            senderId: req.user._id
        })
            .populate('receiverId', 'name email profilePhoto')
            .sort({ createdAt: -1 });

        return sendSuccess(res, 200, 'Companion requests fetched.', {
            received: received.map(r => ({
                id: r._id,
                sender: r.senderId,
                tripCity: r.tripCity,
                tripDates: r.tripDates,
                status: r.status,
                createdAt: r.createdAt
            })),
            sent: sent.map(r => ({
                id: r._id,
                receiver: r.receiverId,
                tripCity: r.tripCity,
                tripDates: r.tripDates,
                status: r.status,
                createdAt: r.createdAt
            }))
        });

    } catch (error) {
        console.error('❌ Get requests error:', error.message);
        return sendError(res, 500, 'Server error while fetching requests.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/companions/my
// Get all connected companions for the logged-in user
// ─────────────────────────────────────────────
const getMyCompanions = async (req, res) => {
    try {
        const companions = await Companion.find({
            $or: [
                { user1: req.user._id },
                { user2: req.user._id }
            ],
            isBlocked: false
        })
            .populate('user1', 'name email profilePhoto')
            .populate('user2', 'name email profilePhoto')
            .sort({ connectedAt: -1 });

        // Format: always show the OTHER user's info
        const formatted = companions.map(c => {
            const otherUser = c.user1._id.toString() === req.user._id.toString()
                ? c.user2
                : c.user1;

            return {
                companionId: c._id,
                user: {
                    id: otherUser._id,
                    name: otherUser.name,
                    email: otherUser.email,
                    profilePhoto: otherUser.profilePhoto
                },
                sharedCity: c.sharedCity,
                connectedAt: c.connectedAt
            };
        });

        return sendSuccess(res, 200, 'Companions fetched successfully.', {
            count: formatted.length,
            companions: formatted
        });

    } catch (error) {
        console.error('❌ Get companions error:', error.message);
        return sendError(res, 500, 'Server error while fetching companions.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/companions/block/:userId
// Block a companion
// ─────────────────────────────────────────────
const blockUser = async (req, res) => {
    try {
        const { userId } = req.params;

        // Find the companion connection
        const companion = await Companion.findOne({
            $or: [
                { user1: req.user._id, user2: userId },
                { user1: userId, user2: req.user._id }
            ]
        });

        if (!companion) {
            return sendError(res, 404, 'Companion connection not found.');
        }

        // Block the companion
        companion.isBlocked = true;
        companion.blockedBy = req.user._id;
        await companion.save();

        return sendSuccess(res, 200, 'User blocked successfully.');

    } catch (error) {
        console.error('❌ Block user error:', error.message);
        return sendError(res, 500, 'Server error while blocking user.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/companions/report/:userId
// Report a companion (for safety)
// Body: { reason: "..." }
// ─────────────────────────────────────────────
const reportUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { reason } = req.body;

        // Log the report (in production, save to a Reports collection)
        console.log(`⚠️ REPORT: User ${req.user._id} reported User ${userId}. Reason: ${reason || 'No reason provided'}`);

        // Also block the reported user for the reporter
        const companion = await Companion.findOne({
            $or: [
                { user1: req.user._id, user2: userId },
                { user1: userId, user2: req.user._id }
            ]
        });

        if (companion) {
            companion.isBlocked = true;
            companion.blockedBy = req.user._id;
            await companion.save();
        }

        return sendSuccess(res, 200, 'User reported successfully. Our team will review this report.');

    } catch (error) {
        console.error('❌ Report user error:', error.message);
        return sendError(res, 500, 'Server error while reporting user.');
    }
};

module.exports = { getSuggestions, sendRequest, respondToRequest, getRequests, getMyCompanions, blockUser, reportUser };
