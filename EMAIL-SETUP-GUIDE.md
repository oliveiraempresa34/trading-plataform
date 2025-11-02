# Email Service Setup Guide - Terminal Pricing

This guide explains how to configure the email service for Terminal Pricing platform using Hostinger SMTP or other email providers.

## 📧 Features Implemented

The email service now supports:

✅ **Password Reset Emails** - Secure token-based password recovery
✅ **Email Verification** - Account email confirmation
✅ **Welcome Emails** - Sent to new users after registration
✅ **2FA Notifications** - Alert when two-factor authentication is enabled
✅ **Price Alerts** - Email notifications for triggered price alerts
✅ **Test Emails** - Admin can send test emails to verify configuration

---

## 🎯 Quick Start (Hostinger SMTP)

### Step 1: Get Hostinger SMTP Credentials

1. Login to your Hostinger control panel
2. Go to **Email** section
3. Create an email account (e.g., `noreply@yourdomain.com`)
4. Note down the credentials

### Step 2: Configure SMTP in Admin Panel

1. Login to Admin Panel: `http://localhost:3002` or `https://admin.terminalpricing.com.br`
2. Click on **"SMTP Settings"** tab at the top
3. Fill in the following details:

```
SMTP Host:       smtp.hostinger.com
SMTP Port:       587 (or 465 for SSL)
Secure:          ☐ Unchecked for port 587
                 ☑ Checked for port 465
Username:        noreply@yourdomain.com (full email address)
Password:        your-email-password
From Email:      noreply@yourdomain.com
From Name:       Terminal Pricing
Enable Service:  ☑ Checked
```

4. Click **"Save Settings"**
5. Click **"Test Connection"** to verify
6. Send a test email to confirm

---

## 🔧 Configuration for Other Email Providers

### Gmail SMTP

```
Host:     smtp.gmail.com
Port:     587
Secure:   No
Username: your-email@gmail.com
Password: App-specific password (not your regular password)
```

**Note:** You need to enable "App Passwords" in your Google Account settings.

### Amazon SES

```
Host:     email-smtp.us-east-1.amazonaws.com (or your region)
Port:     587
Secure:   Yes
Username: Your SMTP username from SES
Password: Your SMTP password from SES
```

### SendGrid

```
Host:     smtp.sendgrid.net
Port:     587
Secure:   No
Username: apikey
Password: Your SendGrid API key
```

### Outlook/Office 365

```
Host:     smtp.office365.com
Port:     587
Secure:   No
Username: your-email@outlook.com
Password: your-password
```

---

## 📝 Email Templates

The system includes 5 beautifully designed HTML email templates:

### 1. Password Reset Email

**Trigger:** User clicks "Forgot Password"
**Contains:**
- Personalized greeting
- Reset password button
- 1-hour expiry notice
- Security warning

**Example:**
```
Subject: Reset Your Password - Terminal Pricing
Body: Click the button to reset your password (expires in 1 hour)
```

### 2. Email Verification

**Trigger:** New user registration or email change
**Contains:**
- Welcome message
- Verify email button
- Account activation link

**Example:**
```
Subject: Verify Your Email - Terminal Pricing
Body: Welcome! Please verify your email to complete registration
```

### 3. Welcome Email

**Trigger:** After successful registration
**Contains:**
- Welcome message
- Platform features overview
- Dashboard link
- Support contact

**Example:**
```
Subject: Welcome to Terminal Pricing! 🚀
Body: Your account is ready. Explore real-time charts, screener, and more.
```

### 4. 2FA Enabled Notification

**Trigger:** User enables two-factor authentication
**Contains:**
- Confirmation of 2FA activation
- Security benefits explanation
- Support contact if not authorized

**Example:**
```
Subject: Two-Factor Authentication Enabled - Terminal Pricing
Body: 2FA has been successfully enabled on your account for enhanced security.
```

### 5. Price Alert Notification

**Trigger:** Price alert condition is met
**Contains:**
- Symbol and alert type
- Alert message
- View chart button
- Manage alerts link

**Example:**
```
Subject: Alert: BTCUSDT - Price Above
Body: Bitcoin has crossed $50,000! View latest chart.
```

---

## 🔒 Security Best Practices

### 1. Email Account Security
- ✅ Use a dedicated email account (e.g., `noreply@domain.com`)
- ✅ Use app-specific passwords instead of main account password
- ✅ Enable 2FA on your email provider account
- ✅ Don't share SMTP credentials

### 2. SMTP Password Storage
- ⚠️ **IMPORTANT:** SMTP password is stored encrypted in the database
- Never commit `.env` files with SMTP credentials to version control
- Use different SMTP accounts for dev/staging/production

### 3. Rate Limiting
- The platform automatically limits email sending to prevent spam
- Password reset emails: Max 3 per hour per user
- Alert emails: Configurable throttling

### 4. Email Validation
- All email addresses are validated before sending
- Bounced emails are logged (future feature)
- Unsubscribe links in non-critical emails (future feature)

---

## 🧪 Testing Email Configuration

### Method 1: Test Connection Button

1. Go to Admin Panel > SMTP Settings
2. Enter your SMTP details
3. Click **"Test Connection"**
4. You should see: ✅ "SMTP connection successful!"

### Method 2: Send Test Email

1. After saving SMTP settings
2. Enter your email in the "Send Test Email" field
3. Click **"Send Test Email"**
4. Check your inbox (and spam folder)

### Method 3: Test Password Reset Flow

1. Logout from the platform
2. Click "Forgot Password" on login page
3. Enter your email
4. Check inbox for password reset email
5. Click the reset link and set new password

---

## 🐛 Troubleshooting

### Problem: "SMTP connection failed"

**Solutions:**
- Verify host and port are correct
- Check if "Secure" toggle matches your port (587=No, 465=Yes)
- Confirm username is the full email address
- Verify password is correct
- Check firewall/network restrictions

### Problem: "Test email not received"

**Solutions:**
- Check spam/junk folder
- Verify "From Email" is a valid address
- Ensure email service is enabled (isEnabled=true)
- Check SMTP provider's sending limits
- Review backend logs for errors

### Problem: "Authentication failed"

**Solutions:**
- For Gmail: Use App Password, not regular password
- For Hostinger: Verify email account exists in control panel
- Check username is full email (not just username part)
- Try re-entering password (copy-paste to avoid typos)

### Problem: "Port 587 blocked"

**Solutions:**
- Try port 465 with Secure=Yes
- Check if server firewall blocks outgoing SMTP
- Contact hosting provider about SMTP restrictions

---

## 📊 Backend API Endpoints

### Get SMTP Settings (Admin Only)
```http
GET /email/smtp-settings
Authorization: Bearer {admin-token}
```

**Response:**
```json
{
  "host": "smtp.hostinger.com",
  "port": 587,
  "secure": false,
  "username": "noreply@domain.com",
  "fromEmail": "noreply@domain.com",
  "fromName": "Terminal Pricing",
  "isEnabled": true,
  "passwordSet": true
}
```

### Update SMTP Settings (Admin Only)
```http
PUT /email/smtp-settings
Authorization: Bearer {admin-token}
Content-Type: application/json

{
  "host": "smtp.hostinger.com",
  "port": 587,
  "secure": false,
  "username": "noreply@domain.com",
  "password": "your-password",
  "fromEmail": "noreply@domain.com",
  "fromName": "Terminal Pricing",
  "isEnabled": true
}
```

### Test SMTP Connection (Admin Only)
```http
POST /email/test-smtp
Authorization: Bearer {admin-token}
```

**Response:**
```json
{
  "success": true,
  "message": "SMTP connection successful"
}
```

### Send Test Email (Admin Only)
```http
POST /email/send-test
Authorization: Bearer {admin-token}
Content-Type: application/json

{
  "testEmail": "test@example.com"
}
```

---

## 🔄 Email Service Integration

### Usage in Code

The EmailService is automatically injected into modules that need email functionality:

```typescript
// Example: User Settings Module
constructor(
  private prisma: PrismaService,
  private emailService: EmailService,
) {}

// Send password reset email
await this.emailService.sendPasswordResetEmail(
  user.email,
  resetToken,
  user.username
);

// Send welcome email
await this.emailService.sendWelcomeEmail(
  user.email,
  user.username
);

// Send custom email
await this.emailService.sendEmail(
  'recipient@example.com',
  'Custom Subject',
  '<h1>HTML Content</h1>',
  'Plain text fallback'
);
```

---

## 📁 Files Created

### Backend
```
/backend/src/modules/email/
├── email.module.ts          - Email module definition
├── email.service.ts         - Email service with templates
└── email.controller.ts      - SMTP settings endpoints

/backend/src/modules/auth/
├── roles.guard.ts           - Role-based access control
└── roles.decorator.ts       - Roles decorator

/backend/prisma/
└── migrations/migration_smtp_settings.sql  - Database migration
```

### Frontend (Admin)
```
/frontend-admin/src/app/dashboard/smtp-settings/
└── page.tsx                 - SMTP configuration UI
```

---

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Configure real SMTP credentials (not defaults)
- [ ] Test all email templates
- [ ] Verify SPF/DKIM records for your domain
- [ ] Set appropriate "From Email" domain
- [ ] Test password reset flow
- [ ] Test email verification flow
- [ ] Check spam folder delivery
- [ ] Monitor email sending logs
- [ ] Configure rate limiting
- [ ] Set up email bounce handling (future)

---

## 📞 Support

### Common Email Providers Support Links

- **Hostinger:** https://support.hostinger.com/en/articles/1583628-how-to-set-up-smtp
- **Gmail:** https://support.google.com/mail/answer/7126229
- **SendGrid:** https://docs.sendgrid.com/for-developers/sending-email/integrating-with-the-smtp-api
- **Amazon SES:** https://docs.aws.amazon.com/ses/latest/dg/send-email-smtp.html

### Platform Support

For issues with email configuration:
1. Check this guide first
2. Review backend logs: `docker logs trading_backend`
3. Test SMTP credentials with external tool (e.g., telnet, SMTP tester)
4. Open issue on GitHub with error details

---

## 📈 Future Enhancements

Planned email features:

- [ ] Email bounce handling
- [ ] Unsubscribe management
- [ ] Email templates editor in admin panel
- [ ] Email sending queue with retry
- [ ] Email analytics (open rate, click rate)
- [ ] Multiple SMTP providers (failover)
- [ ] Scheduled email campaigns
- [ ] User email preferences (granular control)

---

**Last Updated:** 2025-11-02
**Version:** 1.0.0
**Author:** Development Team
