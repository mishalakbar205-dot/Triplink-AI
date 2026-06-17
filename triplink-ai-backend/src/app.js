// app.js
// Sets up Express app with all middleware and routes

const express = require('express');
const cors = require('cors');

// Import all routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const weatherRoutes = require('./routes/weather.routes');
const recommendationRoutes = require('./routes/recommendation.routes');
const tripRoutes = require('./routes/trip.routes');
const emotionRoutes = require('./routes/emotion.routes');
const companionRoutes = require('./routes/companion.routes');
const diaryRoutes = require('./routes/diary.routes');
const routeRoutes = require('./routes/route.routes');
const notificationRoutes = require('./routes/notification.routes');
const adminRoutes = require('./routes/admin.routes');

// Import global error handler
const { globalErrorHandler } = require('./middleware/error.middleware');

const app = express();

// ── Middleware ──
app.use(cors());
// Allows React and Flutter to call this API

app.use(express.json());
// Parses incoming JSON request bodies

app.use(express.urlencoded({ extended: true }));
// Parses URL-encoded data

// ── API Routes ──
// All routes are versioned with /api/v1/
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/weather', weatherRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);
app.use('/api/v1/trips', tripRoutes);
app.use('/api/v1/emotion', emotionRoutes);
app.use('/api/v1/companions', companionRoutes);
app.use('/api/v1/diary', diaryRoutes);
app.use('/api/v1/routes', routeRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/admin', adminRoutes);

// ── Health Check Route ──
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🚀 TripLink AI Backend is Running!',
        version: '1.0.0',
        status: 'healthy'
    });
});

// ── 404 Handler ──
// If no route matches, return this error
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// ── Global Error Handler ──
// Catches any unhandled errors from controllers
// Must be the LAST middleware (after all routes)
app.use(globalErrorHandler);

module.exports = app;