// user.controller.js
// Handles user profile and onboarding logic
// All routes require authentication (JWT token)

const User = require('../models/User');
const Preference = require('../models/Preference');
const Trip = require('../models/Trip');
const Diary = require('../models/Diary');
const Companion = require('../models/Companion');
const bcrypt = require('bcryptjs');
const { uploadImage, deleteImage } = require('../services/image.service');
const { sendSuccess, sendError } = require('../utils/response.util');
const { createInternalNotification } = require('./notification.controller');

// ─────────────────────────────────────────────
// GET /api/v1/user/profile
// Returns the logged-in user's profile info with live stats
// ─────────────────────────────────────────────
const getProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1. Fetch user data (basic info + new fields)
        const user = await User.findById(userId).select('-password -otp -otpExpiry');
        if (!user) return sendError(res, 404, 'User not found.');

        // 2. Fetch preferences
        const preferences = await Preference.findOne({ userId });

        // 3. Calculate LIVE stats for FYP Premium Experience
        const [tripsCount, diariesCount, companionsCount] = await Promise.all([
            Trip.countDocuments({ userId }),
            Diary.countDocuments({ userId }),
            Companion.countDocuments({ $or: [{ user1: userId }, { user2: userId }] })
        ]);

        return sendSuccess(res, 200, 'Profile fetched successfully.', {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profilePhoto: user.profilePhoto,
                coverImage: user.coverImage,
                bio: user.bio,
                location: user.location,
                website: user.website,
                profileCompleted: user.profileCompleted,
                createdAt: user.createdAt,
                visitedPlaces: user.visitedPlaces || []
            },
            preferences: preferences ? {
                interests: preferences.interests,
                budgetType: preferences.budgetType,
                travelType: preferences.travelType,
                transportPreference: preferences.transportPreference
            } : null,
            stats: {
                trips: tripsCount,
                diaries: diariesCount,
                companions: companionsCount,
                visitedCount: user.visitedPlaces ? user.visitedPlaces.length : 0
            }
        });

    } catch (error) {
        console.error('❌ Get profile error:', error.message);
        return sendError(res, 500, 'Server error while fetching profile.');
    }
};

// ─────────────────────────────────────────────
// PUT /api/v1/user/profile
// Updates the logged-in user's profile info
// ─────────────────────────────────────────────
const updateProfile = async (req, res) => {
    try {
        const { name, bio, location, website, coverImage, profilePhoto } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (bio !== undefined) updateData.bio = bio;
        if (location !== undefined) updateData.location = location;
        if (website !== undefined) updateData.website = website;
        if (coverImage) updateData.coverImage = coverImage;
        if (profilePhoto) updateData.profilePhoto = profilePhoto;

        if (Object.keys(updateData).length === 0) {
            return sendError(res, 400, 'Please provide at least one field to update.');
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password -otp -otpExpiry');

        return sendSuccess(res, 200, 'Profile updated successfully.', {
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                bio: updatedUser.bio,
                location: updatedUser.location,
                website: updatedUser.website,
                profilePhoto: updatedUser.profilePhoto,
                coverImage: updatedUser.coverImage,
                profileCompleted: updatedUser.profileCompleted
            }
        });

    } catch (error) {
        console.error('❌ Update profile error:', error.message);
        return sendError(res, 500, 'Server error while updating profile.');
    }
};

// ─────────────────────────────────────────────
// POST /api/v1/user/onboarding
// Saves user's interests and travel preferences
// This is the onboarding flow (Screen 1 + Screen 2)
// ─────────────────────────────────────────────
const saveOnboarding = async (req, res) => {
    try {
        const { interests, budgetType, travelType, transportPreference } = req.body;
        // Screen 1: interests (array of strings)
        // Screen 2: budgetType, travelType, transportPreference

        // Check if preferences already exist for this user
        let preferences = await Preference.findOne({ userId: req.user._id });

        if (preferences) {
            // Update existing preferences
            preferences.interests = interests || preferences.interests;
            preferences.budgetType = budgetType || preferences.budgetType;
            preferences.travelType = travelType || preferences.travelType;
            preferences.transportPreference = transportPreference || preferences.transportPreference;
            await preferences.save();
        } else {
            // Create new preferences document
            preferences = await Preference.create({
                userId: req.user._id,
                interests: interests || [],
                budgetType: budgetType || 'normal',
                travelType: travelType || 'solo',
                transportPreference: transportPreference || 'any'
            });
        }

        // Mark user's profile as completed
        await User.findByIdAndUpdate(req.user._id, { profileCompleted: true });

        return sendSuccess(res, 200, 'Onboarding completed successfully!', {
            preferences: {
                interests: preferences.interests,
                budgetType: preferences.budgetType,
                travelType: preferences.travelType,
                transportPreference: preferences.transportPreference
            },
            profileCompleted: true
        });

    } catch (error) {
        console.error('❌ Onboarding error:', error.message);
        return sendError(res, 500, 'Server error during onboarding.');
    }
};

/**
 * ─────────────────────────────────────────────
 * PATCH /api/v1/user/profile-photo
 * Uploads a profile picture to Cloudinary and updates user profile
 * ─────────────────────────────────────────────
 */
const updateProfilePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return sendError(res, 400, 'Please upload an image file (photo).');
        }

        // 1. Fetch current user to check for old photo
        const user = await User.findById(req.user._id);
        const oldPhotoUrl = user.profilePhoto;

        // 2. Upload new photo to Cloudinary
        // folder: 'profiles'
        const photoUrl = await uploadImage(req.file.buffer, 'profiles');

        // 3. Update user in database
        user.profilePhoto = photoUrl;
        await user.save();

        // 4. Delete old photo from Cloudinary (clean up)
        // We do this after saving new one to ensure success first
        if (oldPhotoUrl && oldPhotoUrl.includes('cloudinary')) {
            await deleteImage(oldPhotoUrl);
        }

        return sendSuccess(res, 200, 'Profile photo updated successfully!', {
            profilePhoto: photoUrl
        });

    } catch (error) {
        console.error('❌ Update profile photo error:', error.message);
        return sendError(res, 500, 'Server error while uploading profile photo.');
    }
};

/**
 * ─────────────────────────────────────────────
 * PATCH /api/v1/user/change-password
 * Updates the logged-in user's password securely
 * ─────────────────────────────────────────────
 */
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(req.user._id);
        if (!user) {
            return sendError(res, 404, 'User not found.');
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return sendError(res, 401, 'Incorrect current password.');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        return sendSuccess(res, 200, 'Password changed successfully!');

    } catch (error) {
        console.error('❌ Change password error:', error.message);
        return sendError(res, 500, 'Server error while changing password.');
    }
};

/**
 * ─────────────────────────────────────────────
 * GET /api/v1/user/profile/:id
 * Returns public profile info for ANY user
 * ─────────────────────────────────────────────
 */
const getPublicProfile = async (req, res) => {
    try {
        const userId = req.params.id;

        // 1. Fetch user data (public info only)
        const user = await User.findById(userId).select('name profilePhoto bio location website createdAt visitedPlaces');
        if (!user) return sendError(res, 404, 'User not found.');

        // 2. Fetch preferences
        const preferences = await Preference.findOne({ userId });

        // 3. Calculate stats
        const [tripsCount, diariesCount, companionsCount] = await Promise.all([
            Trip.countDocuments({ userId }),
            Diary.countDocuments({ userId }),
            Companion.countDocuments({ $or: [{ user1: userId }, { user2: userId }] })
        ]);

        return sendSuccess(res, 200, 'Public profile fetched.', {
            user: {
                id: user._id,
                name: user.name,
                profilePhoto: user.profilePhoto,
                bio: user.bio,
                location: user.location,
                website: user.website,
                createdAt: user.createdAt
            },
            preferences: preferences ? {
                interests: preferences.interests,
                budgetType: preferences.budgetType,
                travelType: preferences.travelType,
                transportPreference: preferences.transportPreference
            } : null,
            stats: {
                trips: tripsCount,
                diaries: diariesCount,
                companions: companionsCount,
                visitedCount: user.visitedPlaces ? user.visitedPlaces.length : 0
            }
        });

    } catch (error) {
        console.error('❌ Get public profile error:', error.message);
        return sendError(res, 500, 'Server error while fetching profile.');
    }
};

/**
 * ─────────────────────────────────────────────
 * PATCH /api/v1/user/visited/:placeId
 * Toggles a place in the user's visited list
 * ─────────────────────────────────────────────
 */
const toggleVisitedPlace = async (req, res) => {
    try {
        const { placeId } = req.params;
        const user = await User.findById(req.user._id);

        if (!user) return sendError(res, 404, 'User not found.');

        // Convert stored ObjectIds to strings for comparison
        const visitedIds = user.visitedPlaces.map(id => id.toString());
        const index = visitedIds.indexOf(placeId);

        let isVisited = false;
        if (index > -1) {
            // Remove if already visited
            user.visitedPlaces.splice(index, 1);
            isVisited = false;
        } else {
            // Add if not visited
            user.visitedPlaces.push(placeId);
            isVisited = true;
        }

        await user.save();

        // Milestone Notification (Every 5 places)
        if (isVisited && user.visitedPlaces.length > 0 && user.visitedPlaces.length % 5 === 0) {
            await createInternalNotification({
                recipient: req.user._id,
                type: 'milestone',
                title: 'Travel Milestone Reached! 🏆',
                message: `Amazing! You've officially explored ${user.visitedPlaces.length} places. Keep the adventure going!`,
                link: '/profile'
            });
        }

        return sendSuccess(res, 200, isVisited ? 'Place marked as visited!' : 'Place removed from visited.', {
            isVisited,
            visitedCount: user.visitedPlaces.length
        });

    } catch (error) {
        console.error('❌ Toggle visited error:', error.message);
        return sendError(res, 500, 'Server error while updating visited status.');
    }
};

module.exports = { getProfile, updateProfile, saveOnboarding, updateProfilePhoto, changePassword, getPublicProfile, toggleVisitedPlace };
