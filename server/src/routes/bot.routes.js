const express = require('express');
const Bot = require('../models/Bot.model');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Get all bots for logged in user
router.get('/', protect, async (req, res) => {
  try {
    const bots = await Bot.find({ userId: req.user._id }).sort('-createdAt');
    
    res.status(200).json({
      success: true,
      count: bots.length,
      data: bots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get single bot
router.get('/:id', protect, async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    res.status(200).json({
      success: true,
      data: bot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new bot
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, settings, allowedDomains } = req.body;

    const bot = await Bot.create({
      userId: req.user._id,
      name,
      description,
      settings,
      allowedDomains
    });

    res.status(201).json({
      success: true,
      message: 'Bot created successfully',
      data: bot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update bot
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, description, settings, allowedDomains, isActive } = req.body;

    let bot = await Bot.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Update fields
    if (name !== undefined) bot.name = name;
    if (description !== undefined) bot.description = description;
    if (settings !== undefined) bot.settings = { ...bot.settings, ...settings };
    if (allowedDomains !== undefined) bot.allowedDomains = allowedDomains;
    if (isActive !== undefined) bot.isActive = isActive;

    await bot.save();

    res.status(200).json({
      success: true,
      message: 'Bot updated successfully',
      data: bot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete bot
router.delete('/:id', protect, async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    await bot.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Bot deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Regenerate API key
router.post('/:id/regenerate-key', protect, async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Generate new API key
    bot.apiKey = 'bot_' + require('crypto').randomBytes(32).toString('hex');
    await bot.save();

    res.status(200).json({
      success: true,
      message: 'API key regenerated successfully',
      apiKey: bot.apiKey
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
