const Chat = require('../models/Chat');
const Companion = require('../models/Companion');
const User = require('../models/User');
const { verifyToken } = require('../services/token.service');
const { createInternalNotification } = require('../controllers/notification.controller');

const setupChatSockets = (io) => {
    // 1. Authentication Middleware for WebSockets
    // Requires frontend to connect like: io("url", { auth: { token: "..." } })
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }

            const decoded = verifyToken(token);
            if (!decoded) {
                return next(new Error('Authentication error: Invalid token'));
            }

            const user = await User.findById(decoded.userId).select('-password');
            if (!user) {
                return next(new Error('Authentication error: User not found'));
            }

            // Attach user to socket instance
            socket.user = user;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    // 2. Connection Logic
    io.on('connection', (socket) => {
        console.log(`🔌 User Connected: ${socket.user.name} (${socket.id})`);

        // Join a specific chat room defined by companion connection ID
        socket.on('joinChat', async (companionId) => {
            if (!companionId) return;
            
            // Verify this connection exists and the user is part of it
            const companion = await Companion.findById(companionId);
            if (!companion) {
                return socket.emit('error', { message: 'Companion connection not found.' });
            }

            const isUser1 = companion.user1.toString() === socket.user._id.toString();
            const isUser2 = companion.user2.toString() === socket.user._id.toString();

            if (!isUser1 && !isUser2) {
                return socket.emit('error', { message: 'You are not part of this companion connection.' });
            }

            if (companion.isBlocked) {
                return socket.emit('error', { message: 'This connection is blocked.' });
            }

            socket.join(companionId);
            console.log(`🚪 ${socket.user.name} joined room: ${companionId}`);
        });

        // Handle sending a message
        socket.on('sendMessage', async (data) => {
            try {
                const { companionId, receiverId, message } = data;

                if (!message || message.trim().length === 0) {
                    return socket.emit('error', { message: 'Message cannot be empty.' });
                }

                // 1. Save message to DB
                const chatMessage = await Chat.create({
                    senderId: socket.user._id,
                    receiverId: receiverId,
                    message: message.trim(),
                    isRead: false
                });

                // 2. Emit to room (Real-time update)
                io.to(companionId).emit('newMessage', {
                    id: chatMessage._id,
                    senderId: chatMessage.senderId,
                    receiverId: chatMessage.receiverId,
                    message: chatMessage.message,
                    isRead: chatMessage.isRead,
                    createdAt: chatMessage.createdAt
                });

                // 3. Persistent Notification (if receiver is not in room)
                // Fetch all sockets in the current chat room
                const socketsInRoom = await io.in(companionId).fetchSockets();
                const isReceiverInRoom = socketsInRoom.some(s => s.user._id.toString() === receiverId.toString());

                if (!isReceiverInRoom) {
                    await createInternalNotification({
                        recipient: receiverId,
                        sender: socket.user._id,
                        type: 'message',
                        title: `New message from ${socket.user.name}`,
                        message: message.length > 50 ? `${message.substring(0, 47)}...` : message,
                        link: '/chat'
                    });
                }
            } catch (err) {
                console.error('❌ Send message error:', err.message);
                socket.emit('error', { message: 'Server error sending message.' });
            }
        });

        // Handle getting initial chat history when entering a room
        socket.on('getHistory', async (data) => {
            try {
                const { companionId, page = 1, limit = 50 } = data;
                if (!companionId) return;

                const skip = (page - 1) * limit;

                const companion = await Companion.findById(companionId);
                if (!companion) return;

                const otherUserId = companion.user1.toString() === socket.user._id.toString() 
                    ? companion.user2 
                    : companion.user1;

                // Mark unread messages as read
                await Chat.updateMany(
                    { senderId: otherUserId, receiverId: socket.user._id, isRead: false },
                    { isRead: true }
                );

                const messages = await Chat.find({
                    $or: [
                        { senderId: socket.user._id, receiverId: otherUserId },
                        { senderId: otherUserId, receiverId: socket.user._id }
                    ]
                })
                .sort({ createdAt: 1 })
                .skip(skip)
                .limit(limit)
                .select('senderId receiverId message isRead createdAt');

                // Send the history directly back ONLY to the person who requested it
                socket.emit('chatHistory', {
                    page,
                    messages
                });

            } catch (err) {
                console.error('❌ Fetch history error:', err.message);
            }
        });

        // Disconnect
        socket.on('disconnect', () => {
            console.log(`🔌 User Disconnected: ${socket.user.name} (${socket.id})`);
        });
    });
};

module.exports = setupChatSockets;
