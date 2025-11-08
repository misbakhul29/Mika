# Mika Chatbot AI

Platform chatbot AI lengkap yang ditenagai oleh Google Gemini GenAI. Terdiri dari 3 komponen utama: Backend API Server, Admin Dashboard (Backoffice), dan Embeddable Chat Widget.

![Mika Chatbot](https://img.shields.io/badge/AI-Gemini-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Node](https://img.shields.io/badge/node-%3E%3D16-brightgreen)

## 📋 Deskripsi

Mika Chatbot adalah solusi chatbot AI yang komprehensif untuk bisnis yang ingin mengintegrasikan AI assistant ke dalam website mereka. Dengan interface yang mudah digunakan dan konfigurasi yang fleksibel, Anda dapat membuat dan mengelola multiple chatbots dengan karakteristik yang berbeda.

## ✨ Fitur Utama

### 🔧 Backend Server
- REST API dengan Express.js
- Integrasi dengan Google Gemini AI
- MongoDB untuk data persistence
- JWT Authentication
- API key management
- Rate limiting & security headers
- Domain whitelisting
- Real-time conversation management

### 🎛️ Backoffice Dashboard
- User authentication & management
- Multiple bot creation & management
- Bot configuration & customization
- AI parameter tuning (temperature, tokens, etc.)
- Theme customization (colors, position)
- Analytics & monitoring
- Conversation history
- Widget embed code generator

### 💬 Chat Widget
- Plug-and-play integration
- Customizable appearance
- Responsive design
- Real-time chat dengan AI
- Typing indicators
- Session management
- Lightweight (~15KB)

## 🏗️ Arsitektur

```
┌─────────────────┐
│   User's        │
│   Website       │
│   (Widget)      │
└────────┬────────┘
         │
         │ API Key Auth
         │
    ┌────▼─────┐
    │          │
    │  Server  │◄──────────┐
    │   API    │            │
    │          │            │
    └────┬─────┘            │
         │                  │
         │                  │
    ┌────▼─────┐       ┌────┴──────┐
    │          │       │           │
    │ MongoDB  │       │ Backoffice│
    │ Database │       │ Dashboard │
    │          │       │           │
    └──────────┘       └───────────┘
         │
         │
    ┌────▼─────┐
    │  Gemini  │
    │   AI     │
    └──────────┘
```

## 📦 Struktur Project

```
Mika/
├── server/              # Backend API Server
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── index.js
│   ├── package.json
│   └── README.md
│
├── backoffice/          # Admin Dashboard
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── lib/
│   │   └── App.jsx
│   ├── package.json
│   └── README.md
│
└── widget/              # Chat Widget
    ├── src/
    │   ├── index.js
    │   └── styles.css
    ├── demo/
    ├── package.json
    └── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js >= 16
- MongoDB (local atau cloud)
- Google Gemini API Key

### 1. Setup Backend Server

```bash
cd server
npm install
copy .env.example .env
# Edit .env dengan konfigurasi Anda
npm run dev
```

Server akan berjalan di `http://localhost:5000`

### 2. Setup Backoffice Dashboard

```bash
cd backoffice
npm install
copy .env.example .env
# Edit .env dengan konfigurasi Anda
npm run dev
```

Dashboard akan berjalan di `http://localhost:3000`

### 3. Setup Widget

```bash
cd widget
npm install
npm run dev
```

Widget akan tersedia di `http://localhost:8080`

## 📚 Dokumentasi Lengkap

Setiap komponen memiliki dokumentasi lengkap di folder masing-masing:

- [Server Documentation](./server/README.md)
- [Backoffice Documentation](./backoffice/README.md)
- [Widget Documentation](./widget/README.md)

## 🔑 Mendapatkan Gemini API Key

1. Kunjungi [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Login dengan Google Account
3. Create API Key
4. Copy dan simpan di `.env` file server

## 💻 Workflow Penggunaan

### Untuk Admin/Developer:

1. **Setup & Deploy** semua komponen (server, backoffice, widget)
2. **Register** akun di backoffice
3. **Login** ke dashboard
4. **Create Bot** baru dengan konfigurasi yang diinginkan
5. **Configure Bot**:
   - Set welcome message & behavior
   - Customize theme & colors
   - Configure AI parameters
   - Set domain restrictions (optional)
6. **Copy API Key** dari bot detail
7. **Copy Widget Code** dan embed ke website

### Untuk End User:

1. Klik chat button di website
2. Ketik pesan
3. Terima response dari AI
4. Chat secara natural!

## 🎨 Customization

### Bot Behavior

Configure di Backoffice > Bot Settings:
- System Prompt (AI personality)
- Temperature (creativity level)
- Max tokens (response length)
- Context history length

### Widget Appearance

```javascript
MikaChat.init({
  apiKey: 'your-api-key',
  primaryColor: '#FF6B6B',     // Custom color
  position: 'bottom-left',     // Position
  welcomeMessage: 'Hi there!', // Welcome text
});
```

## 📊 Analytics

Backoffice menyediakan analytics untuk setiap bot:
- Total conversations
- Active conversations
- Message count
- Conversation history
- User engagement metrics

## 🔒 Security

- JWT authentication untuk backoffice
- API key authentication untuk widget
- Password hashing dengan bcrypt
- Rate limiting
- Helmet security headers
- CORS configuration
- Domain whitelisting
- Input sanitization

## 🌐 Deployment

### Backend Server

**Recommended**: Deploy ke cloud platform seperti:
- Heroku
- Railway
- Render
- DigitalOcean
- AWS EC2

**Environment Variables** yang perlu diset:
```
PORT=5000
MONGODB_URI=your-mongodb-uri
JWT_SECRET=your-jwt-secret
GEMINI_API_KEY=your-gemini-api-key
ALLOWED_ORIGINS=https://your-backoffice.com
```

### Backoffice Dashboard

**Recommended**: Deploy ke:
- Vercel
- Netlify
- Cloudflare Pages
- GitHub Pages

Build command: `npm run build`
Output directory: `dist`

### Widget

**Recommended**: Deploy ke CDN seperti:
- Cloudflare CDN
- AWS CloudFront
- Vercel Edge
- BunnyCDN

Build command: `npm run build`
Upload `dist/widget.js` ke CDN.

## 📝 Environment Variables

### Server (.env)
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/mika-chatbot
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
GEMINI_API_KEY=your-gemini-api-key
ALLOWED_ORIGINS=https://your-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Backoffice (.env)
```env
VITE_API_URL=https://your-api-domain.com/api
```

## 🛠️ Tech Stack

### Backend
- Node.js & Express
- MongoDB & Mongoose
- Google Generative AI (Gemini)
- JWT & Bcrypt
- Helmet & CORS

### Backoffice
- React 18
- Vite
- React Router
- Zustand
- Tailwind CSS
- Axios

### Widget
- Vanilla JavaScript
- Webpack 5
- Babel
- Axios
- CSS3

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

Jika mengalami masalah atau memiliki pertanyaan:
1. Check dokumentasi di folder masing-masing komponen
2. Check console browser/server untuk error messages
3. Verify semua environment variables sudah benar
4. Pastikan semua services (MongoDB, API) berjalan

## 🎯 Roadmap

- [ ] Support untuk multiple AI models
- [ ] Voice chat support
- [ ] File upload capability
- [ ] Multilingual support
- [ ] Advanced analytics dashboard
- [ ] A/B testing untuk bot responses
- [ ] Integration dengan platforms lain (WhatsApp, Telegram, etc.)
- [ ] Custom training dengan documents
- [ ] Conversation export

## 👥 Authors

Created with ❤️ for making AI chatbot integration easy and accessible.

---

**Happy Chatting! 🤖💬**
