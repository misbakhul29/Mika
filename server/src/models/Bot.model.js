const mongoose = require('mongoose');

const botSchema = new mongoose.Schema({
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Bot name is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  apiKey: {
    type: String,
    unique: true,
    sparse: true
  },
  settings: {
    welcomeMessage: {
      type: String,
      default: 'Hello! How can I help you today?'
    },
    placeholder: {
      type: String,
      default: 'Type your message...'
    },
    theme: {
      primaryColor: {
        type: String,
        default: '#3B82F6'
      },
      fontFamily: {
        type: String,
        default: 'Arial, sans-serif'
      },
      position: {
        type: String,
        enum: ['bottom-right', 'bottom-left'],
        default: 'bottom-right'
      }
    },
    ai: {
      model: {
        type: String,
        default: 'gemini-2.5-flash'
      },
      temperature: {
        type: Number,
        default: 0.7,
        min: 0,
        max: 1
      },
      maxOutputTokens: {
        type: Number,
        default: 1024
      },
      topK: {
        type: Number,
        default: 40
      },
      topP: {
        type: Number,
        default: 0.95
      }
    },
    systemPrompt: {
      type: String,
      default: 'You are a helpful assistant. Answer questions accurately and concisely.'
    },
    maxHistoryLength: {
      type: Number,
      default: 10
    }
  },
  allowedDomains: [{
    type: String,
    trim: true
  }],
  totalConversations: {
    type: Number,
    default: 0
  },
  totalMessages: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Generate unique API key before saving
botSchema.pre('save', function(next) {
  if (!this.apiKey || this.isNew) {
    const crypto = require('crypto');
    this.apiKey = 'bot_' + crypto.randomBytes(32).toString('hex');
  }
  next();
});

module.exports = mongoose.model('Bot', botSchema);
