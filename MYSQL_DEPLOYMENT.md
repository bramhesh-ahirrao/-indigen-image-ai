# MySQL Deployment Guide for Hostinger

## 🎯 Hostinger MySQL Setup (Complete Guide)

This guide specifically covers deploying the Indigen Image AI SaaS with **MySQL database** on **Hostinger Cloud Hosting**.

## 📋 Prerequisites

1. **Hostinger Shared/Cloud Hosting** account
2. **Domain name** (optional but recommended)
3. **Cashfree merchant account** for payments
4. **Google Gemini API key**

## 🗄️ MySQL Database Setup

### Step 1: Create MySQL Database in Hostinger

1. **Login to Hostinger hPanel**
2. **Navigate to Databases → MySQL Databases**
3. **Create new database:**
   - Database name: `indigen_ai` (or auto-generated like `u123456789_indigen_ai`)
   - Username: `indigen_user` (or auto-generated)
   - Password: Generate strong password
   - Host: Usually `localhost` (check Hostinger documentation)

4. **Save these credentials:**
   - Database name
   - Username
   - Password
   - Host (usually `localhost`)

### Step 2: Import Database Schema

**Option A: Using Hostinger File Manager**
1. Upload `server/setup-mysql.sql` to your hosting
2. Use Hostinger's phpMyAdmin to import the file

**Option B: Using phpMyAdmin**
1. Access phpMyAdmin from Hostinger hPanel
2. Select your database
3. Import `server/setup-mysql.sql`

**Option C: Manual SQL Execution**
```sql
-- Run these commands in phpMyAdmin or MySQL client
USE your_database_name;

-- The setup-mysql.sql file contains all table schemas
-- It will automatically create:
-- - Users table
-- - TokenPackages table  
-- - Payments table
-- - TokenUsages table
-- - Default token packages
```

## 🔧 Backend Configuration

### Step 1: Update Environment Variables

Create `.env` file in `/server` directory:

```bash
# Server Configuration
PORT=5000
NODE_ENV=production

# MySQL Database (Hostinger)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=u123456789_indigen_ai  # Your Hostinger database name
DB_USER=u123456789_indigen_user  # Your Hostinger username
DB_PASSWORD=your_mysql_password  # Your Hostinger password
DB_DIALECT=mysql

# JWT Secret (generate strong random string)
JWT_SECRET=your-super-secret-jwt-key-here-change-this
JWT_EXPIRE=7d

# Google Gemini API
GEMINI_API_KEY=your-google-gemini-api-key

# Cashfree Payment Gateway
CASHFREE_APP_ID=your-cashfree-app-id
CASHFREE_SECRET_KEY=your-cashfree-secret-key
CASHFREE_ENVIRONMENT=PRODUCTION  # Use SANDBOX for testing

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Seed Database

```bash
# This will create tables and insert default token packages
npm run seed
```

## 🚀 Hostinger Deployment Steps

### Step 1: Upload Backend Files

**Via File Manager:**
1. Access Hostinger File Manager
2. Create folder: `public_html/api` or `~/apps/indigen-ai`
3. Upload all server files to this folder

**Via SSH (if available):**
```bash
# Connect to Hostinger
ssh username@yourdomain.com

# Create app directory
mkdir -p ~/apps/indigen-ai
cd ~/apps/indigen-ai

# Upload files (from local machine)
scp -r server/* username@yourdomain.com:~/apps/indigen-ai/
```

### Step 2: Install Dependencies on Hostinger

**Via SSH:**
```bash
cd ~/apps/indigen-ai
npm install --production
```

**Via File Manager:**
1. Upload `package.json` and `package-lock.json`
2. Use Hostinger's terminal or contact support for npm install

### Step 3: Start Backend Server

**Option A: Using PM2 (Recommended)**
```bash
# Install PM2 globally
npm install -g pm2

# Start the server
pm2 start server.js --name indigen-ai-backend

# Save PM2 configuration
pm2 save
pm2 startup
```

**Option B: Using Node.js directly**
```bash
node server.js &
```

### Step 4: Configure Nginx (Hostinger VPS/Cloud)

Create or update `/etc/nginx/conf.d/indigen-ai.conf`:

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

## 🔐 SSL Certificate Setup

**Using Hostinger's Free SSL:**
1. Go to Hostinger hPanel → SSL
2. Enable SSL for your domain
3. It will automatically configure certificates

**Using Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

## 📊 Database Management

### Check Database Connection
```bash
# Test MySQL connection
mysql -u your_username -p -h localhost your_database_name

# Check if tables exist
SHOW TABLES;
SELECT * FROM TokenPackages;
```

### Troubleshooting Database Issues

**Common MySQL Errors:**
1. **Access denied:** Check username/password
2. **Connection refused:** Check host (usually localhost)
3. **Table doesn't exist:** Run seed script
4. **Permission denied:** Contact Hostinger support

## 🧪 Testing Your Setup

### 1. Test Database Connection
```bash
cd server
node -e "
const { connectDB } = require('./config/database');
connectDB().then(() => console.log('✅ Database connected!')).catch(console.error);
"
```

### 2. Test API Endpoints
```bash
# Test token packages
curl https://yourdomain.com/api/packages

# Test user registration
curl -X POST https://yourdomain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

### 3. Test Payment Flow
```bash
# Create test order (requires authentication)
curl -X POST https://yourdomain.com/api/payments/create-order \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"packageId":1}'
```

## 🚨 Common Hostinger MySQL Issues & Solutions

### Issue 1: "Access denied for user"
**Solution:**
- Verify username/password in .env
- Check if user has proper permissions
- Contact Hostinger support if needed

### Issue 2: "Can't connect to MySQL server"
**Solution:**
- Use `localhost` as host (not 127.0.0.1)
- Check if MySQL service is running
- Verify port 3306 is open

### Issue 3: "Table doesn't exist"
**Solution:**
- Run the seed script: `npm run seed`
- Check if database was created correctly
- Verify table names match Sequelize models

### Issue 4: "ER_TOO_MANY_CONNECTIONS"
**Solution:**
- Reduce connection pool size in Sequelize config
- Contact Hostinger to increase connection limits

## 📞 Hostinger Support Resources

**For MySQL Issues:**
- Hostinger Knowledge Base: [MySQL Database Guide](https://support.hostinger.com/articles/mysql-database)
- Live Chat Support: Available 24/7
- Email: support@hostinger.com

**For Node.js Deployment:**
- Hostinger VPS tutorials
- Shared hosting Node.js guides
- Community forums

## 🎯 Quick Start Checklist

- [ ] Create MySQL database in Hostinger
- [ ] Import database schema
- [ ] Update .env with MySQL credentials
- [ ] Install backend dependencies
- [ ] Seed database with token packages
- [ ] Start backend server
- [ ] Configure Nginx (if needed)
- [ ] Test all API endpoints
- [ ] Deploy frontend
- [ ] Test complete flow

## 🚀 Next Steps

1. **Complete setup** following this guide
2. **Test payment flow** with Cashfree test mode
3. **Configure SSL certificate**
4. **Set up monitoring**
5. **Launch your SaaS!**

**Need help?** Contact Hostinger support or check their extensive documentation for MySQL and Node.js deployment guides.