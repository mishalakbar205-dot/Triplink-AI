// Companion.js
// MongoDB schema for connected companion pairs
// Created after a CompanionRequest is accepted

const mongoose = require('mongoose');

const companionSchema = new mongoose.Schema({

    user1: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // First user in the companion pair
    },

    user2: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // Second user in the companion pair
    },

    sharedCity: {
        type: String,
        required: true,
        trim: true
        // The city both users plan to visit
        // e.g. "Hunza", "Swat", "Lahore"
    },

    connectedAt: {
        type: Date,
        default: Date.now
        // When the companion connection was established
    },

    isBlocked: {
        type: Boolean,
        default: false
        // true if one user blocked the other
    },

    blockedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
        // ID of user who blocked (null if not blocked)
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Companion', companionSchema);
