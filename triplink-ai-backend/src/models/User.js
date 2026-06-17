// User.js
// MongoDB schema for users

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
        // trim removes extra spaces
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        // always store email in lowercase
        trim: true
    },

    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 6
    },

    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },

    isVerified: {
        type: Boolean,
        default: false
        // becomes true after OTP verification
    },

    otp: {
        type: String,
        default: null
    },

    otpExpiry: {
        type: Date,
        default: null
    },

    profileCompleted: {
        type: Boolean,
        default: false
        // becomes true after filling preferences
    },

    profilePhoto: {
        type: String,
        default: null
        // URL of profile photo
    },

    isActive: {
        type: Boolean,
        default: true
        // false if user is blocked
    },

    bio: {
        type: String,
        maxlength: 500,
        default: 'Passionate traveler exploring the world.'
    },

    location: {
        type: String,
        default: 'Pakistan'
    },

    website: {
        type: String,
        default: ''
    },

    coverImage: {
        type: String,
        default: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2000&auto=format&fit=crop'
    },
    
    visitedPlaces: {
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Place' }],
        default: []
    }

}, {
    timestamps: true
    // automatically adds createdAt and updatedAt fields
});

module.exports = mongoose.model('User', userSchema);