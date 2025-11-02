# Trading Platform - Build & Deployment Guide

Complete guide for building and deploying the Trading Platform to production.

---

## 📋 Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Database Migrations](#database-migrations)
3. [Build Process](#build-process)
4. [Docker Deployment](#docker-deployment)
5. [Manual Deployment](#manual-deployment)
6. [Post-Deployment Configuration](#post-deployment-configuration)
7. [Health Checks & Verification](#health-checks--verification)
8. [Troubleshooting](#troubleshooting)

---

## 🔍 Pre-Deployment Checklist

### 1. Security Configuration

**CRITICAL**: Before deploying to production, you MUST update all sensitive credentials:

```bash
# Generate new secure passwords
openssl rand -base64 32  # For PostgreSQL
openssl rand -base64 32  # For Redis
openssl rand -base64 48  # For JWT_SECRET
openssl rand -base64 48  # For REFRESH_TOKEN_SECRET
```

**Update in `.env` file:**
```bash
# Database
DATABASE_URL="postgresql://trading_user:YOUR_NEW_SECURE_PASSWORD@postgres:5432/trading_platform?schema=public"

# Redis
REDIS_URL="redis://:YOUR_NEW_REDIS_PASSWORD@redis:6379"

# JWT
JWT_SECRET="YOUR_NEW_JWT_SECRET"
REFRESH_TOKEN_SECRET="YOUR_NEW_REFRESH_TOKEN_SECRET"
```

**Update in `docker-compose.yml`:**
```yaml
services:
  postgres:
    environment:
      POSTGRES_PASSWORD: YOUR_NEW_SECURE_PASSWORD

  redis:
    command: redis-server --requirepass YOUR_NEW_REDIS_PASSWORD
```

### 2. Environment Variables

Ensure all required variables are set in `.env`:

```bash
# Application
NODE_ENV=production
PORT=3001
FRONTEND_APP_URL=https://yourdomain.com
FRONTEND_ADMIN_URL=https://admin.yourdomain.com

# Database
DATABASE_URL=postgresql://trading_user:PASSWORD@postgres:5432/trading_platform?schema=public

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=YOUR_REDIS_PASSWORD

# JWT
JWT_SECRET=YOUR_JWT_SECRET
JWT_EXPIRATION=7d
REFRESH_TOKEN_SECRET=YOUR_REFRESH_TOKEN_SECRET
REFRESH_TOKEN_EXPIRATION=30d

# Email (Configure in Admin Panel later)
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=noreply@yourdomain.com

# 2FA
TWO_FACTOR_APP_NAME=Terminal Pricing

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://admin.yourdomain.com

# Stripe (Optional - for subscription payments)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 3. SSL/TLS Certificates

For production, you need SSL certificates:

**Option A: Let's Encrypt (Free)**
```bash
# Install certbot
sudo apt-get update
sudo apt-get install certbot

# Generate certificates
sudo certbot certonly --standalone -d yourdomain.com -d admin.yourdomain.com
```

**Option B: Commercial Certificate**
- Purchase from provider (Comodo, DigiCert, etc.)
- Install according to provider instructions

---

## 🗄️ Database Migrations

### Step 1: Start Database

```bash
cd /root/trading-platform

# Start only PostgreSQL and Redis
docker-compose up -d postgres redis

# Wait for PostgreSQL to be ready (30 seconds)
sleep 30
```

### Step 2: Apply All Migrations

```bash
# Get database connection string
export DATABASE_URL="postgresql://trading_user:YOUR_PASSWORD@localhost:5432/trading_platform?schema=public"

# Apply migrations in order
psql $DATABASE_URL -f backend/prisma/migrations/migration_add_user_settings_2fa.sql
psql $DATABASE_URL -f backend/prisma/migrations/migration_smtp_settings.sql
psql $DATABASE_URL -f backend/prisma/migrations/migration_subscription_system.sql

# Verify migrations
psql $DATABASE_URL -c "\dt"  # List all tables
```

### Step 3: Generate Prisma Client

```bash
cd backend
npm install
npx prisma generate
```

**Expected Output:**
```
✔ Generated Prisma Client (5.8.0) to ./node_modules/@prisma/client
```

---

## 🏗️ Build Process

### Backend Build

```bash
cd /root/trading-platform/backend

# Install dependencies
npm ci --production=false

# Generate Prisma Client
npx prisma generate

# Build NestJS application
npm run build

# Verify build
ls -lh dist/
```

**Expected Structure:**
```
dist/
├── main.js
├── app.module.js
├── modules/
└── ...
```

### Frontend App Build

```bash
cd /root/trading-platform/frontend-app

# Install dependencies
npm ci

# Build Next.js application
npm run build

# Verify build
ls -lh .next/
```

**Expected Output:**
```
Route (app)                              Size     First Load JS
┌ ○ /                                    142 B          87.4 kB
├ ○ /login                               5.23 kB        92.6 kB
├ ○ /settings                            12.1 kB        99.4 kB
└ ○ /trading                             8.45 kB        95.8 kB
```

### Frontend Admin Build

```bash
cd /root/trading-platform/frontend-admin

# Install dependencies
npm ci

# Build Next.js application
npm run build

# Verify build
ls -lh .next/
```

---

## 🐳 Docker Deployment

### Production Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: trading-postgres
    restart: always
    environment:
      POSTGRES_USER: trading_user
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: trading_platform
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/prisma/migrations:/docker-entrypoint-initdb.d
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U trading_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: trading-redis
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "--raw", "incr", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    container_name: trading-backend
    restart: always
    env_file:
      - .env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    ports:
      - "3001:3001"
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend-app:
    build:
      context: ./frontend-app
      dockerfile: Dockerfile.prod
    container_name: trading-frontend-app
    restart: always
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=https://api.yourdomain.com
      - NEXT_PUBLIC_WS_URL=wss://api.yourdomain.com
    depends_on:
      - backend
    ports:
      - "3000:3000"

  frontend-admin:
    build:
      context: ./frontend-admin
      dockerfile: Dockerfile.prod
    container_name: trading-frontend-admin
    restart: always
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=https://api.yourdomain.com
    depends_on:
      - backend
    ports:
      - "3002:3000"

  nginx:
    image: nginx:alpine
    container_name: trading-nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
    depends_on:
      - backend
      - frontend-app
      - frontend-admin

volumes:
  postgres_data:
  redis_data:
```

### Create Production Dockerfiles

**Backend Dockerfile** (`backend/Dockerfile.prod`):

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build application
RUN npm run build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --production

# Copy built application
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/prisma ./prisma

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["node", "dist/main.js"]
```

**Frontend App Dockerfile** (`frontend-app/Dockerfile.prod`):

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build application
RUN npm run build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --production

# Copy built application
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./

# Expose port
EXPOSE 3000

ENV NODE_ENV=production

# Start application
CMD ["npm", "start"]
```

**Frontend Admin Dockerfile** (`frontend-admin/Dockerfile.prod`):

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build application
RUN npm run build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --production

# Copy built application
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./

# Expose port
EXPOSE 3000

ENV NODE_ENV=production

# Start application
CMD ["npm", "start"]
```

### Nginx Configuration

Create `nginx/nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:3001;
    }

    upstream frontend_app {
        server frontend-app:3000;
    }

    upstream frontend_admin {
        server frontend-admin:3000;
    }

    # Redirect HTTP to HTTPS
    server {
        listen 80;
        server_name yourdomain.com admin.yourdomain.com api.yourdomain.com;
        return 301 https://$host$request_uri;
    }

    # Main Application
    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        location / {
            proxy_pass http://frontend_app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }

    # Admin Panel
    server {
        listen 443 ssl http2;
        server_name admin.yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        location / {
            proxy_pass http://frontend_admin;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }

    # API Backend
    server {
        listen 443 ssl http2;
        server_name api.yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        client_max_body_size 10M;

        location / {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # WebSocket support
        location /socket.io/ {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "Upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
}
```

### Deploy with Docker

```bash
cd /root/trading-platform

# Build and start all services
docker-compose -f docker-compose.prod.yml up -d --build

# Check status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

---

## 🖥️ Manual Deployment (Without Docker)

### Prerequisites

```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL 16
sudo apt-get install postgresql-16

# Install Redis
sudo apt-get install redis-server

# Install PM2 (Process Manager)
sudo npm install -g pm2
```

### Backend Deployment

```bash
cd /root/trading-platform/backend

# Install dependencies
npm ci --production

# Generate Prisma Client
npx prisma generate

# Build application
npm run build

# Start with PM2
pm2 start dist/main.js --name trading-backend

# Save PM2 config
pm2 save
pm2 startup
```

### Frontend App Deployment

```bash
cd /root/trading-platform/frontend-app

# Install dependencies
npm ci --production

# Build application
npm run build

# Start with PM2
pm2 start npm --name trading-frontend-app -- start

# Save config
pm2 save
```

### Frontend Admin Deployment

```bash
cd /root/trading-platform/frontend-admin

# Install dependencies
npm ci --production

# Build application
npm run build

# Start with PM2
pm2 start npm --name trading-frontend-admin -- start

# Save config
pm2 save
```

---

## ⚙️ Post-Deployment Configuration

### 1. Create Admin User

```bash
# Connect to backend container
docker exec -it trading-backend sh

# Or if manual deployment, navigate to backend directory
cd /root/trading-platform/backend

# Create admin user via API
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

### 2. Configure SMTP Settings

1. Navigate to: `https://admin.yourdomain.com/dashboard/smtp-settings`
2. Enter your Hostinger SMTP credentials:
   - Host: `smtp.hostinger.com`
   - Port: `587`
   - Secure: `false` (TLS)
   - Username: `your-email@yourdomain.com`
   - Password: `your-email-password`
   - From Email: `noreply@yourdomain.com`
   - From Name: `Terminal Pricing`
3. Click "Test Connection"
4. Send test email to verify
5. Save settings

### 3. Configure Stripe (Optional)

If implementing subscription payments:

1. Create Stripe account at https://stripe.com
2. Get API keys from Dashboard
3. Create products and prices:
   - Starter: $0/month
   - Pro: $24/month or $240/year
   - Business: $112/month or $1120/year
4. Update `.env` with Stripe keys
5. Set up webhook endpoint: `https://api.yourdomain.com/subscription/webhook`
6. Add webhook secret to `.env`

### 4. Database Backups

Set up automated PostgreSQL backups:

```bash
# Create backup script
cat > /root/backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/trading_platform_$DATE.sql"

mkdir -p $BACKUP_DIR

docker exec trading-postgres pg_dump -U trading_user trading_platform > $BACKUP_FILE

# Compress backup
gzip $BACKUP_FILE

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_FILE.gz"
EOF

chmod +x /root/backup-db.sh

# Add to crontab (daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /root/backup-db.sh") | crontab -
```

---

## ✅ Health Checks & Verification

### Verify All Services

```bash
# Check all containers are running
docker-compose -f docker-compose.prod.yml ps

# Expected output:
# NAME                     STATUS
# trading-backend          Up (healthy)
# trading-frontend-admin   Up
# trading-frontend-app     Up
# trading-nginx            Up
# trading-postgres         Up (healthy)
# trading-redis            Up (healthy)
```

### Test Endpoints

```bash
# Backend health
curl https://api.yourdomain.com/health

# Swagger docs
curl https://api.yourdomain.com/api/docs

# Frontend app
curl https://yourdomain.com

# Admin panel
curl https://admin.yourdomain.com
```

### Database Verification

```bash
# Connect to database
docker exec -it trading-postgres psql -U trading_user -d trading_platform

# Check tables
\dt

# Expected tables:
# - users
# - watchlists
# - alerts
# - subscriptions
# - payments
# - plan_features
# - smtp_settings
# - refresh_tokens

# Check subscription plans
SELECT tier, name, price FROM plan_features;

# Exit
\q
```

### Monitor Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend

# Last 100 lines
docker-compose -f docker-compose.prod.yml logs --tail=100 backend
```

---

## 🔧 Troubleshooting

### Backend Not Starting

**Check logs:**
```bash
docker-compose -f docker-compose.prod.yml logs backend
```

**Common issues:**
- Database connection failed → Check `DATABASE_URL` in `.env`
- Redis connection failed → Check `REDIS_URL` in `.env`
- Port already in use → Change port in `docker-compose.prod.yml`

### Frontend Build Errors

**Check Node version:**
```bash
node --version  # Should be v20.x
```

**Clear cache and rebuild:**
```bash
rm -rf node_modules .next
npm ci
npm run build
```

### Database Migration Errors

**Reset and reapply:**
```bash
# WARNING: This will delete all data
docker-compose down -v
docker-compose up -d postgres

# Wait 30 seconds
sleep 30

# Reapply migrations
psql $DATABASE_URL -f backend/prisma/migrations/migration_add_user_settings_2fa.sql
psql $DATABASE_URL -f backend/prisma/migrations/migration_smtp_settings.sql
psql $DATABASE_URL -f backend/prisma/migrations/migration_subscription_system.sql
```

### Nginx Configuration Errors

**Test configuration:**
```bash
docker exec trading-nginx nginx -t
```

**Reload configuration:**
```bash
docker exec trading-nginx nginx -s reload
```

### SSL Certificate Issues

**Renew Let's Encrypt certificates:**
```bash
sudo certbot renew
docker-compose -f docker-compose.prod.yml restart nginx
```

---

## 🚀 Quick Deployment Script

Save as `deploy.sh`:

```bash
#!/bin/bash
set -e

echo "🚀 Starting Trading Platform Deployment..."

# 1. Pull latest code
echo "📥 Pulling latest code..."
git pull origin main

# 2. Update dependencies
echo "📦 Installing dependencies..."
cd backend && npm ci && cd ..
cd frontend-app && npm ci && cd ..
cd frontend-admin && npm ci && cd ..

# 3. Build applications
echo "🏗️ Building applications..."
cd backend && npm run build && cd ..
cd frontend-app && npm run build && cd ..
cd frontend-admin && npm run build && cd ..

# 4. Apply database migrations
echo "🗄️ Applying database migrations..."
cd backend
npx prisma generate
npx prisma migrate deploy
cd ..

# 5. Restart services
echo "🔄 Restarting services..."
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --build

# 6. Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 30

# 7. Verify deployment
echo "✅ Verifying deployment..."
curl -f http://localhost:3001/health || exit 1

echo "✅ Deployment completed successfully!"
echo "🌐 Application URLs:"
echo "   - Frontend: https://yourdomain.com"
echo "   - Admin: https://admin.yourdomain.com"
echo "   - API: https://api.yourdomain.com"
echo "   - Swagger: https://api.yourdomain.com/api/docs"
```

Make executable and run:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

## 📊 Monitoring & Maintenance

### PM2 Monitoring (Manual Deployment)

```bash
# View status
pm2 status

# View logs
pm2 logs

# Restart service
pm2 restart trading-backend

# Monitor resources
pm2 monit
```

### Docker Monitoring

```bash
# View resource usage
docker stats

# View disk usage
docker system df

# Clean unused resources
docker system prune -a
```

### Database Maintenance

```bash
# Vacuum database (optimize)
docker exec trading-postgres vacuumdb -U trading_user -d trading_platform --analyze

# Check database size
docker exec trading-postgres psql -U trading_user -d trading_platform -c \
  "SELECT pg_size_pretty(pg_database_size('trading_platform'));"
```

---

## 🔐 Security Hardening

### Firewall Configuration

```bash
# Allow only necessary ports
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### Enable Fail2Ban

```bash
sudo apt-get install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### Regular Updates

```bash
# Update system packages
sudo apt-get update
sudo apt-get upgrade

# Update Docker images
docker-compose -f docker-compose.prod.yml pull
docker-compose -f docker-compose.prod.yml up -d
```

---

## 📞 Support & Maintenance

**Post-Deployment Tasks:**
- [ ] Configure SSL certificates
- [ ] Set up database backups
- [ ] Configure SMTP settings
- [ ] Create admin user
- [ ] Test all features (login, 2FA, password reset, etc.)
- [ ] Configure Stripe (if using subscriptions)
- [ ] Set up monitoring
- [ ] Enable firewall
- [ ] Document custom configurations

**Regular Maintenance:**
- Weekly: Review logs for errors
- Weekly: Check disk space
- Monthly: Update dependencies
- Monthly: Review security advisories
- Quarterly: Load testing
- Quarterly: Database optimization

---

**Deployment Version:** 1.0.0
**Last Updated:** 2025-11-02
**Platform:** Trading Platform - Terminal Pricing
