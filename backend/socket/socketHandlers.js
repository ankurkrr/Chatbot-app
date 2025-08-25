const { Server } = require('socket.io');
const Message = require('../models/Message');
const Conversation = require('../models/Coversation');

function initializeSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN.split(','),
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Handle sending a new message
    socket.on('message:send', async ({ conversationId, content, sender }) => {
      try {
        const message = new Message({ conversationId, content, sender });
        await message.save();

        // Broadcast the new message to other users in the conversation
        io.to(conversationId).emit('message:new', message);
      } catch (error) {
        console.error('Error sending message:', error);
      }
    });

    // Handle typing indicators
    socket.on('typing:start', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('typing:start', { userId });
    });

    socket.on('typing:stop', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('typing:stop', { userId });
    });

    // Handle message read receipts
    socket.on('message:read', async ({ conversationId, messageId, userId }) => {
      try {
        const message = await Message.findById(messageId);
        if (message) {
          message.readBy.push(userId);
          await message.save();

          io.to(conversationId).emit('message:read', { messageId, userId });
        }
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    // Handle joining a conversation room
    socket.on('join:conversation', (conversationId) => {
      socket.join(conversationId);
      console.log(`User ${socket.id} joined conversation ${conversationId}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('A user disconnected:', socket.id);
    });
  });

  return io;
}

module.exports = initializeSocket;
