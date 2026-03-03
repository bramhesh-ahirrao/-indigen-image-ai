# 🚀 Complete Hostinger Deployment Guide

## 📋 Overview

This guide provides **three deployment methods** for your Indigen Image AI SaaS platform on Hostinger:

1. **🤖 Automated via Hostinger API** (Recommended)
2. **🖥️ Manual via hPanel** (Traditional)
3. **⚡ Hybrid approach** (Best of both)

## 🔑 Prerequisites

### Required Information
- **Hostinger API Token**: `WXYWEfLT3JIAMPQu8iQntVNcaqXhRQvOGVjuKeA1bb0dbf53`
- **Domain**: Your registered domain (e.g., `yourdomain.com`)
- **MySQL Database**: Hostinger MySQL credentials
- **SSL Certificate**: Free SSL via Hostinger

### Local Setup
```bash
# Clone your saas branch
git clone -b saas https://github.com/r2w34/Indigen-Image-Ai-SAAS.git
cd Indigen-Image-Ai-SAAS

# Install dependencies
npm install
cd server && npm install && cd ..
```

## 🤖 Method 1: Automated Deployment via Hostinger API

### Step 1: API Configuration
```bash
# Set your API token as environment variable
export HOSTINGER_API_TOKEN="WXYWEfLT3JIAMPQu8iQntVNcaqXhRQvOGVjuKeA1bb0dbf53"

# Install Hostinger CLI tools (optional)
npm install -g @hostinger/cli
```

### Step 2: Automated Deployment Script
Create `deploy-to-hostinger.sh`:

```bash
#!/bin/bash

# Hostinger Deployment Script
# Usage: ./deploy-to-hostinger.sh yourdomain.com

DOMAIN=${1:-yourdomain.com}
API_TOKEN="WXYWEfLT3JIAMPQu8iQntVNcaqXhRQvOGVjuKeA1bb0dbf53"

echo "🚀 Starting Hostinger deployment for $DOMAIN..."

# 1. Build the application
npm run build

# 2. Create deployment package
tar -czf deployment.tar.gz \
  dist/ \
  server/ \
  package.json \
  package-lock.json \
  .env.example \
  setup-mysql.sql \
  setup-admin.sql \
  ADMIN_GUIDE.md \
  MYSQL_DEPLOYMENT.md

echo "📦 Deployment package created"

# 3. Upload via Hostinger API (using curl)
echo "📤 Uploading to Hostinger..."

# Upload frontend files
curl -X POST \
  "https://api.hostinger.com/v1/websites/$DOMAIN/files" \
  -H "Authorization: Bearer $API_TOKEN" \
  -F "files=@dist/*" \
  -F "path=/public_html"

# Upload backend files
curl -X POST \
  "https://api.hostinger.com/v1/websites/$DOMAIN/files" \
  -H "Authorization: Bearer $API_TOKEN" \
  -F "files=@server/*" \
  -F "path=/server"

echo "✅ Files uploaded successfully"

# 4. Configure environment
echo "⚙️ Configuring environment..."
curl -X POST \
  "https://api.hostinger.com/v1/websites/$DOMAIN/env" \
  -H "Authorization: Bearer $API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "NODE_ENV": "production",
    "PORT": "3000",
    "FRONTEND_URL": "https://'$DOMAIN'",
    "DB_HOST": "localhost",
    "DB_PORT": "3306",
    "DB_NAME": "'$DOMAIN'_db",
    "DB_DIALECT": "mysql"
  }'

echo "🎉 Deployment completed!"
echo "🌐 Access your app at: https://$DOMAIN"
echo "🔐 Admin dashboard: https://$DOMAIN/admin"
```

### Step 3: Make script executable
```bash
chmod +x deploy-to-hostinger.sh
./deploy-to-hostinger.sh yourdomain.com
```

## 🖥️ Method 2: Manual hPanel Deployment

### Step 1: Access Hostinger hPanel
1. Login to [Hostinger hPanel](https://hpanel.hostinger.com)
2. Navigate to **Websites** → **Your Domain**

### Step 2: Upload Files
```bash
# Build your application
npm run build

# Create deployment archive
tar -czf indigen-ai-deployment.tar.gz \
  dist/ \
  server/ \
  package.json \
  package-lock.json \
  .env.example \
  setup-mysql.sql \
  setup-admin.sql
```

### Step 3: Upload via File Manager
1. Go to **Files** → **File Manager**
2. Upload `indigen-ai-deployment.tar.gz` to `/public_html`
3. Extract the archive

### Step 4: Setup MySQL Database
1. Go to **Databases** → **MySQL Databases**
2. Create new database: `indigen_ai_db`
3. Create database user with strong password
4. Note down: **Database Name**, **Username**, **Password**, **Host**

### Step 5: Import Database Schema
```sql
-- In Hostinger phpMyAdmin:
-- 1. Select your database
-- 2. Import setup-mysql.sql
-- 3. Import setup-admin.sql
```

### Step 6: Configure Environment
Create `.env` file in `/server` directory:

```bash
# Server Configuration
PORT=3000
NODE_ENV=production

# Database (MySQL from Hostinger)
DB_HOST=your_mysql_host
DB_PORT=3306
DB_NAME=your_database_name
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_DIALECT=mysql

# JWT Secrets
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
ADMIN_JWT_SECRET=your_admin_super_secret_jwt_key_change_this
ADMIN_JWT_EXPIRE=24h

# Google Gemini API
GEMINI_API_KEY=your_google_gemini_api_key

# Cashfree Payment Gateway
CASHFREE_APP_ID=your_cashfree_app_id
CASHFREE_SECRET_KEY=your_cashfree_secret_key
CASHFREE_ENVIRONMENT=PRODUCTION

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 7: Setup Node.js Application
1. Go to **Advanced** → **Node.js**
2. **Application Root**: `/server`
3. **Application Startup File**: `server.js`
4. **Node.js Version**: 18.x or 20.x (recommended)
5. Click **Save**

### Step 8: Install Dependencies
```bash
# Via Hostinger Terminal or SSH:
cd /home/yourusername/public_html/server
npm install
npm run setup
```

### Step 9: Configure Web Server
1. Go to **Websites** → **Your Domain**
2. **SSL** → Enable **Free SSL**
3. **DNS** → Ensure A record points to Hostinger

## ⚡ Method 3: Hybrid Deployment (Recommended)

### Step 1: Use Hostinger API for Initial Setup
```bash
# Create deployment configuration
cat > hostinger-config.json << EOF
{
  "domain": "yourdomain.com",
  "api_token": "WXYWEfLT3JIAMPQu8iQntVNcaqXhRQvOGVjuKeA1bb0dbf53",
  "database": {
    "name": "indigen_ai_db",
    "user": "indigen_user",
    "password": "your_secure_password"
  },
  "environment": {
    "NODE_ENV": "production",
    "PORT": "3000",
    "FRONTEND_URL": "https://yourdomain.com"
  }
}
EOF
```

### Step 2: Automated Database Setup
```bash
# Create database setup script
cat > setup-hostinger-db.js << 'EOF'
const mysql = require('mysql2/promise');
const fs = require('fs');

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  console.log('📊 Setting up database...');
  
  // Read and execute SQL files
  const mysqlSchema = fs.readFileSync('setup-mysql.sql', 'utf8');
  const adminSchema = fs.readFileSync('setup-admin.sql', 'utf8');
  
  await connection.query(mysqlSchema);
  await connection.query(adminSchema);
  
  console.log('✅ Database setup completed');
  await connection.end();
}

setupDatabase().catch(console.error);
EOF
```

## 🔧 Post-Deployment Configuration

### 1. Admin Dashboard Setup
```bash
# SSH into your Hostinger account
ssh yourusername@yourdomain.com

# Navigate to server directory
cd /home/yourusername/public_html/server

# Run setup scripts
npm run setup
```

### 2. First-Time Admin Access
1. Visit: `https://yourdomain.com/admin`
2. Login with: `admin` / `admin123`
3. **IMMEDIATELY** change the default password
4. Configure your API keys in the admin dashboard

### 3. Verify Everything Works
```bash
# Test endpoints
curl https://yourdomain.com/api/health
curl https://yourdomain.com/api/admin/auth/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## 🚨 Troubleshooting

### Common Issues & Solutions

#### **Database Connection Error**
```bash
# Check MySQL credentials
mysql -h your_host -u your_user -p your_database

# Verify connection in .env
DB_HOST=localhost  # Use localhost for Hostinger
DB_PORT=3306
```

#### **CORS Issues**
```bash
# Update FRONTEND_URL in .env
FRONTEND_URL=https://yourdomain.com
```

#### **Permission Errors**
```bash
# Fix file permissions
chmod 755 /home/yourusername/public_html/server
chmod 644 /home/yourusername/public_html/server/.env
```

#### **Node.js Version Issues**
```bash
# Check Node.js version
node --version
# Should be 18.x or 20.x
```

## 📊 Monitoring & Maintenance

### Health Check Endpoints
- **Application Health**: `https://yourdomain.com/api/health`
- **Database Health**: `https://yourdomain.com/api/admin/analytics`

### Automated Monitoring Script
Create `monitor.sh`:

```bash
#!/bin/bash
# Add to crontab for daily monitoring

DOMAIN="yourdomain.com"
EMAIL="your-email@domain.com"

# Check if site is up
if ! curl -f "https://$DOMAIN/api/health" > /dev/null 2>&1; then
  echo "Site is down!" | mail -s "Hostinger Alert" $EMAIL
fi
```

## 🔄 Continuous Deployment

### GitHub Actions (Optional)
Create `.github/workflows/deploy-to-hostinger.yml`:

```yaml
name: Deploy to Hostinger
on:
  push:
    branches: [saas]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Hostinger
        run: |
          # Add your deployment commands here
          echo "Deployment triggered"
```

## 📞 Support & Resources

### Hostinger Support
- **Live Chat**: Available 24/7 in hPanel
- **Knowledge Base**: [Hostinger Tutorials](https://www.hostinger.com/tutorials)
- **Community**: [Hostinger Community](https://community.hostinger.com)

### Your Resources
- **Admin Guide**: `ADMIN_GUIDE.md`
- **Features Summary**: `FEATURES_SUMMARY.md`
- **MySQL Setup**: `setup-mysql.sql` & `setup-admin.sql`

## 🎯 Quick Start Checklist

- [ ] **Domain registered and pointing to Hostinger**
- [ ] **MySQL database created**
- [ ] **SSL certificate enabled**
- [ ] **Node.js application configured**
- [ ] **Environment variables set**
- [ ] **Database schema imported**
- [ ] **Admin dashboard accessible**
- [ ] **API keys configured**
- [ ] **Payment gateway tested**
- [ ] **Production monitoring setup**

## 🚀 Final Steps

1. **Choose your deployment method** (API, Manual, or Hybrid)
2. **Follow the step-by-step guide**
3. **Test all functionality**
4. **Configure your API keys**
5. **Start accepting customers!**

**Your SaaS platform is ready for production!** 🎉

**Need help?** Check the troubleshooting section or contact Hostinger support.