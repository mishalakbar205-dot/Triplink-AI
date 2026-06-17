// Preference.js
// MongoDB schema for user interests and travel preferences
// Set during onboarding (Screen 1 + Screen 2)

const mongoose = require('mongoose');

const preferenceSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
        // Each user has exactly ONE preference document
    },

    // ── Screen 1: Select Interests ──
    interests: {
        type: [String],
        enum: ['nature', 'food', 'adventure', 'culture', 'shopping', 'nightlife', 'religious', 'photography', 'wellness'],
        default: []
        // User picks from these categories
        // Used by TF-IDF content-based filtering
    },

    // ── Screen 2: Travel Preferences ──
    budgetType: {
        type: String,
        enum: ['normal', 'midRange', 'luxury', 'budget_friendly', 'mid_range'],
        default: 'normal'
        // Budget preference for trip planning
    },

    travelType: {
        type: String,
        enum: ['solo', 'couple', 'family', 'group'],
        default: 'solo'
        // Helps recommend appropriate destinations
    },

    transportPreference: {
        type: String,
        enum: ['public', 'private', 'any', 'public_transport', 'private_car', 'any_flexible'],
        default: 'any'
        // Used for route suggestions
    }

}, {
    timestamps: true
    // createdAt and updatedAt added automatically
});

module.exports = mongoose.model('Preference', preferenceSchema);
