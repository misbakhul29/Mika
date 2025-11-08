# Mika Chatbot Server

Backend API server untuk Mika Chatbot AI dengan Gemini GenAI.

## Features

- 🤖 Integrasi dengan Google Gemini AI
- 🔐 Autentikasi JWT
- 💾 Database MongoDB
- 🎨 Manajemen multiple bots
- 📊 Analytics dan monitoring
- 🔑 API key management
- 🌐 CORS dan domain restrictions

## Tech Stack

- Node.js & Express
- MongoDB & Mongoose
- Google Generative AI (Gemini)
- JWT Authentication
- Bcrypt untuk password hashing

## Setup

### Prerequisites

- Node.js (v16 atau lebih baru)
- MongoDB (local atau cloud)
- Google Gemini API Key

### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` ke `.env`:
```bash
copy .env.example .env
```

3. Update konfigurasi di `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mika-chatbot
JWT_SECRET=your-secret-key-here
GEMINI_API_KEY=your-gemini-api-key-here
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

4. Jalankan server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Bots Management
- `GET /api/bots` - Get semua bots
- `GET /api/bots/:id` - Get single bot
- `POST /api/bots` - Create bot baru
- `PUT /api/bots/:id` - Update bot
- `DELETE /api/bots/:id` - Delete bot
- `POST /api/bots/:id/regenerate-key` - Regenerate API key

### Chat (Widget API)
- `POST /api/chat/message` - Send message (requires bot API key)
- `GET /api/chat/conversation/:sessionId` - Get conversation history
- `POST /api/chat/conversation/:sessionId/end` - End conversation

### Settings
- `GET /api/settings/:botId` - Get bot settings
- `PUT /api/settings/:botId` - Update bot settings

### Analytics
- `GET /api/analytics/:botId` - Get bot analytics
- `GET /api/analytics/:botId/conversations` - Get conversations list

## Bot Configuration

Setiap bot memiliki konfigurasi yang dapat disesuaikan:

```javascript
{
  welcomeMessage: "Hello! How can I help you?",
  placeholder: "Type your message...",
  theme: {
    primaryColor: "#3B82F6",
    fontFamily: "Arial, sans-serif",
    position: "bottom-right"
  },
  ai: {
    model: "gemini-pro",
    temperature: 0.7,
    maxOutputTokens: 1024,
    topK: 40,
    topP: 0.95
  },
  systemPrompt: "You are a helpful assistant...",
  maxHistoryLength: 10
}
```

## Security

- JWT authentication untuk backoffice
- API key authentication untuk widget
- Domain whitelisting
- Rate limiting
- Helmet security headers
- CORS configuration

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | - |
| JWT_SECRET | Secret untuk JWT token | - |
| JWT_EXPIRE | JWT expiration time | 7d |
| GEMINI_API_KEY | Google Gemini API key | - |
| ALLOWED_ORIGINS | CORS allowed origins | - |
| RATE_LIMIT_WINDOW_MS | Rate limit window | 900000 |
| RATE_LIMIT_MAX_REQUESTS | Max requests per window | 100 |

## License

MIT
