# Deployment Guide - Mika Chatbot

Panduan lengkap untuk deploy Mika Chatbot ke production.

## Table of Contents

1. [Overview](#overview)
2. [Backend Deployment](#backend-deployment)
3. [Backoffice Deployment](#backoffice-deployment)
4. [Widget Deployment](#widget-deployment)
5. [Domain & SSL Setup](#domain--ssl-setup)
6. [Environment Configuration](#environment-configuration)
7. [Monitoring & Maintenance](#monitoring--maintenance)

## Overview

Deployment strategy yang recommended:

```
Backend Server    → Heroku/Railway/Render
Backoffice        → Vercel/Netlify
Widget            → CDN (Cloudflare/AWS S3)
Database          → MongoDB Atlas
```

## Backend Deployment

### Option 1: Railway (Recommended - Easiest)

1. **Create Account** di [Railway](https://railway.app/)

2. **Create New Project**
   - Click "New Project"
   - Choose "Deploy from GitHub repo"
   - Select your repository
   - Choose `server` directory

3. **Add MongoDB**
   - Click "New" → "Database" → "Add MongoDB"
   - Copy connection string

4. **Configure Environment Variables**
   ```
   PORT=5000
   NODE_ENV=production
   MONGODB_URI=<railway-mongodb-connection-string>
   JWT_SECRET=<generate-random-32-char-string>
   JWT_EXPIRE=7d
   GEMINI_API_KEY=<your-gemini-api-key>
   ALLOWED_ORIGINS=https://your-backoffice.vercel.app
   ```

5. **Deploy**
   - Railway akan auto-deploy
   - Get public URL (e.g., `https://mika-server.railway.app`)

### Option 2: Heroku

1. **Install Heroku CLI**
```bash
npm install -g heroku
```

2. **Login & Create App**
```bash
heroku login
cd server
heroku create mika-chatbot-api
```

3. **Add MongoDB Atlas**
   - Setup MongoDB Atlas (free tier)
   - Get connection string

4. **Set Environment Variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret-key
heroku config:set GEMINI_API_KEY=your-api-key
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set ALLOWED_ORIGINS=https://your-domain.com
```

5. **Deploy**
```bash
git push heroku main
```

### Option 3: DigitalOcean / AWS EC2

1. **Create Droplet/Instance** (Ubuntu 22.04)

2. **Install Node.js & MongoDB**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
sudo apt install -y mongodb

# Install PM2
sudo npm install -g pm2
```

3. **Clone & Setup**
```bash
git clone your-repo-url
cd server
npm install
```

4. **Create .env file**
```bash
nano .env
# Add all environment variables
```

5. **Start with PM2**
```bash
pm2 start src/index.js --name mika-server
pm2 startup
pm2 save
```

6. **Setup Nginx Reverse Proxy**
```bash
sudo apt install nginx

# Create nginx config
sudo nano /etc/nginx/sites-available/mika

# Add:
server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/mika /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Backoffice Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Login & Deploy**
```bash
cd backoffice
vercel login
vercel
```

3. **Configure Environment**
   - Go to project settings on vercel.com
   - Add Environment Variable:
     ```
     VITE_API_URL=https://your-backend-url.com/api
     ```

4. **Deploy**
   - Vercel auto-deploys on git push
   - Get URL: `https://your-project.vercel.app`

### Option 2: Netlify

1. **Create Account** di [Netlify](https://netlify.com)

2. **Connect Repository**
   - Click "Add new site"
   - Choose "Import from Git"
   - Select repository
   - Set base directory: `backoffice`

3. **Configure Build**
   ```
   Build command: npm run build
   Publish directory: dist
   ```

4. **Add Environment Variables**
   ```
   VITE_API_URL=https://your-backend-url.com/api
   ```

5. **Deploy**
   - Click "Deploy site"
   - Get URL: `https://your-site.netlify.app`

## Widget Deployment

### Option 1: Cloudflare Pages (Recommended - Free)

1. **Build Widget**
```bash
cd widget
npm run build
```

2. **Create Cloudflare Account**
   - Sign up at [Cloudflare](https://cloudflare.com)

3. **Create Pages Project**
   - Go to Pages
   - Click "Create a project"
   - Upload `dist` folder
   - Get URL: `https://mika-widget.pages.dev`

4. **Usage**
```html
<script src="https://mika-widget.pages.dev/widget.js"></script>
```

### Option 2: AWS S3 + CloudFront

1. **Build Widget**
```bash
cd widget
npm run build
```

2. **Create S3 Bucket**
```bash
aws s3 mb s3://mika-chat-widget
aws s3 cp dist/widget.js s3://mika-chat-widget/widget.js --acl public-read
```

3. **Setup CloudFront**
   - Create CloudFront distribution
   - Origin: S3 bucket
   - Enable CORS

4. **Usage**
```html
<script src="https://xxxxx.cloudfront.net/widget.js"></script>
```

### Option 3: Vercel (Static Hosting)

1. **Create `vercel.json` in widget folder**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "dist/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/dist/$1"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        }
      ]
    }
  ]
}
```

2. **Deploy**
```bash
cd widget
npm run build
vercel --prod
```

## Domain & SSL Setup

### Backend (API)

1. **Get Domain** (e.g., api.yourdomain.com)

2. **Add DNS Record**
   ```
   Type: A or CNAME
   Name: api
   Value: <your-server-ip-or-platform-url>
   ```

3. **Setup SSL (Let's Encrypt)**
```bash
# For nginx on VPS
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

### Backoffice (Dashboard)

1. **Add Custom Domain on Vercel/Netlify**
   - Go to project settings
   - Add domain: `dashboard.yourdomain.com`

2. **Add DNS Record**
   ```
   Type: CNAME
   Name: dashboard
   Value: your-project.vercel.app
   ```

3. **SSL** - Auto-configured by platform

### Widget (CDN)

1. **Use CDN URL directly**, or

2. **Add CNAME for widget**
   ```
   Type: CNAME
   Name: widget
   Value: your-cdn-url
   ```

## Environment Configuration

### Production Environment Variables

**Backend (.env):**
```env
PORT=5000
NODE_ENV=production

# MongoDB Atlas
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/mika?retryWrites=true&w=majority

# Strong random string (use: openssl rand -base64 32)
JWT_SECRET=XYZ123...ABC789
JWT_EXPIRE=7d

# Google Gemini
GEMINI_API_KEY=AIza...

# CORS - Add all your domains
ALLOWED_ORIGINS=https://dashboard.yourdomain.com,https://www.yourclient.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Backoffice (.env):**
```env
VITE_API_URL=https://api.yourdomain.com/api
```

**Widget Config (in user's website):**
```javascript
MikaChat.init({
  apiKey: 'bot_xxxxx',
  apiUrl: 'https://api.yourdomain.com/api'
});
```

## Post-Deployment Checklist

- [ ] Backend health check: `https://api.yourdomain.com/health`
- [ ] MongoDB connection working
- [ ] Backoffice can login
- [ ] Can create new bot
- [ ] Widget loads on test page
- [ ] Chat sends & receives messages
- [ ] SSL certificates valid
- [ ] CORS configured properly
- [ ] Environment variables secure
- [ ] API keys not exposed
- [ ] Rate limiting active

## Monitoring & Maintenance

### Monitoring

1. **Backend Monitoring**
   - Use: UptimeRobot, Pingdom, or Checkly
   - Monitor: `/health` endpoint
   - Alert on downtime

2. **Error Tracking**
   - Integrate: Sentry or LogRocket
   - Track errors in all components

3. **Performance Monitoring**
   - Use: New Relic or DataDog
   - Monitor: API response times, DB queries

### Logs

**Railway/Heroku:**
```bash
# View logs
railway logs
# or
heroku logs --tail
```

**PM2 on VPS:**
```bash
pm2 logs mika-server
pm2 monit
```

### Backups

**MongoDB Atlas:**
- Auto-backup enabled by default
- Download backup from Atlas dashboard

**Manual Backup:**
```bash
mongodump --uri="mongodb+srv://..." --out=backup-$(date +%Y%m%d)
```

### Updates

**Backend:**
```bash
git pull origin main
npm install
# Railway/Heroku auto-deploys
# VPS: pm2 restart mika-server
```

**Backoffice:**
```bash
git pull origin main
# Vercel/Netlify auto-deploys
```

**Widget:**
```bash
npm run build
# Upload to CDN
```

## Security Best Practices

1. **Use Environment Variables** - Never commit secrets
2. **Enable HTTPS** - SSL on all endpoints
3. **Strong JWT Secret** - Min 32 characters random
4. **Rate Limiting** - Prevent abuse
5. **CORS Whitelist** - Only allow trusted domains
6. **Input Validation** - Sanitize all inputs
7. **Regular Updates** - Keep dependencies updated
8. **Monitor Logs** - Watch for suspicious activity
9. **Backup Regularly** - Daily database backups
10. **API Key Rotation** - Change keys periodically

## Troubleshooting Production Issues

### "Service Unavailable"
- Check backend server is running
- Verify database connection
- Check server logs

### CORS Errors
- Add domain to ALLOWED_ORIGINS
- Verify headers are set correctly
- Check preflight requests

### Widget Not Loading
- Verify CDN URL is accessible
- Check CORS headers on CDN
- Verify API key is valid

### Slow Response Times
- Check database indexes
- Monitor API quota (Gemini)
- Optimize queries
- Consider caching

## Cost Estimates (Monthly)

**Free Tier Setup:**
- Railway: $5-10 (after free $5)
- MongoDB Atlas: Free (512MB)
- Vercel: Free
- Cloudflare Pages: Free
- **Total: ~$5-10/month**

**Paid Setup:**
- Railway/Heroku: $25-50
- MongoDB Atlas: $9+ (2GB)
- Vercel Pro: $20
- CloudFlare CDN: $5-20
- **Total: ~$60-100/month**

## Support

For issues during deployment:
1. Check platform-specific documentation
2. Review server logs
3. Verify all environment variables
4. Test locally first
5. Check firewall/security groups

---

**Good luck with your deployment! 🚀**
