// Diary.js
// MongoDB schema for digital travel diary entries
// Users save trips, photos, notes, and tag companions

const mongoose = require('mongoose');

const diarySchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // Links diary entry to the user who created it
    },

    tripId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trip',
        default: null
        // Links diary to a specific trip (optional)
    },

    title: {
        type: String,
        required: [true, 'Diary title is required'],
        trim: true
        // e.g. "My Hunza Valley Trip", "Lahore Food Tour"
    },

    notes: {
        type: String,
        default: ''
        // User's personal notes about the trip
    },

    photos: {
        type: [String],
        default: []
        // Array of photo URLs uploaded by user
    },

    placesVisited: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Place',
        default: []
        // Array of Place IDs the user visited
    },

    taggedCompanion: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
        // Companion user tagged in this diary entry
    },

    mood: {
        type: String,
        default: 'neutral'
        // Mood during the trip
        // e.g. "happy", "excited", "relaxed", "adventurous"
    },

    visibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'private'
        // 'public' = other users can see this diary
        // 'private' = only the owner can see
    }

}, {
    timestamps: true
    // createdAt = when diary entry was saved
    // updatedAt = when it was last edited
});

module.exports = mongoose.model('Diary', diarySchema);
