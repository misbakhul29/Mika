# Mika Chatbot - Setup Guide

Panduan lengkap untuk setup dan menjalankan Mika Chatbot AI.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running the Application](#running-the-application)
5. [Creating Your First Bot](#creating-your-first-bot)
6. [Integrating Widget](#integrating-widget)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

Sebelum memulai, pastikan Anda sudah menginstall:

- **Node.js** (v16 atau lebih baru) - [Download](https://nodejs.org/)
- **MongoDB** - Pilih salah satu:
  - Local: [Download MongoDB Community](https://www.mongodb.com/try/download/community)
  - Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free tier available)
- **Google Gemini API Key** - [Get API Key](https://makersuite.google.com/app/apikey)
- **Git** (optional) - [Download](https://git-scm.com/)

### Verify Installation

```bash
node --version  # Should show v16 or higher
npm --version   # Should show 7 or higher
```

## Installation

### Step 1: Setup Backend Server

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
copy .env.example .env
```

4. Edit `.env` file dengan text editor:
```env
PORT=5000
NODE_ENV=development

# MongoDB - Pilih salah satu:
# Local:
MONGODB_URI=mongodb://localhost:27017/mika-chatbot
# Cloud (MongoDB Atlas):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mika-chatbot

JWT_SECRET=change-this-to-random-string-min-32-chars
JWT_EXPIRE=7d

# Gemini API Key (REQUIRED)
GEMINI_API_KEY=your-gemini-api-key-here

ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 2: Setup Backoffice Dashboard

1. Open terminal baru, navigate ke backoffice:
```bash
cd backoffice
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
copy .env.example .env
```

4. Edit `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Setup Widget

1. Open terminal baru, navigate ke widget:
```bash
cd widget
```

2. Install dependencies:
```bash
npm install
```

## Configuration

### Getting Gemini API Key

1. Buka [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Login dengan Google Account Anda
3. Click "Create API Key"
4. Click "Create API key in new project" atau pilih project existing
5. Copy API key yang dihasilkan
6. Paste ke `server/.env` di `GEMINI_API_KEY`

⚠️ **Important**: Simpan API key dengan aman, jangan commit ke git!

### MongoDB Setup

#### Option 1: Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:
```bash
# Windows (di Services atau CMD):
net start MongoDB

# Mac:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

3. Connection string: `mongodb://localhost:27017/mika-chatbot`

#### Option 2: MongoDB Atlas (Cloud - Recommended)

1. Buat account di [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster
3. Setup Database Access (username & password)
4. Setup Network Access (IP Whitelist - gunakan 0.0.0.0/0 untuk development)
5. Get connection string dari "Connect" button
6. Replace di `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mika-chatbot?retryWrites=true&w=majority
```

## Running the Application

### Development Mode

Open 3 terminals:

**Terminal 1 - Backend Server:**
```bash
cd server
npm run dev
```
✅ Server running di `http://localhost:5000`

**Terminal 2 - Backoffice:**
```bash
cd backoffice
npm run dev
```
✅ Dashboard running di `http://localhost:3000`

**Terminal 3 - Widget:**
```bash
cd widget
npm run dev
```
✅ Widget available di `http://localhost:8080`

### Production Mode

**Build Backoffice:**
```bash
cd backoffice
npm run build
```

**Build Widget:**
```bash
cd widget
npm run build
```

**Run Server:**
```bash
cd server
npm start
```

## Creating Your First Bot

### Step 1: Register & Login

1. Buka browser ke `http://localhost:3000`
2. Click "Sign up"
3. Fill in:
   - Full Name
   - Email
   - Company Name
   - Password (min 6 characters)
4. Click "Sign Up"
5. Anda akan otomatis login

### Step 2: Create Bot

1. Click "Create Bot" button di dashboard
2. Fill in:
   - **Bot Name**: e.g., "Customer Support Bot"
   - **Description**: e.g., "Helps customers with product questions"
3. Click "Create Bot"

### Step 3: Configure Bot

1. Click bot yang baru dibuat
2. Click "Settings" button
3. Configure:

**Basic Settings:**
- Name & Description
- Active/Inactive status

**Chat Settings:**
- Welcome Message: Pesan pertama yang dilihat user
- Placeholder: Text di input box
- System Prompt: Instruksi untuk AI tentang cara berperilaku

**AI Configuration:**
- Model: Pilih Gemini model
- Temperature: 0 (strict) to 1 (creative)
- Max Output Tokens: Panjang maksimal response

**Theme:**
- Primary Color: Warna widget
- Position: Bottom-right atau bottom-left

**Security:**
- Allowed Domains: Kosongkan untuk allow all, atau isi dengan domain (e.g., example.com)

4. Click "Save Changes"

### Step 4: Get API Key

1. Kembali ke bot detail page
2. Copy **API Key** (ada tombol copy)
3. ⚠️ Simpan dengan aman!

## Integrating Widget

### Option 1: Test di Demo Page

1. Buka `http://localhost:8080/demo.html`
2. Edit `widget/demo/index.html`:
```javascript
MikaChat.init({
  apiKey: 'YOUR_BOT_API_KEY_HERE', // Paste API key Anda
  apiUrl: 'http://localhost:5000/api'
});
```
3. Refresh page
4. Click chat button untuk test!

### Option 2: Integrate ke Website Anda

1. Di bot detail page, copy "Widget Integration" code
2. Paste sebelum `</body>` tag di website Anda:

```html
<script src="http://localhost:8080/widget.js"></script>
<script>
  MikaChat.init({
    apiKey: 'bot_xxxxxxxxxxxxx', // Your actual API key
    apiUrl: 'http://localhost:5000/api',
    primaryColor: '#3B82F6',
    position: 'bottom-right'
  });
</script>
```

3. Refresh website Anda
4. Chat button akan muncul!

## Troubleshooting

### Server won't start

**Problem**: "Cannot connect to MongoDB"
```
Solution:
- Check MongoDB service is running
- Verify MONGODB_URI in .env is correct
- For Atlas: Check IP whitelist and credentials
```

**Problem**: "GEMINI_API_KEY is required"
```
Solution:
- Add your Gemini API key to server/.env
- Make sure .env file is in server/ directory
- Restart server
```

### Backoffice can't connect

**Problem**: "Network Error" atau "Failed to fetch"
```
Solution:
- Check server is running (http://localhost:5000)
- Visit http://localhost:5000/health should show "ok"
- Check VITE_API_URL in backoffice/.env
- Clear browser cache
```

### Widget not appearing

**Problem**: Widget button tidak muncul
```
Solution:
- Check browser console (F12) for errors
- Verify widget.js loaded successfully
- Check API key is correct
- Verify server is running
- Check CORS settings in server
```

**Problem**: "Invalid API key"
```
Solution:
- Copy API key again from backoffice
- Make sure no extra spaces
- Check bot is Active in backoffice
```

### CORS Errors

**Problem**: "CORS policy blocked"
```
Solution:
- Add your website domain to ALLOWED_ORIGINS in server/.env
- Format: http://localhost:3000,https://your-domain.com
- Restart server
```

### Chat not responding

**Problem**: Message sent but no response
```
Solution:
- Check Gemini API key is valid
- Visit Google AI Studio to verify API key
- Check server logs for errors
- Verify bot settings in backoffice
```

### MongoDB Connection Issues

**Problem**: "MongoNetworkError" atau "connection timeout"
```
Solution (Local):
- Start MongoDB service
- Check MongoDB is running on port 27017

Solution (Atlas):
- Check internet connection
- Verify IP whitelist includes your IP
- Check username/password in connection string
- Try connection string with mongodb+srv://
```

## Verification Checklist

Sebelum production, verify:

- [ ] Server berjalan dan `http://localhost:5000/health` returns ok
- [ ] Backoffice dapat login dan create bot
- [ ] Widget muncul di demo page
- [ ] Chat dapat send message dan receive response
- [ ] MongoDB menyimpan data (check collections)
- [ ] API key valid dan working
- [ ] All environment variables configured
- [ ] Gemini API quota sufficient

## Next Steps

Setelah semua berjalan:

1. **Customize bot behavior** di Settings
2. **Test berbagai pertanyaan** untuk verify responses
3. **Setup multiple bots** untuk use cases berbeda
4. **Monitor analytics** di dashboard
5. **Deploy to production** (see deployment guide in main README)

## Getting Help

Jika masih ada issue:

1. Check console logs (browser dan server)
2. Verify all prerequisites installed
3. Re-read configuration steps
4. Check MongoDB and server are running
5. Verify API keys are correct

---

**Selamat! Anda sudah berhasil setup Mika Chatbot! 🎉**

Happy coding! 🚀
