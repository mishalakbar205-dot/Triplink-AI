// Place.js
// MongoDB schema for tourist places (local + Google fetched)
// Used by recommendation engine and search features

const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, 'Place name is required'],
        trim: true
        // e.g. "Badshahi Mosque", "Hunza Valley", "Faisal Mosque"
    },

    city: {
        type: String,
        required: [true, 'City is required'],
        trim: true
        // e.g. "Lahore", "Hunza", "Islamabad"
    },

    province: {
        type: String,
        required: false, // Make optional for dynamic results
        enum: ['Punjab', 'Sindh', 'KPK', 'Balochistan', 'Gilgit-Baltistan', 'AJK', 'ICT', 'Unknown'],
        default: 'Unknown'
    },

    category: {
        type: String,
        required: true,
        enum: ['historical', 'nature', 'religious', 'food', 'adventure', 'cultural', 'entertainment', 'shopping', 'other']
    },

    tags: {
        type: [String],
        default: []
    },

    description: {
        type: String,
        required: false, // Make optional for dynamic results
        default: 'Tourist destination found via community data.'
    },

    rating: {
        type: Number,
        default: 4.0,
        min: 0,
        max: 5
    },

    totalReviews: {
        type: Number,
        default: 1
    },

    images: {
        type: [String],
        default: []
    },

    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        }
    },

    bestTime: {
        type: [String],
        default: []
    },

    openingHours: {
        openNow: { type: Boolean, default: null },
        periods: { type: Array, default: [] },
        weekdayDescriptions: { type: [String], default: [] }
    },

    isActive: {
        type: Boolean,
        default: true
    },

    google_place_id: {
        type: String,
        default: null
    },

    source: {
        type: String,
        enum: ['local', 'google', 'overpass'],
        default: 'local'
    }

}, {
    timestamps: true
});

placeSchema.index({ 'location': '2dsphere' });

module.exports = mongoose.model('Place', placeSchema);
