import jwt from 'jsonwebtoken';

export function attachSocket(io) {
  io.on('connection', (socket) => {
    socket.on('typing:stop', ({ to, conversationId }) => {
      if (!to || !conversationId) return;
      io.to(`user:${to}`).emit('typing:stop', { from: socket.user.id, conversationId });
    });

    socket.on('message:read', async ({ conversationId, from }) => {
      try {
        if (!conversationId || !from) return;
        // mark messages from `from` to current user as read
        const filter = { conversation: conversationId, sender: from, receiver: socket.user.id, status: { $in: ['sent', 'delivered'] } };
        const now = new Date();
        const res = await Message.updateMany(filter, { $set: { status: 'read', readAt: now } });

        // zero unread for this user in conversation
        const conv = await Conversation.findById(conversationId);
        if (conv) {
          const uc = new Map(conv.unreadCounts);
          uc.set(socket.user.id.toString(), 0);
          conv.unreadCounts = uc;
          await conv.save();
        }

        // notify both sides
        io.to(`user:${socket.user.id}`).emit('message:read', { conversationId, by: socket.user.id, count: res.modifiedCount });
        io.to(`user:${from}`).emit('message:read', { conversationId, by: socket.user.id, count: res.modifiedCount });
      } catch (e) {
        console.error('message:read error', e);
      }
    });

    socket.on('disconnect', async () => {
      removePresence(socket.user.id, socket.id);
      if (!isOnline(socket.user.id)) {
        await User.findByIdAndUpdate(socket.user.id, { online: false, lastSeen: new Date() });
      }
    });
  });
}