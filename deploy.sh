#!/bin/bash

# Indigen Image AI SaaS - Hostinger Deployment Script
# Usage: ./deploy.sh [domain] [api_token]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
DOMAIN=${1:-yourdomain.com}
API_TOKEN=${2:-"WXYWEfLT3JIAMPQu8iQntVNcaqXhRQvOGVjuKeA1bb0dbf53"}
BACKEND_DIR="server"
FRONTEND_DIR="dist"

echo -e "${GREEN}🚀 Starting Hostinger deployment for $DOMAIN${NC}"

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to print step
print_step() {
    echo -e "${YELLOW}📋 $1${NC}"
}

# Function to print success
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Function to print error
print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check prerequisites
print_step "Checking prerequisites..."
if ! command_exists node; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

if ! command_exists npm; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

if ! command_exists mysql; then
    print_warning "MySQL client not found. You'll need to manually import SQL files."
fi

print_success "Prerequisites check passed"

# Build frontend
print_step "Building frontend..."
npm install
npm run build

if [ ! -d "$FRONTEND_DIR" ]; then
    print_error "Frontend build failed - dist directory not found"
    exit 1
fi

print_success "Frontend built successfully"

# Install backend dependencies
print_step "Installing backend dependencies..."
cd "$BACKEND_DIR"
npm install

# Check if setup scripts exist
if [ ! -f "setup-mysql.sql" ]; then
    print_error "setup-mysql.sql not found"
    exit 1
fi

if [ ! -f "setup-admin.sql" ]; then
    print_error "setup-admin.sql not found"
    exit 1
fi

print_success "Backend dependencies installed"

# Create deployment package
print_step "Creating deployment package..."
cd ..

# Create deployment directory structure
mkdir -p deployment-package

cp -r "$FRONTEND_DIR" deployment-package/
cp -r "$BACKEND_DIR" deployment-package/
cp package.json deployment-package/
cp package-lock.json deployment-package/
cp .env.example deployment-package/server/.env.example
cp setup-mysql.sql deployment-package/server/
cp setup-admin.sql deployment-package/server/
cp ADMIN_GUIDE.md deployment-package/
cp MYSQL_DEPLOYMENT.md deployment-package/
cp HOSTINGER_DEPLOYMENT_GUIDE.md deployment-package/

# Create deployment instructions
cat > deployment-package/DEPLOYMENT_INSTRUCTIONS.md << 'EOF'
# 🚀 Quick Deployment Instructions

## 1. Upload Files
Upload this entire folder to your Hostinger account via:
- File Manager (hPanel)
- FTP/SFTP
- Git deployment

## 2. Database Setup
1. Create MySQL database in Hostinger hPanel
2. Import SQL files:
   - `server/setup-mysql.sql`
   - `server/setup-admin.sql`

## 3. Environment Configuration
1. Copy `server/.env.example` to `server/.env`
2. Update with your actual credentials:
   - Database credentials
   - Google Gemini API key
   - Cashfree payment credentials

## 4. Node.js Setup
1. Go to hPanel → Advanced → Node.js
2. Set Application Root: `/server`
3. Set Application Startup File: `server.js`
4. Install dependencies: `npm install`
5. Run setup: `npm run setup`

## 5. Access Your Application
- **Main App**: https://yourdomain.com
- **Admin Dashboard**: https://yourdomain.com/admin
- **Default Admin**: admin / admin123 (change immediately!)

## 6. Post-Deployment
1. Change default admin password
2. Configure API keys in admin dashboard
3. Test payment flow
4. Set up monitoring

## 🆘 Support
- Check `ADMIN_GUIDE.md` for admin dashboard usage
- Check `HOSTINGER_DEPLOYMENT_GUIDE.md` for detailed instructions
- Contact Hostinger support for hosting issues
EOF

# Create environment template
cat > deployment-package/server/.env.template << 'EOF'
# Copy this file to .env and update with your actual values

# Server Configuration
PORT=3000
NODE_ENV=production

# Database (MySQL from Hostinger)
DB_HOST=localhost
DB_PORT=3306
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_DIALECT=mysql

# JWT Secrets (Change these!)
JWT_SECRET=your_super_secret_jwt_key_change_this_immediately
JWT_EXPIRE=7d
ADMIN_JWT_SECRET=your_admin_super_secret_jwt_key_change_this_immediately
ADMIN_JWT_EXPIRE=24h

# Google Gemini API
GEMINI_API_KEY=your_google_gemini_api_key_here

# Cashfree Payment Gateway
CASHFREE_APP_ID=your_cashfree_app_id
CASHFREE_SECRET_KEY=your_cashfree_secret_key
CASHFREE_ENVIRONMENT=PRODUCTION

# Frontend URL
FRONTEND_URL=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM_EMAIL=noreply@yourdomain.com
EOF

# Create package archive
print_step "Creating deployment archive..."
tar -czf "indigen-ai-saas-$DOMAIN.tar.gz" -C deployment-package .

print_success "Deployment package created: indigen-ai-saas-$DOMAIN.tar.gz"

# Create quick setup script
cat > deployment-package/setup.sh << 'EOF'
#!/bin/bash
# Quick setup script for Hostinger

echo "🚀 Setting up Indigen Image AI SaaS..."

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found. Copying from template..."
    cp .env.template .env
    echo "❗ Please edit .env file with your actual credentials before starting the server"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Setup database
echo "📊 Setting up database..."
npm run setup

# Start application
echo "🚀 Starting application..."
npm start
EOF

chmod +x deployment-package/setup.sh

# Cleanup
rm -rf deployment-package

print_success "Deployment package ready!"
print_success "File: indigen-ai-saas-$DOMAIN.tar.gz"
print_success "Size: $(du -h "indigen-ai-saas-$DOMAIN.tar.gz" | cut -f1)"

echo ""
echo -e "${GREEN}🎉 Deployment package created successfully!${NC}"
echo ""
echo "📋 Next Steps:"
echo "1. Upload indigen-ai-saas-$DOMAIN.tar.gz to Hostinger"
echo "2. Extract files to your hosting directory"
echo "3. Follow the instructions in DEPLOYMENT_INSTRUCTIONS.md"
echo "4. Configure your .env file with actual credentials"
echo "5. Run setup.sh to complete installation"
echo ""
echo "🔗 Access URLs:"
echo "   Main App: https://$DOMAIN"
echo "   Admin: https://$DOMAIN/admin"
echo "   Default Admin: admin / admin123 (change immediately!)"
echo ""
echo "📚 Documentation:"
echo "   - ADMIN_GUIDE.md: Admin dashboard usage"
echo "   - HOSTINGER_DEPLOYMENT_GUIDE.md: Detailed deployment guide"
echo "   - MYSQL_DEPLOYMENT.md: MySQL specific instructions"