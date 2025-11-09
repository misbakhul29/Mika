const express = require('express');
const Workspace = require('../models/Workspace.model');
const User = require('../models/User.model');
const { protect } = require('../middleware/auth.middleware');
const crypto = require('crypto');

const router = express.Router();

// Get all workspaces for logged in user
router.get('/', protect, async (req, res) => {
  try {
    // Find workspaces where user is owner or member
    const workspaces = await Workspace.find({
      $or: [
        { ownerId: req.user._id },
        { 'members.userId': req.user._id }
      ],
      isActive: true
    })
    .populate('ownerId', 'name email')
    .populate('members.userId', 'name email')
    .sort('-createdAt');

    // Add user's role to each workspace
    const workspacesWithRole = workspaces.map(workspace => {
      const workspaceObj = workspace.toObject();
      
      // Check if user is owner
      if (workspace.ownerId._id.toString() === req.user._id.toString()) {
        workspaceObj.userRole = 'owner';
      } else {
        // Find user's role in members
        const member = workspace.members.find(
          m => m.userId._id.toString() === req.user._id.toString()
        );
        workspaceObj.userRole = member ? member.role : null;
      }
      
      return workspaceObj;
    });

    res.status(200).json({
      success: true,
      count: workspacesWithRole.length,
      data: workspacesWithRole
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get single workspace
router.get('/:id', protect, async (req, res) => {
  try {
    const workspace = await Workspace.findOne({
      _id: req.params.id,
      $or: [
        { ownerId: req.user._id },
        { 'members.userId': req.user._id }
      ]
    })
    .populate('ownerId', 'name email')
    .populate('members.userId', 'name email')
    .populate('invitations.invitedBy', 'name email');

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found or you do not have access'
      });
    }

    // Add user's role
    const workspaceObj = workspace.toObject();
    if (workspace.ownerId._id.toString() === req.user._id.toString()) {
      workspaceObj.userRole = 'owner';
    } else {
      const member = workspace.members.find(
        m => m.userId._id.toString() === req.user._id.toString()
      );
      workspaceObj.userRole = member ? member.role : null;
    }

    res.status(200).json({
      success: true,
      data: workspaceObj
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Create new workspace
router.post('/', protect, async (req, res) => {
  try {
    const { name, description } = req.body;

    const workspace = await Workspace.create({
      name,
      description,
      ownerId: req.user._id,
      members: [{
        userId: req.user._id,
        role: 'owner',
        joinedAt: new Date()
      }]
    });

    const populatedWorkspace = await Workspace.findById(workspace._id)
      .populate('ownerId', 'name email')
      .populate('members.userId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Workspace created successfully',
      data: populatedWorkspace
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update workspace
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, description, settings } = req.body;

    const workspace = await Workspace.findOne({
      _id: req.params.id,
      $or: [
        { ownerId: req.user._id },
        { 
          members: { 
            $elemMatch: { 
              userId: req.user._id, 
              role: { $in: ['owner', 'admin'] } 
            } 
          } 
        }
      ]
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found or you do not have permission'
      });
    }

    // Update fields
    if (name !== undefined) workspace.name = name;
    if (description !== undefined) workspace.description = description;
    if (settings !== undefined) workspace.settings = { ...workspace.settings, ...settings };

    await workspace.save();

    const updatedWorkspace = await Workspace.findById(workspace._id)
      .populate('ownerId', 'name email')
      .populate('members.userId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Workspace updated successfully',
      data: updatedWorkspace
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Delete workspace (owner only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const workspace = await Workspace.findOne({
      _id: req.params.id,
      ownerId: req.user._id
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found or you are not the owner'
      });
    }

    await workspace.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Workspace deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Invite member to workspace
router.post('/:id/invite', protect, async (req, res) => {
  try {
    const { email, role = 'member' } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Check if workspace exists and user has permission
    const workspace = await Workspace.findOne({
      _id: req.params.id,
      $or: [
        { ownerId: req.user._id },
        { 
          members: { 
            $elemMatch: { 
              userId: req.user._id, 
              role: { $in: ['owner', 'admin'] } 
            } 
          } 
        }
      ]
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found or you do not have permission'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    // Check if already a member
    if (existingUser) {
      const isMember = workspace.members.some(
        m => m.userId.toString() === existingUser._id.toString()
      );

      if (isMember) {
        return res.status(400).json({
          success: false,
          message: 'User is already a member of this workspace'
        });
      }
    }

    // Check if invitation already exists
    const existingInvitation = workspace.invitations.find(
      inv => inv.email === email.toLowerCase() && inv.status === 'pending'
    );

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        message: 'Invitation already sent to this email'
      });
    }

    // Generate invitation token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    // Add invitation
    workspace.invitations.push({
      email: email.toLowerCase(),
      role,
      invitedBy: req.user._id,
      token,
      status: 'pending',
      expiresAt
    });

    await workspace.save();

    // TODO: Send invitation email here
    // For now, we'll just return the invitation link

    res.status(200).json({
      success: true,
      message: 'Invitation sent successfully',
      data: {
        invitationLink: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/accept-invitation/${token}`,
        expiresAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Accept invitation
router.post('/accept-invitation/:token', protect, async (req, res) => {
  try {
    const { token } = req.params;

    // Find workspace with this invitation token
    const workspace = await Workspace.findOne({
      'invitations.token': token,
      'invitations.status': 'pending'
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Invitation not found or already used'
      });
    }

    // Find the invitation
    const invitation = workspace.invitations.find(
      inv => inv.token === token && inv.status === 'pending'
    );

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invitation not found'
      });
    }

    // Check if expired
    if (new Date() > invitation.expiresAt) {
      invitation.status = 'expired';
      await workspace.save();

      return res.status(400).json({
        success: false,
        message: 'Invitation has expired'
      });
    }

    // Check if email matches
    if (invitation.email !== req.user.email.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: 'This invitation is for a different email address'
      });
    }

    // Check if already a member
    const isMember = workspace.members.some(
      m => m.userId.toString() === req.user._id.toString()
    );

    if (isMember) {
      // Mark invitation as accepted even if already member (to prevent re-use)
      invitation.status = 'accepted';
      await workspace.save();
      
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this workspace'
      });
    }

    // Add user to members (only if not already member)
    workspace.members.push({
      userId: req.user._id,
      role: invitation.role,
      invitedBy: invitation.invitedBy,
      joinedAt: new Date()
    });

    // Mark invitation as accepted
    invitation.status = 'accepted';

    // Save once with all changes
    await workspace.save();

    // Return the updated workspace with populated fields
    const updatedWorkspace = await Workspace.findById(workspace._id)
      .populate('ownerId', 'name email')
      .populate('members.userId', 'name email');

    res.status(200).json({
      success: true,
      message: 'Invitation accepted successfully',
      data: updatedWorkspace
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update member role
router.put('/:id/members/:memberId', protect, async (req, res) => {
  try {
    const { role } = req.body;

    if (!['admin', 'member'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const workspace = await Workspace.findOne({
      _id: req.params.id,
      $or: [
        { ownerId: req.user._id },
        { 
          members: { 
            $elemMatch: { 
              userId: req.user._id, 
              role: { $in: ['owner', 'admin'] } 
            } 
          } 
        }
      ]
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found or you do not have permission'
      });
    }

    // Find member
    const member = workspace.members.find(
      m => m.userId.toString() === req.params.memberId
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found'
      });
    }

    // Cannot change owner's role
    if (member.role === 'owner') {
      return res.status(403).json({
        success: false,
        message: 'Cannot change owner role'
      });
    }

    member.role = role;
    await workspace.save();

    res.status(200).json({
      success: true,
      message: 'Member role updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Remove member from workspace
router.delete('/:id/members/:memberId', protect, async (req, res) => {
  try {
    const workspace = await Workspace.findOne({
      _id: req.params.id,
      $or: [
        { ownerId: req.user._id },
        { 
          members: { 
            $elemMatch: { 
              userId: req.user._id, 
              role: { $in: ['owner', 'admin'] } 
            } 
          } 
        }
      ]
    });

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found or you do not have permission'
      });
    }

    // Cannot remove owner
    if (workspace.ownerId.toString() === req.params.memberId) {
      return res.status(403).json({
        success: false,
        message: 'Cannot remove workspace owner'
      });
    }

    // Remove member
    workspace.members = workspace.members.filter(
      m => m.userId.toString() !== req.params.memberId
    );

    await workspace.save();

    res.status(200).json({
      success: true,
      message: 'Member removed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Leave workspace
router.post('/:id/leave', protect, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: 'Workspace not found'
      });
    }

    // Cannot leave if owner
    if (workspace.ownerId.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Owner cannot leave workspace. Transfer ownership or delete workspace instead.'
      });
    }

    // Remove user from members
    workspace.members = workspace.members.filter(
      m => m.userId.toString() !== req.user._id.toString()
    );

    await workspace.save();

    res.status(200).json({
      success: true,
      message: 'Left workspace successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
