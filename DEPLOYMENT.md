# Production Deployment Guide

## 🚀 Complete Production Setup

This guide will help you deploy the Indigen Image AI SaaS application with authentication, payments, and token management to Hostinger Cloud Hosting.

## 📋 Prerequisites

1. **Hostinger Cloud Hosting** with Node.js support
2. **MongoDB Database** (MongoDB Atlas recommended)
3. **Cashfree Account** for payments
4. **Google Gemini API Key**
5. **Domain Name** (optional but recommended)

## 🔧 Environment Setup

### 1. Backend Environment Variables

Create `.env` file in `/server` directory:

```bash
# Server Configuration
PORT=5000
NODE_ENV=production

# Database (MongoDB Atlas)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/indigen_ai

# JWT Secret (generate strong random string)
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# Google Gemini API
GEMINI_API_KEY=your-google-gemini-api-key

# Cashfree Payment Gateway
CASHFREE_APP_ID=your-cashfree-app-id
CASHFREE_SECRET_KEY=your-cashfree-secret-key
CASHFREE_ENVIRONMENT=PRODUCTION

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 2. Frontend Environment Variables

Create `.env` file in root directory:

```bash
VITE_API_URL=https://yourdomain.com/api
```

## 🏗️ Architecture Overview

```
Frontend (React + Vite) → Backend (Node.js + Express) → Database (MongoDB)
                                    ↓
                            Payment Gateway (Cashfree)
                                    ↓
                            AI Services (Google Gemini)
```

## 📦 Installation & Setup

### Backend Setup

1. **Install backend dependencies:**
```bash
cd server
npm install
```

2. **Seed initial data:**
```bash
npm run seed
```

3. **Start backend server:**
```bash
npm start
```

### Frontend Setup

1. **Install frontend dependencies:**
```bash
npm install
```

2. **Build for production:**
```bash
npm run build
```

## 🚀 Hostinger Deployment

### Option 1: Full Stack Deployment (Recommended)

#### Step 1: Upload Backend

1. **Connect to Hostinger via SSH:**
```bash
ssh username@yourdomain.com
```

2. **Create application directory:**
```bash
mkdir -p ~/apps/indigen-ai
cd ~/apps/indigen-ai
```

3. **Upload backend files:**
```bash
# Upload server directory contents
scp -r server/* username@yourdomain.com:~/apps/indigen-ai/
```

4. **Install backend dependencies:**
```bash
npm install --production
```

5. **Create PM2 process:**
```bash
npm install -g pm2
pm2 start server.js --name indigen-ai-backend
pm2 save
pm2 startup
```

#### Step 2: Upload Frontend

1. **Build frontend locally:**
```bash
npm run build
```

2. **Upload build files:**
```bash
# Upload dist folder to public_html
scp -r dist/* username@yourdomain.com:~/public_html/
```

#### Step 3: Configure Nginx

Create `/etc/nginx/conf.d/indigen-ai.conf`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend
    location / {
        root /home/username/public_html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # SSL Configuration (after SSL setup)
    listen 443 ssl http2;
    ssl_certificate /path/to/ssl/certificate.crt;
    ssl_certificate_key /path/to/ssl/private.key;
}
```

### Option 2: Docker Deployment

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  backend:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
    env_file:
      - ./server/.env
    depends_on:
      - mongodb

  frontend:
    build: .
    ports:
      - "80:80"
    depends_on:
      - backend

  mongodb:
    image: mongo:5
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=password
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
```

## 🔐 Security Configuration

### 1. SSL Certificate

**Using Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### 2. Firewall Configuration

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 3. Environment Security

- Never commit `.env` files to git
- Use strong JWT secrets
- Enable rate limiting
- Validate all inputs

## 💳 Cashfree Payment Setup

### 1. Create Cashfree Account
- Visit [cashfree.com](https://www.cashfree.com)
- Complete KYC verification
- Get App ID and Secret Key

### 2. Configure Webhook
- Set webhook URL: `https://yourdomain.com/api/payments/webhook`
- Enable required events

### 3. Test Payments
- Use test credentials first
- Switch to production after testing

## 🗄️ Database Setup

### MongoDB Atlas Setup

1. **Create cluster:**
   - Visit [mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Create free cluster
   - Add your IP to whitelist

2. **Create database user:**
   - Database: `indigen_ai`
   - User: `app_user`
   - Strong password

3. **Get connection string:**
   ```
   mongodb+srv://app_user:password@cluster.mongodb.net/indigen_ai?retryWrites=true&w=majority
   ```

## 🔄 CI/CD Pipeline (Optional)

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Hostinger

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          npm install
          cd server && npm install
      
      - name: Build frontend
        run: npm run build
      
      - name: Deploy to Hostinger
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOSTINGER_HOST }}
          username: ${{ secrets.HOSTINGER_USER }}
          key: ${{ secrets.HOSTINGER_SSH_KEY }}
          script: |
            cd ~/apps/indigen-ai
            git pull origin main
            npm install --production
            cd server && npm install --production
            pm2 restart indigen-ai-backend
            cd ../ && npm run build
            cp -r dist/* ~/public_html/
```

## 📊 Monitoring & Analytics

### 1. PM2 Monitoring
```bash
pm2 monit
pm2 logs
```

### 2. Database Monitoring
- Use MongoDB Atlas dashboard
- Set up alerts for performance issues

### 3. Error Tracking
- Implement Sentry or similar service
- Monitor API response times

## 🚨 Troubleshooting

### Common Issues

1. **CORS errors:**
   - Check FRONTEND_URL in backend .env
   - Ensure HTTPS is used in production

2. **Database connection:**
   - Verify MongoDB connection string
   - Check IP whitelist in MongoDB Atlas

3. **Payment failures:**
   - Verify Cashfree credentials
   - Check webhook URL accessibility

4. **Token balance not updating:**
   - Check webhook configuration
   - Verify payment verification

### Debug Commands

```bash
# Check backend logs
pm2 logs indigen-ai-backend

# Check MongoDB connection
mongo "mongodb+srv://..." --eval "db.stats()"

# Test API endpoints
curl -X GET https://yourdomain.com/api/auth/me
```

## 📞 Support & Maintenance

### Regular Tasks
- Monitor token usage and payments
- Update dependencies monthly
- Backup database weekly
- Review security logs

### Scaling Options
- Add Redis for caching
- Implement CDN for assets
- Add load balancer
- Use MongoDB replica sets

## 🎯 Next Steps

1. **Complete setup** following this guide
2. **Test all features** thoroughly
3. **Set up monitoring**
4. **Configure backups**
5. **Launch marketing**

## 📞 Need Help?

- **Documentation:** Check individual component READMEs
- **Issues:** Create GitHub issues for bugs
- **Support:** Contact development team

---

**Happy deploying! 🚀**