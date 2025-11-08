# Mika Chatbot - Quick Start

## Installation Cepat

```bash
# Install semua dependencies sekaligus
npm run install:all
```

## Menjalankan Development

Buka 3 terminal terpisah:

### Terminal 1 - Backend Server
```bash
npm run dev:server
```
Server akan berjalan di http://localhost:5000

### Terminal 2 - Backoffice Dashboard  
```bash
npm run dev:backoffice
```
Dashboard akan berjalan di http://localhost:3000

### Terminal 3 - Widget
```bash
npm run dev:widget
```
Widget akan tersedia di http://localhost:8080

## Setup Awal

1. **Configure Server**
   ```bash
   cd server
   copy .env.example .env
   # Edit .env dengan Gemini API key dan MongoDB URI
   ```

2. **Configure Backoffice**
   ```bash
   cd backoffice
   copy .env.example .env
   # Edit jika perlu (default sudah OK untuk development)
   ```

3. **Jalankan semua services**
   ```bash
   # Di root folder, buka 3 terminal dan jalankan:
   npm run dev:server
   npm run dev:backoffice
   npm run dev:widget
   ```

## First Time Setup

1. Buka http://localhost:3000
2. Register akun baru
3. Login ke dashboard
4. Create bot pertama Anda
5. Configure bot settings
6. Copy API key
7. Test widget di http://localhost:8080/demo.html

## Build untuk Production

```bash
# Build backoffice
npm run build:backoffice

# Build widget
npm run build:widget

# Run production server
npm run start:server
```

## Dokumentasi Lengkap

- [Setup Guide](./SETUP.md) - Panduan setup lengkap
- [Deployment Guide](./DEPLOYMENT.md) - Panduan deployment production
- [Server Docs](./server/README.md) - Dokumentasi backend API
- [Backoffice Docs](./backoffice/README.md) - Dokumentasi dashboard
- [Widget Docs](./widget/README.md) - Dokumentasi chat widget

## Butuh Bantuan?

Lihat [SETUP.md](./SETUP.md) untuk troubleshooting dan panduan detail.

---

**Happy Coding! 🚀**
