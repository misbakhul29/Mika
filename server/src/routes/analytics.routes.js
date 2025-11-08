const express = require('express');
const Bot = require('../models/Bot.model');
const Conversation = require('../models/Conversation.model');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Get bot analytics
router.get('/:botId', protect, async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.botId, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Get conversations count
    const totalConversations = await Conversation.countDocuments({ botId: bot._id });
    const activeConversations = await Conversation.countDocuments({ 
      botId: bot._id, 
      isActive: true 
    });

    // Get messages stats
    const conversations = await Conversation.find({ botId: bot._id });
    let totalMessages = 0;
    let totalTokens = 0;

    conversations.forEach(conv => {
      totalMessages += conv.messages.length;
      conv.messages.forEach(msg => {
        totalTokens += msg.tokens || 0;
      });
    });

    // Get recent conversations
    const recentConversations = await Conversation.find({ botId: bot._id })
      .sort('-lastActivity')
      .limit(10)
      .select('sessionId messages metadata createdAt lastActivity');

    // Calculate average response time (simplified)
    const avgMessagesPerConversation = totalConversations > 0 
      ? (totalMessages / totalConversations).toFixed(2) 
      : 0;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalConversations,
          activeConversations,
          totalMessages,
          totalTokens,
          avgMessagesPerConversation
        },
        recentConversations,
        bot: {
          name: bot.name,
          isActive: bot.isActive,
          createdAt: bot.createdAt
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get conversations for a bot
router.get('/:botId/conversations', protect, async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.botId, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const conversations = await Conversation.find({ botId: bot._id })
      .sort('-lastActivity')
      .skip(skip)
      .limit(limit);

    const total = await Conversation.countDocuments({ botId: bot._id });

    res.status(200).json({
      success: true,
      data: conversations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
