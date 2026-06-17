// diary.controller.js
// Handles digital travel diary CRUD operations
// Users can save trips, photos, notes, and tag companions
// All routes require authentication (JWT token)

const Diary = require('../models/Diary');
const { uploadImage } = require('../services/image.service');
const { sendSuccess, sendError } = require('../utils/response.util');

// ─────────────────────────────────────────────
// POST /api/v1/diary
// Create a new diary entry
// Body: { title, notes, photos, placesVisited, taggedCompanion, mood, visibility, tripId }
// ─────────────────────────────────────────────
const createDiary = async (req, res) => {
    try {
        const { title, notes, photos, placesVisited, taggedCompanion, mood, visibility, tripId } = req.body;

        const diary = await Diary.create({
            userId: req.user._id,
            tripId: tripId || null,
            title,
            notes: notes || '',
            photos: photos || [],
            placesVisited: placesVisited || [],
            taggedCompanion: taggedCompanion || null,
            mood: mood || 'neutral',
            visibility: visibility || 'private'
        });

        return sendSuccess(res, 201, 'Diary entry created successfully!', {
            diary: {
                id: diary._id,
                title: diary.title,
                mood: diary.mood,
                visibility: diary.visibility,
                createdAt: diary.createdAt
            }
        });

    } catch (error) {
        console.error('❌ Create diary error:', error.message);
        return sendError(res, 500, 'Server error while creating diary entry.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/diary
// Get all diary entries for the logged-in user
// ─────────────────────────────────────────────
const getDiaries = async (req, res) => {
    try {
        const diaries = await Diary.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .select('title mood visibility photos createdAt')
            .populate('tripId', 'city dateFrom dateTo');
        // Also show trip info if linked

        return sendSuccess(res, 200, 'Diaries fetched successfully.', {
            count: diaries.length,
            diaries
        });

    } catch (error) {
        console.error('❌ Get diaries error:', error.message);
        return sendError(res, 500, 'Server error while fetching diaries.');
    }
};

// ─────────────────────────────────────────────
// GET /api/v1/diary/:id
// Get a single diary entry by ID
// Supports public diary viewing by other users
// ─────────────────────────────────────────────
const getDiary = async (req, res) => {
    try {
        const { id } = req.params;

        const diary = await Diary.findById(id)
            .populate('tripId', 'city dateFrom dateTo status')
            .populate('placesVisited', 'name city category rating images')
            .populate('taggedCompanion', 'name profilePhoto')
            .populate('userId', 'name profilePhoto');

        if (!diary) {
            return sendError(res, 404, 'Diary entry not found.');
        }

        // Check visibility: private diaries can only be viewed by owner
        const isOwner = diary.userId._id.toString() === req.user._id.toString();
        if (diary.visibility === 'private' && !isOwner) {
            return sendError(res, 403, 'This diary is private.');
        }

        return sendSuccess(res, 200, 'Diary entry fetched successfully.', { diary });

    } catch (error) {
        console.error('❌ Get diary error:', error.message);
        return sendError(res, 500, 'Server error while fetching diary entry.');
    }
};

// ─────────────────────────────────────────────
// PUT /api/v1/diary/:id
// Update a diary entry (owner only)
// Body: any subset of { title, notes, photos, placesVisited, taggedCompanion, mood, visibility }
// ─────────────────────────────────────────────
const updateDiary = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, notes, photos, placesVisited, taggedCompanion, mood, visibility } = req.body;

        const diary = await Diary.findOne({
            _id: id,
            userId: req.user._id
            // Only owner can update
        });

        if (!diary) {
            return sendError(res, 404, 'Diary entry not found or you are not the owner.');
        }

        // Update only provided fields
        if (title !== undefined) diary.title = title;
        if (notes !== undefined) diary.notes = notes;
        if (photos !== undefined) diary.photos = photos;
        if (placesVisited !== undefined) diary.placesVisited = placesVisited;
        if (taggedCompanion !== undefined) diary.taggedCompanion = taggedCompanion;
        if (mood !== undefined) diary.mood = mood;
        if (visibility !== undefined) diary.visibility = visibility;

        await diary.save();

        return sendSuccess(res, 200, 'Diary entry updated successfully.', {
            diary: {
                id: diary._id,
                title: diary.title,
                mood: diary.mood,
                visibility: diary.visibility,
                updatedAt: diary.updatedAt
            }
        });

    } catch (error) {
        console.error('❌ Update diary error:', error.message);
        return sendError(res, 500, 'Server error while updating diary entry.');
    }
};

// ─────────────────────────────────────────────
// DELETE /api/v1/diary/:id
// Delete a diary entry (owner only)
// ─────────────────────────────────────────────
const deleteDiary = async (req, res) => {
    try {
        const { id } = req.params;

        const diary = await Diary.findOneAndDelete({
            _id: id,
            userId: req.user._id
            // Only owner can delete
        });

        if (!diary) {
            return sendError(res, 404, 'Diary entry not found or you are not the owner.');
        }

        return sendSuccess(res, 200, 'Diary entry deleted successfully.');

    } catch (error) {
        console.error('❌ Delete diary error:', error.message);
        return sendError(res, 500, 'Server error while deleting diary entry.');
    }
};

/**
 * ─────────────────────────────────────────────
 * POST /api/v1/diary/upload
 * Handle multiple image uploads for a diary entry
 * ─────────────────────────────────────────────
 */
const uploadDiaryPhotos = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return sendError(res, 400, 'Please upload at least one image file (photos).');
        }

        console.log(`📸 Uploading ${req.files.length} photos to Cloudinary...`);

        // Upload all files in parallel
        const uploadPromises = req.files.map(file => uploadImage(file.buffer, 'diaries'));
        const photoUrls = await Promise.all(uploadPromises);

        return sendSuccess(res, 201, 'Photos uploaded successfully!', {
            photos: photoUrls
        });

    } catch (error) {
        console.error('❌ Upload diary photos error:', error.message);
        return sendError(res, 500, 'Server error while uploading photos.');
    }
};

module.exports = { createDiary, getDiaries, getDiary, updateDiary, deleteDiary, uploadDiaryPhotos };
