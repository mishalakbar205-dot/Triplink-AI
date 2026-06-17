// admin.routes.js
// Routes for administrative actions

const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../middleware/auth.middleware');
const adminController = require('../controllers/admin.controller');

// All routes below require login AND admin role
router.use(protect);
router.use(isAdmin);

// Dashboard Statistics
router.get('/stats', adminController.getDashboardStats);

// User Management
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/toggle-status', adminController.toggleUserStatus);

module.exports = router;
