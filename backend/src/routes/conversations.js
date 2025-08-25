import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';


const router = Router();


// Get messages for a conversation (with pagination)
router.get('/:id/messages', authRequired, async (req, res) => {
const { id } = req.params;
const { limit = 30, before } = req.query;
const me = req.user.id;


const conv = await Conversation.findById(id);
if (!conv) return res.status(404).json({ error: 'Conversation not found' });
const isParticipant = conv.participants.map(p => p.toString()).includes(me.toString());
if (!isParticipant) return res.status(403).json({ error: 'Forbidden' });


const filter = { conversation: id };
if (before) filter.createdAt = { $lt: new Date(before) };


const msgs = await Message.find(filter).sort({ createdAt: -1 }).limit(Number(limit));
res.json(msgs.map(m => ({
id: m._id, conversation: m.conversation, sender: m.sender, receiver: m.receiver,
body: m.body, status: m.status, createdAt: m.createdAt, deliveredAt: m.deliveredAt, readAt: m.readAt
})));
});


export default router;