# Admin Dashboard Setup Guide

## 🎯 Complete Admin Dashboard Features

Your Indigen Image AI SaaS now includes a comprehensive admin dashboard with the following capabilities:

### 📊 Dashboard Overview
- **Real-time Analytics**: User count, revenue, active subscriptions, token usage
- **System Health**: Database status, API connectivity, payment gateway status
- **Recent Activity**: Latest payments, user registrations, system events

### 🔑 API Key Management
- **Google Gemini API**: Configure and manage your AI generation API key
- **Cashfree Payment Gateway**: Manage App ID, Secret Key, and Webhook Secret
- **Email Services**: Configure SMTP settings for notifications
- **Analytics**: Set up Google Analytics and Facebook Pixel
- **Security**: All keys are encrypted and stored securely in the database

### 💰 Token Package Management
- **Create/Edit/Delete**: Full CRUD operations for token packages
- **Pricing Control**: Set custom prices for different token amounts
- **Package Types**: One-time purchases, monthly subscriptions, bonus packages
- **Currency Support**: INR (₹) for Indian market
- **Status Control**: Enable/disable packages instantly

### 👥 User Management
- **User List**: View all registered users with details
- **Token Balance**: Monitor and adjust user token balances
- **Subscription Status**: Track active subscriptions and plans
- **User Actions**: Edit user details, reset tokens, manage subscriptions
- **Search & Filter**: Find users by email, name, or subscription status

### 💳 Payment Management
- **Transaction History**: Complete payment records with status
- **Payment Methods**: Track Cashfree and other payment methods
- **Status Tracking**: Monitor completed, pending, and failed payments
- **Refund Management**: Process refunds and adjustments
- **Revenue Analytics**: Daily, weekly, monthly revenue reports

### ⚙️ System Settings
- **Site Configuration**: Website name, description, contact email
- **Registration Settings**: Enable/disable new user registration
- **Payment Settings**: Toggle payment processing on/off
- **Rate Limiting**: Configure API rate limits per user
- **Maintenance Mode**: Enable maintenance mode with custom message
- **Email Configuration**: SMTP settings for notifications

## 🚀 Quick Setup Instructions

### 1. Database Setup
```bash
cd server
npm install

# Run MySQL setup scripts
mysql -u your_user -p your_database < setup-mysql.sql
mysql -u your_user -p your_database < setup-admin.sql

# Seed admin data
npm run seed
npm run setup-admin
```

### 2. Default Admin Credentials
- **Username**: admin
- **Password**: admin123
- **Access URL**: http://yourdomain.com/admin

⚠️ **IMPORTANT**: Change the default password immediately after first login!

### 3. Initial Configuration Steps

#### Step 1: Access Admin Dashboard
1. Navigate to `/admin` on your deployed application
2. Login with default credentials
3. Change admin password in settings

#### Step 2: Configure API Keys
1. Go to "API Keys" section
2. Add your Google Gemini API key
3. Configure Cashfree payment credentials:
   - App ID from Cashfree dashboard
   - Secret Key from Cashfree dashboard
   - Webhook Secret for payment verification

#### Step 3: Set Up Token Packages
1. Navigate to "Token Packages"
2. Review default packages or create new ones
3. Set appropriate pricing for your market
4. Enable/disable packages as needed

#### Step 4: Configure System Settings
1. Update site name and description
2. Set contact email for support
3. Configure rate limiting (default: 100 requests per 15 minutes)
4. Set up email notifications (SMTP)

## 🔧 Environment Variables for Admin

Add these to your `.env` file:

```bash
# Admin Configuration
ADMIN_JWT_SECRET=your-super-secret-admin-jwt-key
ADMIN_JWT_EXPIRE=24h

# System Settings
SITE_NAME=Indigen Image AI
SITE_DESCRIPTION=AI-powered image generation platform
CONTACT_EMAIL=support@yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_EMAIL=noreply@yourdomain.com
```

## 📊 Admin Dashboard URLs

- **Main Dashboard**: `/admin`
- **API Keys**: `/admin/api-keys`
- **Token Packages**: `/admin/token-packages`
- **User Management**: `/admin/users`
- **Payment History**: `/admin/payments`
- **System Settings**: `/admin/settings`

## 🔐 Security Features

- **JWT Authentication**: Secure admin sessions with 24-hour expiration
- **Role-based Access**: Super admin, admin, and moderator roles
- **Activity Logging**: Track all admin actions for audit
- **Encrypted Storage**: All sensitive keys are encrypted in database
- **Rate Limiting**: Protection against brute force attacks
- **HTTPS Ready**: All admin endpoints work with SSL

## 🎨 Customization Options

### Branding
- Custom site name and description
- Custom contact email and support links
- Custom analytics tracking codes

### Pricing
- Flexible token package creation
- Multiple currency support (INR focused)
- Custom pricing tiers
- Subscription and one-time purchase options

### Notifications
- Email notifications for user actions
- Payment confirmation emails
- System alerts for admins

## 📈 Analytics & Reports

### Revenue Analytics
- Daily revenue tracking
- Monthly subscription reports
- Payment method analysis
- Refund tracking

### User Analytics
- User growth trends
- Token usage patterns
- Subscription retention rates
- Geographic distribution

### System Analytics
- API usage statistics
- Error rate monitoring
- Performance metrics
- Resource utilization

## 🚨 Important Security Notes

1. **Change Default Password**: Immediately after first login
2. **Secure API Keys**: Never expose keys in frontend code
3. **Regular Backups**: Backup your database regularly
4. **Monitor Logs**: Check admin activity logs for suspicious activity
5. **Update Dependencies**: Keep all packages updated
6. **SSL Certificate**: Ensure HTTPS is enabled in production

## 🆘 Support & Troubleshooting

### Common Issues

**Admin Login Not Working**
- Check if admin user exists in database
- Verify JWT secret is configured
- Check browser console for errors

**API Keys Not Saving**
- Verify database connection
- Check server logs for errors
- Ensure proper permissions

**Payment Webhooks Not Working**
- Verify webhook URL is accessible
- Check Cashfree webhook configuration
- Ensure HTTPS is enabled

### Getting Help
- Check server logs: `pm2 logs`
- Verify database: `mysql -u user -p database`
- Test API endpoints: Use Postman or curl
- Check browser developer tools for frontend issues

## 🔄 Next Steps After Setup

1. **Test Payment Flow**: Make a test purchase
2. **Verify Email Notifications**: Test email delivery
3. **Monitor Analytics**: Check dashboard after 24 hours
4. **Set Up Monitoring**: Configure alerts for system issues
5. **Create Documentation**: Document your specific configurations
6. **Train Team**: If you have team members, train them on admin usage

Your admin dashboard is now ready for production use! 🎉