const Notification = require('../models/Notification');
const CompanionRequest = require('../models/CompanionRequest');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/response.util');

// ─────────────────────────────────────────────
// GET /api/v1/notifications
// Fetch recent notifications for the logged-in user
// ─────────────────────────────────────────────
const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id;

        // --- LEGACY SYNC LOGIC ---
        // Ensure every pending companion request has a notification
        const pendingRequests = await CompanionRequest.find({ 
            receiverId: userId, 
            status: 'pending' 
        }).populate('senderId', 'name');

        for (const request of pendingRequests) {
            const existingNotif = await Notification.findOne({
                recipient: userId,
                sender: request.senderId._id,
                type: 'companion'
            });

            if (!existingNotif) {
                await createInternalNotification({
                    recipient: userId,
                    sender: request.senderId._id,
                    type: 'companion',
                    title: 'New Companion Request',
                    message: `${request.senderId.name} wants to join you in ${request.tripCity}!`,
                    link: '/chat'
                });
            }
        }

        // Fetch notifications after sync
        const notifications = await Notification.find({ recipient: userId })
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('sender', 'name profilePhoto');

        const unreadCount = await Notification.countDocuments({ 
            recipient: userId, 
            isRead: false 
        });

        return sendSuccess(res, 200, 'Notifications fetched successfully.', {
            notifications,
            unreadCount
        });
    } catch (err) {
        console.error('Error fetching notifications:', err);
        return sendError(res, 500, 'Failed to fetch notifications.');
    }
};

// ─────────────────────────────────────────────
// PATCH /api/v1/notifications/:id/read
// Mark a notification as read
// ─────────────────────────────────────────────
const markAsRead = async (req, res) => {
    try {
        const userId = req.user._id;
        const { id } = req.params;

        const notification = await Notification.findOneAndUpdate(
            { _id: id, recipient: userId },
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return sendError(res, 404, 'Notification not found.');
        }

        return sendSuccess(res, 200, 'Notification marked as read.', { notification });
    } catch (err) {
        console.error('Error marking notification as read:', err);
        return sendError(res, 500, 'Failed to update notification.');
    }
};

// ─────────────────────────────────────────────
// PATCH /api/v1/notifications/read-all
// Mark all notifications as read for the user
// ─────────────────────────────────────────────
const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user._id;

        await Notification.updateMany(
            { recipient: userId, isRead: false },
            { isRead: true }
        );

        return sendSuccess(res, 200, 'All notifications marked as read.');
    } catch (err) {
        console.error('Error marking all notifications as read:', err);
        return sendError(res, 500, 'Failed to update notifications.');
    }
};

/**
 * Internal Utility: createNotification
 * Used by other controllers to trigger alerts
 */
const createInternalNotification = async (data) => {
    try {
        const notification = new Notification(data);
        await notification.save();
        return notification;
    } catch (err) {
        console.error('Error creating internal notification:', err);
        return null;
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead,
    createInternalNotification
};
