// CompanionRequest.js
// MongoDB schema for companion connection requests
// Pending requests between users visiting the same city

const mongoose = require('mongoose');

const companionRequestSchema = new mongoose.Schema({

    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // User who sent the companion request
    },

    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // User who receives the companion request
    },

    tripCity: {
        type: String,
        required: true,
        trim: true
        // The city both users plan to visit
        // e.g. "Hunza", "Lahore", "Swat"
    },

    tripDates: {
        from: {
            type: Date,
            required: true
        },
        to: {
            type: Date,
            required: true
        }
        // Trip date range for matching
    },

    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected', 'blocked'],
        default: 'pending'
        // pending  = waiting for response
        // accepted = other user accepted
        // rejected = other user rejected
        // blocked  = user blocked
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('CompanionRequest', companionRequestSchema);
