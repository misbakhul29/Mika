import axios from 'axios';
import './styles.css';

class MikaChatWidget {
  constructor() {
    this.config = null;
    this.isOpen = false;
    this.sessionId = this.generateSessionId();
    this.messages = [];
    this.container = null;
    this.chatWindow = null;
    this.messagesContainer = null;
  }

  init(config) {
    if (!config.apiKey) {
      console.error('MikaChat: API key is required');
      return;
    }

    this.config = {
      apiKey: config.apiKey,
      apiUrl: config.apiUrl || 'http://localhost:5000/api',
      primaryColor: config.primaryColor || '#3B82F6',
      position: config.position || 'bottom-right',
      welcomeMessage: config.welcomeMessage || 'Hello! How can I help you?',
      placeholder: config.placeholder || 'Type your message...',
    };

    // Load settings from server
    this.loadBotSettings().then(() => {
      this.render();
      this.attachEventListeners();
    });
  }

  async loadBotSettings() {
    try {
      // In production, you might want to fetch bot settings from server
      // For now, we'll use the config passed during init
      console.log('Widget initialized with config:', this.config);
    } catch (error) {
      console.error('Failed to load bot settings:', error);
    }
  }

  generateSessionId() {
    return 'session_' + Math.random().toString(36).substring(2, 15) + Date.now();
  }

  render() {
    // Create container
    this.container = document.createElement('div');
    this.container.id = 'mika-chat-widget';
    this.container.className = `mika-chat-container ${this.config.position}`;
    
    // Apply custom color
    this.container.style.setProperty('--primary-color', this.config.primaryColor);

    this.container.innerHTML = `
      <div class="mika-chat-button" id="mika-chat-button">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
        <span class="mika-unread-badge" id="mika-unread-badge" style="display: none;">1</span>
      </div>
      
      <div class="mika-chat-window" id="mika-chat-window" style="display: none;">
        <div class="mika-chat-header">
          <div class="mika-chat-header-content">
            <div class="mika-bot-avatar">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <div>
              <div class="mika-bot-name">Mika Assistant</div>
              <div class="mika-bot-status">Online</div>
            </div>
          </div>
          <button class="mika-close-button" id="mika-close-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="mika-chat-messages" id="mika-chat-messages">
          <div class="mika-message mika-message-bot">
            <div class="mika-message-content">${this.config.welcomeMessage}</div>
          </div>
        </div>
        
        <div class="mika-chat-input-container">
          <input 
            type="text" 
            class="mika-chat-input" 
            id="mika-chat-input" 
            placeholder="${this.config.placeholder}"
            autocomplete="off"
          />
          <button class="mika-send-button" id="mika-send-button">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
        
        <div class="mika-powered-by">
          Powered by Mika Chatbot
        </div>
      </div>
    `;

    document.body.appendChild(this.container);
    
    // Get references
    this.chatWindow = document.getElementById('mika-chat-window');
    this.messagesContainer = document.getElementById('mika-chat-messages');
  }

  attachEventListeners() {
    const button = document.getElementById('mika-chat-button');
    const closeButton = document.getElementById('mika-close-button');
    const input = document.getElementById('mika-chat-input');
    const sendButton = document.getElementById('mika-send-button');

    button.addEventListener('click', () => this.toggleChat());
    closeButton.addEventListener('click', () => this.toggleChat());
    sendButton.addEventListener('click', () => this.sendMessage());
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.sendMessage();
      }
    });
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    const chatWindow = document.getElementById('mika-chat-window');
    const button = document.getElementById('mika-chat-button');
    const badge = document.getElementById('mika-unread-badge');
    
    if (this.isOpen) {
      chatWindow.style.display = 'flex';
      button.style.display = 'none';
      badge.style.display = 'none';
      setTimeout(() => {
        document.getElementById('mika-chat-input').focus();
      }, 100);
    } else {
      chatWindow.style.display = 'none';
      button.style.display = 'flex';
    }
  }

  async sendMessage() {
    const input = document.getElementById('mika-chat-input');
    const message = input.value.trim();

    if (!message) return;

    // Add user message to UI
    this.addMessage('user', message);
    input.value = '';

    // Show typing indicator
    this.showTypingIndicator();

    try {
      // Send message to API
      const response = await axios.post(
        `${this.config.apiUrl}/chat/message`,
        {
          message,
          sessionId: this.sessionId,
          metadata: {
            userAgent: navigator.userAgent,
            referrer: document.referrer,
            domain: window.location.hostname,
          },
        },
        {
          headers: {
            'X-API-Key': this.config.apiKey,
          },
        }
      );

      // Remove typing indicator
      this.hideTypingIndicator();

      // Add bot response
      if (response.data.success) {
        this.addMessage('bot', response.data.data.message);
      } else {
        this.addMessage('bot', 'Sorry, I encountered an error. Please try again.');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      this.hideTypingIndicator();
      this.addMessage('bot', 'Sorry, I\'m having trouble connecting. Please try again later.');
    }
  }

  addMessage(sender, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `mika-message mika-message-${sender}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'mika-message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(contentDiv);
    this.messagesContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    
    // Store message
    this.messages.push({ sender, content, timestamp: new Date() });
  }

  showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'mika-typing-indicator';
    typingDiv.className = 'mika-message mika-message-bot';
    typingDiv.innerHTML = `
      <div class="mika-message-content">
        <div class="mika-typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    `;
    this.messagesContainer.appendChild(typingDiv);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  hideTypingIndicator() {
    const typingIndicator = document.getElementById('mika-typing-indicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }

  destroy() {
    if (this.container) {
      this.container.remove();
    }
  }
}

// Export as UMD module
export default new MikaChatWidget();
