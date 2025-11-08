const express = require('express');
const Bot = require('../models/Bot.model');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Get bot settings
router.get('/:botId', protect, async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.botId, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    res.status(200).json({
      success: true,
      data: bot.settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update bot settings
router.put('/:botId', protect, async (req, res) => {
  try {
    const bot = await Bot.findOne({ _id: req.params.botId, userId: req.user._id });
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    bot.settings = { ...bot.settings, ...req.body };
    await bot.save();

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: bot.settings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
