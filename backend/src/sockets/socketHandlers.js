const User = require('../models/User');
const { sendMessage, markAsDelivered, markAsRead } = require('../../controllers/messageController');

// Store active users and their typing status
const activeUsers = new Map();
const typingUsers = new Map();

const handleConnection = (io, socket) => {
  console.log(`User connected: ${socket.user.username}`);

  // Update user online status and socket ID
  const updateUserStatus = async (isOnline) => {
    try {
      await User.findByIdAndUpdate(socket.userId, {
        isOnline,
        lastSeen: new Date(),
        socketId: isOnline ? socket.id : null
      });

      // Store in memory for quick access
      if (isOnline) {
        activeUsers.set(socket.userId, socket.id);
      } else {
        activeUsers.delete(socket.userId);
      }

      // Broadcast user status to all connected users
      socket.broadcast.emit('user:status', {
        userId: socket.userId,
        isOnline,
        lastSeen: new Date()
      });
    } catch (error) {
      console.error('Update user status error:', error);
    }
  };

  // Set user as online
  updateUserStatus(true);

  // Handle sending messages
  socket.on('message:send', async (data) => {
    try {
      const { recipientId, content } = data;

      if (!recipientId || !content?.trim()) {
        socket.emit('error', { message: 'Recipient ID and content are required' });
        return;
      }

      // Send message and save to database
      const message = await sendMessage(socket.userId, recipientId, content.trim());

      // Send to sender (confirmation)
      socket.emit('message:sent', {
        tempId: data.tempId, // For frontend to match with local message
        message
      });

      // Send to recipient if online
      const recipientSocketId = activeUsers.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('message:new', message);
        
        // Mark as delivered immediately if recipient is online
        await markAsDelivered(message._id);
        
        // Notify sender about delivery
        socket.emit('message:delivered', {
          messageId: message._id,
          deliveredAt: new Date()
        });
      }

    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Handle typing indicators
  socket.on('typing:start', ({ recipientId }) => {
    if (recipientId) {
      typingUsers.set(`${socket.userId}-${recipientId}`, true);
      socket.to(recipientId).emit('typing:start', { senderId: socket.userId });
    }
  });

  socket.on('typing:stop', ({ recipientId }) => {
    if (recipientId) {
      typingUsers.delete(`${socket.userId}-${recipientId}`);
      socket.to(recipientId).emit('typing:stop', { senderId: socket.userId });
    }
  });

  // Handle message read receipts
  socket.on('message:read', async ({ conversationId }) => {
    try {
      await markAsRead({ params: { conversationId }, user: { _id: socket.userId } });
      socket.to(conversationId).emit('message:read', { conversationId, readerId: socket.userId });
    } catch (error) {
      console.error('Message read error:', error);
    }
  });

  // Handle message delivery confirmation
  socket.on('message:delivered', async (data) => {
    try {
      const { messageId, senderId } = data;

      if (!messageId) return;

      await markAsDelivered(messageId);

      // Notify sender
      const senderSocketId = activeUsers.get(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit('message:delivered', {
          messageId,
          deliveredAt: new Date()
        });
      }
    } catch (error) {
      console.error('Mark delivered error:', error);
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.user.username}`);
    
    // Set user as offline
    updateUserStatus(false);

    // Clean up typing status
    for (const [key] of typingUsers) {
      if (key.startsWith(socket.userId)) {
        typingUsers.delete(key);
      }
    }
  });
};

// Clean up old typing indicators (run periodically)
setInterval(() => {
  const now = Date.now();
  for (const [key, timestamp] of typingUsers) {
    if (now - timestamp > 10000) { // 10 seconds timeout
      typingUsers.delete(key);
    }
  }
}, 5001); // Updated port to 5001

module.exports = { handleConnection };