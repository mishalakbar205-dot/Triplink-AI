// server.js
// Entry point of the entire backend
// Starts the server

require('./config/env');
// Load and validate environment variables first

const connectDB = require('./config/db');
const app = require('./app');
const http = require('http');
const { Server } = require('socket.io');
const setupChatSockets = require('./sockets/chat.socket');

const PORT = process.env.PORT || 5000;

// Create raw HTTP server from Express app
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
    cors: { origin: '*' }
});

// Pass the io instance to our socket handlers
setupChatSockets(io);

// Connect to MongoDB first, then start server
connectDB().then(() => {
    server.listen(PORT, () => {
        console.log('');
        console.log('🚀 ================================');
        console.log(`🚀  TripLink AI Backend Started`);
        console.log(`🚀  Port: ${PORT}`);
        console.log(`🚀  Mode: ${process.env.NODE_ENV}`);
        console.log('🚀 ================================');
        console.log('');
    });
});

// Graceful Shutdown: Release port 5000 cleanly on exit
const gracefulShutdown = (signal) => {
    console.log(`\n⚡ ${signal} received. Shutting down gracefully...`);
    server.close(() => {
        console.log('✅ HTTP server closed. Port released.');
        const mongoose = require('mongoose');
        mongoose.connection.close(false).then(() => {
            console.log('✅ MongoDB connection closed.');
            process.exit(0);
        });
    });
    // Force kill after 5 seconds if graceful shutdown hangs
    setTimeout(() => {
        console.error('⚠️ Forced shutdown after timeout.');
        process.exit(1);
    }, 5000);
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));   // Ctrl+C
process.on('SIGTERM', () => gracefulShutdown('SIGTERM')); // Kill command