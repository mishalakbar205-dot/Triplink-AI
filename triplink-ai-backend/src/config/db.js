// db.js
// This file connects our app to MongoDB Atlas

const mongoose = require('mongoose');

const dns = require('dns');

// Force Node.js to use Google DNS for SRV lookups (fixes Pakistani ISP DNS blocks)
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

const connectDB = async () => {
    try {
        // mongoose.connect() establishes connection
        // process.env.MONGODB_URI reads from .env file
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            family: 4, // Force IPv4 (prevents IPv6 timeouts)
            serverSelectionTimeoutMS: 30000, // 30s to find a server (better for slow internet)
            connectTimeoutMS: 30000, // 30s to establish connection
            socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        console.error('⚠️ Retrying in 5 seconds...');
        
        // Instead of completely crashing, let nodemon/PM2 handle it or delay exit
        setTimeout(() => {
            process.exit(1);
        }, 5000);
    }
};

module.exports = connectDB;