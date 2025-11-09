const express = require('express');
const Bot = require('../models/Bot.model');
const Workspace = require('../models/Workspace.model');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Helper function to check workspace access
async function checkWorkspaceAccess(workspaceId, userId) {
  const workspace = await Workspace.findOne({
    _id: workspaceId,
    $or: [
      { ownerId: userId },
      { 'members.userId': userId }
    ],
    isActive: true
  });
  return workspace;
}

// Helper function to get user role in workspace
function getUserRole(workspace, userId) {
  if (workspace.ownerId.toString() === userId.toString()) {
    return 'owner';
  }
  const member = workspace.members.find(m => m.userId.toString() === userId.toString());
  return member ? member.role : null;
}

// Get all bots for a workspace
router.get('/', protect, async (req, res) => {
  try {
    const { workspaceId } = req.query;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: 'Workspace ID is required'
      });
    }

    // Check if user has access to workspace
    const workspace = await checkWorkspaceAccess(workspaceId, req.user._id);
    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this workspace'
      });
    }

    const bots = await Bot.find({ workspaceId }).sort('-createdAt');
    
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
    const bot = await Bot.findById(req.params.id);
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Check if user has access to workspace
    const workspace = await checkWorkspaceAccess(bot.workspaceId, req.user._id);
    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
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
    const { workspaceId, name, description, settings, allowedDomains } = req.body;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: 'Workspace ID is required'
      });
    }

    // Check if user has access to workspace and has permission to create bots
    const workspace = await checkWorkspaceAccess(workspaceId, req.user._id);
    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this workspace'
      });
    }

    const userRole = getUserRole(workspace, req.user._id);
    if (userRole === 'member' && !workspace.settings.permissions.member.canCreateBots) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to create bots'
      });
    }

    const bot = await Bot.create({
      userId: req.user._id,
      workspaceId,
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

    let bot = await Bot.findById(req.params.id);
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Check if user has access to workspace and has permission to update bots
    const workspace = await checkWorkspaceAccess(bot.workspaceId, req.user._id);
    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const userRole = getUserRole(workspace, req.user._id);
    if (userRole === 'member' && !workspace.settings.permissions.member.canEditBots) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to edit bots'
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
    const bot = await Bot.findById(req.params.id);
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Check if user has access to workspace and has permission to delete bots
    const workspace = await checkWorkspaceAccess(bot.workspaceId, req.user._id);
    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const userRole = getUserRole(workspace, req.user._id);
    if (userRole === 'member' && !workspace.settings.permissions.member.canDeleteBots) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete bots'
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
    const bot = await Bot.findById(req.params.id);
    
    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Check if user has access to workspace and has permission to edit bots
    const workspace = await checkWorkspaceAccess(bot.workspaceId, req.user._id);
    if (!workspace) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const userRole = getUserRole(workspace, req.user._id);
    if (userRole === 'member' && !workspace.settings.permissions.member.canEditBots) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to regenerate API keys'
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
