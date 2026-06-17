// admin.controller.js
// Handles all admin-related operations

const User = require('../models/User');
const Trip = require('../models/Trip');
const { sendSuccess, sendError } = require('../utils/response.util');

// Get system statistics for the dashboard
exports.getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ isActive: true });
        const totalTrips = await Trip.countDocuments();
        
        // Basic analytics data for Recharts
        const usersByRole = [
            { name: 'Regular Users', value: await User.countDocuments({ role: 'user' }) },
            { name: 'Admins', value: await User.countDocuments({ role: 'admin' }) }
        ];

        const usersByStatus = [
            { name: 'Active', value: activeUsers },
            { name: 'Suspended', value: totalUsers - activeUsers }
        ];

        // Could add more complex aggregations like "trips per month" here if needed
        
        sendSuccess(res, 200, 'Dashboard stats fetched successfully', {
            totalUsers,
            activeUsers,
            totalTrips,
            usersByRole,
            usersByStatus
        });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        sendError(res, 500, 'Failed to fetch dashboard statistics.');
    }
};

// Get list of all users
exports.getAllUsers = async (req, res) => {
    try {
        // Exclude passwords
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        sendSuccess(res, 200, 'Users fetched successfully', users);
    } catch (error) {
        console.error('Error fetching users:', error);
        sendError(res, 500, 'Failed to fetch users.');
    }
};

// Suspend or Activate a user
exports.toggleUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id);
        
        if (!user) {
            return sendError(res, 404, 'User not found');
        }

        // Prevent admin from suspending themselves
        if (user._id.toString() === req.user._id.toString()) {
            return sendError(res, 400, 'You cannot suspend your own admin account');
        }

        user.isActive = !user.isActive;
        await user.save();

        const statusStr = user.isActive ? 'activated' : 'suspended';
        sendSuccess(res, 200, `User successfully ${statusStr}`, user);
    } catch (error) {
        console.error('Error toggling user status:', error);
        sendError(res, 500, 'Failed to toggle user status.');
    }
};
