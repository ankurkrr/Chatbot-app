const express = require('express');
const router = express.Router();
const Conversation = require('../models/Coversation');
const authMiddleware = require('../middleware/auth');

// Get all conversations for a user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user.id }).populate('lastMessage');
    res.status(200).json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch conversations' });
  }
});

// Create a new conversation
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { participants } = req.body;
    const conversation = new Conversation({ participants });
    await conversation.save();
    res.status(201).json({ success: true, conversation });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create conversation' });
  }
});

// Delete a conversation
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    await Conversation.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: 'Conversation deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete conversation' });
  }
});

module.exports = router;
