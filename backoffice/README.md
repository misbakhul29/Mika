# Mika Chatbot - Backoffice

Admin dashboard untuk mengelola Mika Chatbot AI.

## Features

- 🔐 User authentication (login/register)
- 🤖 Bot management (create, update, delete)
- ⚙️ Bot configuration (AI settings, theme, behavior)
- 📊 Analytics dan monitoring
- 🔑 API key management
- 🎨 Widget customization
- 📈 Real-time statistics

## Tech Stack

- React 18
- Vite
- React Router
- Zustand (state management)
- Tailwind CSS
- Axios
- Lucide React (icons)
- React Hot Toast

## Setup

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
VITE_API_URL=http://localhost:5000/api
```

4. Jalankan development server:
```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`

## Build for Production

```bash
npm run build
```

Output akan ada di folder `dist/`

## Project Structure

```
backoffice/
├── src/
│   ├── components/       # Reusable components
│   │   ├── Layout.jsx
│   │   ├── Sidebar.jsx
│   │   └── Header.jsx
│   ├── pages/           # Page components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Bots.jsx
│   │   ├── BotDetail.jsx
│   │   ├── BotSettings.jsx
│   │   └── Analytics.jsx
│   ├── store/           # Zustand stores
│   │   ├── authStore.js
│   │   └── botStore.js
│   ├── lib/             # Utilities
│   │   └── api.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

## Features Detail

### Authentication
- User registration dengan company info
- Login dengan JWT token
- Protected routes
- Auto logout pada token expiry

### Bot Management
- Create multiple bots
- Edit bot configuration
- Delete bots
- Toggle active status
- Regenerate API keys

### Bot Settings
- Basic info (name, description)
- Chat settings (welcome message, placeholder)
- AI configuration (model, temperature, tokens)
- Theme customization (colors, position)
- System prompt untuk AI behavior
- Domain restrictions untuk security

### Analytics
- Total conversations
- Active conversations
- Message count
- Average messages per conversation
- Recent conversations list
- Conversation details

### Widget Integration
- Ready-to-use embed code
- Copy widget code dengan satu klik
- API key management
- Domain whitelisting

## API Integration

Dashboard ini berkomunikasi dengan backend API server. Pastikan server API berjalan di `http://localhost:5000`

Endpoints yang digunakan:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/bots` - Get all bots
- `POST /api/bots` - Create bot
- `PUT /api/bots/:id` - Update bot
- `DELETE /api/bots/:id` - Delete bot
- `POST /api/bots/:id/regenerate-key` - Regenerate API key
- `GET /api/analytics/:botId` - Get analytics

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## License

MIT
