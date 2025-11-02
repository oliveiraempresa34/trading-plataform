# Trading Platform - Quick Start Guide

This is a quick reference guide to get the Trading Platform up and running. For detailed deployment information, see [BUILD-DEPLOY.md](BUILD-DEPLOY.md).

---

## 🚀 Quick Start (Development)

### Prerequisites

- Docker & Docker Compose
- Node.js 20+
- PostgreSQL 16 (or use Docker)
- Redis 7 (or use Docker)

### 1. Clone and Setup

```bash
# Clone repository
git clone <repository-url>
cd trading-platform

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### 2. Start Services with Docker

```bash
# Start database services
docker-compose up -d postgres redis

# Wait for services to be ready
sleep 30

# Apply database migrations
./migrate.sh
```

### 3. Build and Run Applications

#### Option A: Using Shell Script
```bash
# Build all applications
./build.sh

# Start backend in development mode
cd backend
npm run start:dev

# In another terminal, start frontend-app
cd frontend-app
npm run dev

# In another terminal, start frontend-admin
cd frontend-admin
npm run dev
```

#### Option B: Manual Steps
```bash
# Backend
cd backend
npm ci
npx prisma generate
npm run start:dev

# Frontend App (new terminal)
cd frontend-app
npm ci
npm run dev

# Frontend Admin (new terminal)
cd frontend-admin
npm ci
npm run dev
```

### 4. Access Applications

- **Backend API**: http://localhost:3001
- **Swagger Docs**: http://localhost:3001/api/docs
- **Frontend App**: http://localhost:3000
- **Admin Panel**: http://localhost:3002

---

## 🏭 Production Deployment

### Quick Production Deploy

```bash
# 1. Update environment variables for production
nano .env

# 2. Deploy everything
./deploy.sh
```

The deploy script will:
- Validate environment
- Backup existing database
- Build Docker images
- Apply migrations
- Start all services
- Verify health checks

### Manual Production Steps

```bash
# 1. Start database
docker-compose -f docker-compose.prod.yml up -d postgres redis
sleep 30

# 2. Apply migrations
./migrate.sh

# 3. Start all services
docker-compose -f docker-compose.prod.yml up -d --build

# 4. Check status
docker-compose -f docker-compose.prod.yml ps
```

---

## ⚙️ Initial Configuration

### Create Admin User

```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@trading.com",
    "password": "SecureAdminPass123!",
    "firstName": "Admin",
    "lastName": "User",
    "role": "ADMIN"
  }'
```

### Configure SMTP Settings

1. Navigate to: http://localhost:3002/dashboard/smtp-settings
2. Enter your SMTP credentials (Hostinger, Gmail, etc.)
3. Test connection
4. Save settings

**Hostinger SMTP:**
- Host: `smtp.hostinger.com`
- Port: `587`
- Secure: `false` (TLS)
- Username: `your-email@yourdomain.com`
- Password: `your-email-password`

---

## 🔧 Common Commands

### Development

```bash
# Start database only
docker-compose up -d postgres redis

# View logs
docker-compose logs -f backend

# Stop all services
docker-compose down

# Reset database (WARNING: Deletes all data)
docker-compose down -v
docker-compose up -d postgres redis
./migrate.sh
```

### Production

```bash
# View all services
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Restart a service
docker-compose -f docker-compose.prod.yml restart backend

# Stop all services
docker-compose -f docker-compose.prod.yml down

# Backup database
docker exec trading_postgres_prod pg_dump -U trading_user trading_platform > backup.sql
```

### Database

```bash
# Connect to database
docker exec -it trading_postgres_prod psql -U trading_user -d trading_platform

# Common queries
\dt                    # List tables
\d users              # Describe users table
SELECT * FROM plan_features;  # View subscription plans

# Exit
\q
```

### Migrations

```bash
# Apply all migrations
./migrate.sh

# Apply specific migration
psql $DATABASE_URL < backend/prisma/migrations/migration_subscription_system.sql

# Generate Prisma Client
cd backend && npx prisma generate
```

---

## 📊 Features Overview

### Implemented Features

✅ **User Authentication**
- JWT-based authentication
- Password reset with email
- Email verification
- Role-based access control (USER, ADMIN)

✅ **Two-Factor Authentication (2FA)**
- TOTP-based 2FA
- QR code generation
- Backup codes (TODO)

✅ **User Settings**
- Profile management
- Password change
- Email change
- Theme toggle (dark/light)
- Language selection
- Timezone configuration

✅ **Email Service**
- SMTP configuration via admin panel
- Password reset emails
- Email verification
- 2FA notifications
- Welcome emails

✅ **Subscription System** (Schema Ready)
- 3 pricing tiers: Starter ($0), Pro ($24), Business ($112)
- Subscription badges with animations
- Feature limits per tier
- Payment tracking (Stripe integration ready)

✅ **Admin Panel**
- SMTP settings management
- User management (TODO: expand)
- Subscription management (TODO)

### Pending Features

⏳ **Subscription Backend** (Schema Ready)
- Subscription service implementation
- Feature gating service
- Stripe payment integration
- Webhook handling

⏳ **Subscription Frontend**
- Pricing page
- Subscription management page
- Upgrade/downgrade flow

⏳ **Trading Features**
- Real-time market data
- Watchlists
- Price alerts
- Chart layouts
- Technical indicators

---

## 🔐 Security Checklist

### Before Production

- [ ] Rotate all passwords in `.env`
- [ ] Generate new JWT secrets
- [ ] Configure SSL/TLS certificates
- [ ] Set up firewall rules
- [ ] Enable database backups
- [ ] Configure CORS origins
- [ ] Review Helmet security headers
- [ ] Set up monitoring (Sentry, etc.)

### Production Best Practices

- Use strong passwords (min 32 characters)
- Enable 2FA for admin accounts
- Regular security updates
- Monitor logs for suspicious activity
- Regular database backups
- Restrict database access
- Use environment-specific credentials

---

## 📁 Project Structure

```
trading-platform/
├── backend/                 # NestJS Backend
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/       # Authentication
│   │   │   ├── user-settings/  # User settings
│   │   │   ├── two-factor/ # 2FA
│   │   │   ├── email/      # Email service
│   │   │   └── ...
│   │   └── main.ts
│   └── prisma/
│       ├── schema.prisma   # Database schema
│       └── migrations/     # SQL migrations
├── frontend-app/            # Next.js User App
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   └── package.json
├── frontend-admin/          # Next.js Admin Panel
│   ├── src/
│   │   ├── app/
│   │   └── components/
│   └── package.json
├── docker-compose.yml       # Development
├── docker-compose.prod.yml  # Production
├── .env                     # Environment variables
├── deploy.sh               # Production deployment
├── build.sh                # Build all apps
└── migrate.sh              # Database migrations
```

---

## 🆘 Troubleshooting

### Backend won't start

**Error: Cannot connect to database**
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

**Error: Prisma Client not generated**
```bash
cd backend
npx prisma generate
```

### Frontend build errors

**Error: Module not found**
```bash
# Clear and reinstall
rm -rf node_modules .next
npm ci
```

**Error: API connection refused**
- Check `NEXT_PUBLIC_API_URL` in `.env`
- Ensure backend is running
- Check CORS configuration

### Database migration errors

**Error: Relation already exists**
- Migration may have already been applied
- Check with: `psql $DATABASE_URL -c "\dt"`

**Error: Cannot connect to database**
```bash
# Start database
docker-compose up -d postgres
sleep 30

# Try again
./migrate.sh
```

---

## 📚 Documentation

- **[BUILD-DEPLOY.md](BUILD-DEPLOY.md)** - Complete deployment guide
- **[IMPROVEMENTS.md](IMPROVEMENTS.md)** - All implemented improvements
- **[SUBSCRIPTION-SYSTEM.md](SUBSCRIPTION-SYSTEM.md)** - Subscription system docs
- **[EMAIL-SETUP-GUIDE.md](EMAIL-SETUP-GUIDE.md)** - Email configuration guide
- **[Swagger API Docs](http://localhost:3001/api/docs)** - API documentation

---

## 🔗 Useful Links

### Development
- Backend: http://localhost:3001
- Swagger: http://localhost:3001/api/docs
- Frontend App: http://localhost:3000
- Admin Panel: http://localhost:3002

### Database
- PostgreSQL: localhost:5432
- Redis: localhost:6379

### External Services
- [Hostinger Email](https://hpanel.hostinger.com)
- [Stripe Dashboard](https://dashboard.stripe.com)
- [Let's Encrypt](https://letsencrypt.org)

---

## 🤝 Support

For issues or questions:

1. Check the documentation files
2. Review error logs: `docker-compose logs -f`
3. Check Swagger docs: http://localhost:3001/api/docs
4. Review environment variables in `.env.example`

---

**Version:** 3.2.0
**Last Updated:** 2025-11-02
**Status:** Production Ready ✅
