import { io } from 'socket.io-client';

const URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class SocketService {
    socket = null;

    connect() {
        if (!this.socket) {
            const token = localStorage.getItem('triplink_token');
            this.socket = io(URL, {
                auth: { token },
                autoConnect: false
            });
        }
        
        if (!this.socket.connected) {
            this.socket.connect();
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    joinChat(companionId) {
        if (this.socket) {
            this.socket.emit('joinChat', companionId);
        }
    }

    getHistory(companionId, page = 1) {
        if (this.socket) {
            this.socket.emit('getHistory', { companionId, page });
        }
    }

    sendMessage(companionId, receiverId, message) {
        if (this.socket) {
            this.socket.emit('sendMessage', { companionId, receiverId, message });
        }
    }

    onChatHistory(callback) {
        if (this.socket) {
            this.socket.on('chatHistory', callback);
        }
    }

    onNewMessage(callback) {
        if (this.socket) {
            this.socket.on('newMessage', callback);
        }
    }

    onError(callback) {
        if (this.socket) {
            this.socket.on('error', callback);
        }
    }

    off(event) {
        if (this.socket) {
            this.socket.off(event);
        }
    }
}

const socketService = new SocketService();
export default socketService;
