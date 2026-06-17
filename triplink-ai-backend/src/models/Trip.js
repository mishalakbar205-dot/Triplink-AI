// Trip.js
// MongoDB schema for trip details and itinerary
// Created when user plans a trip to a city

const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // The user who created this trip
    },

    city: {
        type: String,
        required: [true, 'City is required'],
        trim: true
        // e.g. "Lahore", "Hunza", "Swat"
    },

    dateFrom: {
        type: Date,
        required: [true, 'Start date is required']
        // Trip start date
    },

    dateTo: {
        type: Date,
        required: [true, 'End date is required']
        // Trip end date
    },

    numberOfPeople: {
        type: Number,
        required: true,
        default: 1,
        min: 1
        // How many people traveling
    },

    emotion: {
        type: String,
        default: 'neutral'
        // Detected emotion from user input via DistilBERT
        // e.g. "excited", "relaxed", "happy", "adventurous"
    },

    weather: {
        type: String,
        default: null
        // Weather condition at time of planning
        // e.g. "sunny", "rainy", "cloudy"
    },

    timeOfDay: {
        type: String,
        default: null
        // Time of day when trip was planned
        // e.g. "morning", "afternoon", "evening"
    },

    itinerary: [
        {
            day: {
                type: Number,
                required: true
                // Day number (1, 2, 3, ...)
            },
            timeSlot: {
                type: String,
                enum: ['morning', 'afternoon', 'evening'],
                required: true
                // Time slot for this activity
            },
            placeId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Place',
                required: true
                // Which place to visit in this slot
            }
        }
    ],

    status: {
        type: String,
        enum: ['upcoming', 'ongoing', 'completed'],
        default: 'upcoming'
        // upcoming   = trip hasn't started yet
        // ongoing    = currently on the trip
        // completed  = trip is finished
    },
    isSaved: {
        type: Boolean,
        default: false
        // Whether the user has pinned this trip to their profile collection
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Trip', tripSchema);
