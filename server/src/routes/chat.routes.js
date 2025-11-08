const express = require('express');
const Conversation = require('../models/Conversation.model');
const Bot = require('../models/Bot.model');
const geminiService = require('../services/gemini.service');
const { verifyBotApiKey } = require('../middleware/auth.middleware');

const router = express.Router();

// Send message (from widget)
router.post('/message', verifyBotApiKey, async (req, res) => {
  try {
    const { message, sessionId, userId, metadata } = req.body;
    const bot = req.bot;

    if (!message || !sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Message and sessionId are required'
      });
    }

    // Verify domain if allowedDomains is set
    if (bot.allowedDomains && bot.allowedDomains.length > 0) {
      const origin = req.headers.origin || req.headers.referer;
      const isAllowed = bot.allowedDomains.some(domain => {
        return origin && origin.includes(domain);
      });

      if (!isAllowed) {
        return res.status(403).json({
          success: false,
          message: 'Domain not allowed'
        });
      }
    }

    // Find or create conversation
    let conversation = await Conversation.findOne({ 
      botId: bot._id, 
      sessionId,
      isActive: true 
    });

    if (!conversation) {
      conversation = await Conversation.create({
        botId: bot._id,
        sessionId,
        userId,
        messages: [],
        metadata
      });

      // Update bot stats
      bot.totalConversations += 1;
    }

    // Add user message
    conversation.messages.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Build context from conversation history
    const maxHistory = bot.settings.maxHistoryLength || 10;
    const recentMessages = conversation.messages.slice(-maxHistory);
    const context = bot.settings.systemPrompt + '\n\nConversation History:\n' + 
      recentMessages.map(m => `${m.role}: ${m.content}`).join('\n');

    // Generate AI response
    const aiResponse = await geminiService.generateResponse(
      message,
      context,
      bot.settings.ai
    );

    if (!aiResponse.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate response',
        error: aiResponse.error
      });
    }

    // Add assistant message
    conversation.messages.push({
      role: 'assistant',
      content: aiResponse.text,
      timestamp: new Date(),
      tokens: aiResponse.usage?.totalTokens || 0
    });

    await conversation.save();

    // Update bot stats
    bot.totalMessages += 2; // user + assistant
    await bot.save();

    res.status(200).json({
      success: true,
      data: {
        message: aiResponse.text,
        conversationId: conversation._id,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get conversation history
router.get('/conversation/:sessionId', verifyBotApiKey, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const bot = req.bot;

    const conversation = await Conversation.findOne({ 
      botId: bot._id, 
      sessionId 
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    res.status(200).json({
      success: true,
      data: conversation.messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// End conversation
router.post('/conversation/:sessionId/end', verifyBotApiKey, async (req, res) => {
  try {
    const { sessionId } = req.params;
    const bot = req.bot;

    const conversation = await Conversation.findOne({ 
      botId: bot._id, 
      sessionId 
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    conversation.isActive = false;
    await conversation.save();

    res.status(200).json({
      success: true,
      message: 'Conversation ended'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
