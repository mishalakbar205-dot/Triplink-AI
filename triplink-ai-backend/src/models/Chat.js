// Chat.js
// MongoDB schema for messages between companions
// Chat opens only after companion request is accepted

const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({

    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // User who sent the message
    },

    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
        // User who receives the message
    },

    message: {
        type: String,
        required: [true, 'Message cannot be empty'],
        trim: true
        // The actual message text
    },

    isRead: {
        type: Boolean,
        default: false
        // true after receiver has read the message
    }

}, {
    timestamps: true
    // createdAt = when message was sent
});

module.exports = mongoose.model('Chat', chatSchema);
