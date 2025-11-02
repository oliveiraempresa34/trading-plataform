#!/bin/bash

# Production Deployment Script for terminalpricing.com.br
# This script deploys the trading platform to production

set -e  # Exit on error

echo "🚀 Trading Platform - Production Deployment"
echo "==========================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}❌ Please run as root (sudo)${NC}"
    exit 1
fi

# Check if .env.production exists
if [ ! -f ".env.production" ]; then
    echo -e "${RED}❌ .env.production file not found!${NC}"
    echo "Please create .env.production with your production settings"
    exit 1
fi

# Load environment variables
export $(cat .env.production | grep -v '^#' | xargs)

echo -e "${YELLOW}⚠️  IMPORTANT: Have you changed all passwords and secrets in .env.production?${NC}"
echo "Press ENTER to continue or CTRL+C to abort..."
read

echo ""
echo -e "${BLUE}📋 Pre-deployment Checklist:${NC}"
echo "  ✓ Domain DNS configured: terminalpricing.com.br"
echo "  ✓ Subdomains pointing to server:"
echo "    - app.terminalpricing.com.br"
echo "    - admin.terminalpricing.com.br"
echo "    - api.terminalpricing.com.br"
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker not found! Installing...${NC}"
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
fi

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose not found! Installing...${NC}"
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
fi

echo -e "${GREEN}✅ Docker and Docker Compose are installed${NC}"
echo ""

# Setup SSL certificates (Let's Encrypt)
echo -e "${BLUE}🔒 Setting up SSL certificates...${NC}"
if ! command -v certbot &> /dev/null; then
    echo "Installing Certbot..."
    apt-get update
    apt-get install -y certbot
fi

# Check if certificates exist
if [ ! -d "/etc/letsencrypt/live/api.terminalpricing.com.br" ]; then
    echo -e "${YELLOW}📜 Obtaining SSL certificates...${NC}"
    echo "Make sure your domains are pointing to this server!"
    echo "Press ENTER to continue or CTRL+C to abort..."
    read

    certbot certonly --standalone --preferred-challenges http \
        -d app.terminalpricing.com.br \
        -d admin.terminalpricing.com.br \
        -d api.terminalpricing.com.br \
        --non-interactive --agree-tos \
        -m admin@terminalpricing.com.br

    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to obtain SSL certificates${NC}"
        echo "Please check that:"
        echo "  1. Domains are pointing to this server"
        echo "  2. Ports 80 and 443 are not in use"
        echo "  3. Firewall allows HTTP/HTTPS traffic"
        exit 1
    fi
else
    echo -e "${GREEN}✅ SSL certificates already exist${NC}"
fi

echo ""

# Stop existing containers
echo -e "${BLUE}🛑 Stopping existing containers...${NC}"
docker-compose -f docker-compose.prod.yml down || true

# Pull latest code (if using git)
if [ -d ".git" ]; then
    echo -e "${BLUE}📥 Pulling latest code...${NC}"
    git pull origin main
fi

# Build and start services
echo -e "${BLUE}🏗️  Building Docker images...${NC}"
docker-compose -f docker-compose.prod.yml build --no-cache

echo ""
echo -e "${BLUE}🚀 Starting services...${NC}"
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to be ready
echo ""
echo -e "${BLUE}⏳ Waiting for services to initialize...${NC}"
sleep 15

# Check PostgreSQL
echo -e "${BLUE}🗄️  Waiting for PostgreSQL...${NC}"
until docker-compose -f docker-compose.prod.yml exec -T postgres pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB} > /dev/null 2>&1; do
    echo "  Waiting for PostgreSQL..."
    sleep 2
done
echo -e "${GREEN}✅ PostgreSQL ready${NC}"

# Check Redis
echo -e "${BLUE}💾 Waiting for Redis...${NC}"
until docker-compose -f docker-compose.prod.yml exec -T redis redis-cli -a ${REDIS_PASSWORD} ping 2>/dev/null | grep -q "PONG"; do
    echo "  Waiting for Redis..."
    sleep 2
done
echo -e "${GREEN}✅ Redis ready${NC}"

# Run database migrations
echo ""
echo -e "${BLUE}🔄 Running database migrations...${NC}"
docker-compose -f docker-compose.prod.yml exec -T backend npx prisma migrate deploy

# Seed database (only if empty)
echo -e "${BLUE}🌱 Checking if database needs seeding...${NC}"
USER_COUNT=$(docker-compose -f docker-compose.prod.yml exec -T postgres psql -U ${POSTGRES_USER} -d ${POSTGRES_DB} -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | tr -d ' \n' || echo "0")

if [ "$USER_COUNT" = "0" ]; then
    echo "Database is empty, seeding initial data..."
    docker-compose -f docker-compose.prod.yml exec -T backend npm run seed
    echo -e "${GREEN}✅ Database seeded${NC}"
else
    echo -e "${YELLOW}⚠️  Database already has data, skipping seed${NC}"
fi

# Setup automatic SSL renewal
echo ""
echo -e "${BLUE}🔄 Setting up automatic SSL renewal...${NC}"
(crontab -l 2>/dev/null; echo "0 3 * * * certbot renew --quiet && docker-compose -f $(pwd)/docker-compose.prod.yml restart nginx") | crontab -
echo -e "${GREEN}✅ SSL auto-renewal configured${NC}"

# Setup automatic backups
echo ""
echo -e "${BLUE}💾 Setting up automatic database backups...${NC}"
mkdir -p ./backups

cat > ./backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/root/trading-platform/backups"
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose -f /root/trading-platform/docker-compose.prod.yml exec -T postgres pg_dump -U trading_user trading_platform > "$BACKUP_DIR/db_backup_$DATE.sql"
gzip "$BACKUP_DIR/db_backup_$DATE.sql"
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +7 -delete
echo "Backup completed: db_backup_$DATE.sql.gz"
EOF

chmod +x ./backup.sh

(crontab -l 2>/dev/null; echo "0 2 * * * /root/trading-platform/backup.sh >> /var/log/trading-backup.log 2>&1") | crontab -
echo -e "${GREEN}✅ Automatic backups configured (daily at 2 AM)${NC}"

# Configure firewall
echo ""
echo -e "${BLUE}🔥 Configuring firewall...${NC}"
if command -v ufw &> /dev/null; then
    ufw allow 22/tcp    # SSH
    ufw allow 80/tcp    # HTTP
    ufw allow 443/tcp   # HTTPS
    ufw --force enable
    echo -e "${GREEN}✅ Firewall configured${NC}"
else
    echo -e "${YELLOW}⚠️  UFW not installed, skipping firewall configuration${NC}"
fi

# Health check
echo ""
echo -e "${BLUE}🏥 Running health check...${NC}"
sleep 5

# Check backend
if curl -s -o /dev/null -w "%{http_code}" https://api.terminalpricing.com.br/api/docs | grep -q "200"; then
    echo -e "${GREEN}✅ Backend API is responding${NC}"
else
    echo -e "${RED}❌ Backend API is not responding${NC}"
fi

# Check frontend app
if curl -s -o /dev/null -w "%{http_code}" https://app.terminalpricing.com.br | grep -q "200"; then
    echo -e "${GREEN}✅ Frontend App is responding${NC}"
else
    echo -e "${RED}❌ Frontend App is not responding${NC}"
fi

# Check frontend admin
if curl -s -o /dev/null -w "%{http_code}" https://admin.terminalpricing.com.br | grep -q "200"; then
    echo -e "${GREEN}✅ Frontend Admin is responding${NC}"
else
    echo -e "${RED}❌ Frontend Admin is not responding${NC}"
fi

echo ""
echo -e "${GREEN}=========================================="
echo "🎉 Deployment Complete!"
echo "==========================================${NC}"
echo ""
echo -e "${BLUE}📱 Your Trading Platform is Live:${NC}"
echo "   • User App:     https://app.terminalpricing.com.br"
echo "   • Admin Panel:  https://admin.terminalpricing.com.br"
echo "   • API Docs:     https://api.terminalpricing.com.br/api/docs"
echo ""
echo -e "${BLUE}👥 Default Login Credentials:${NC}"
echo "   Admin:"
echo "   • Email:    admin@trading.com"
echo "   • Password: admin123456"
echo ""
echo "   Demo User:"
echo "   • Email:    demo@trading.com"
echo "   • Password: demo123456"
echo ""
echo -e "${YELLOW}⚠️  IMPORTANT: Change default passwords immediately!${NC}"
echo ""
echo -e "${BLUE}📊 Useful Commands:${NC}"
echo "   • View logs:        docker-compose -f docker-compose.prod.yml logs -f"
echo "   • Restart services: docker-compose -f docker-compose.prod.yml restart"
echo "   • Stop all:         docker-compose -f docker-compose.prod.yml down"
echo "   • Manual backup:    ./backup.sh"
echo ""
echo -e "${GREEN}Happy Trading! 📈${NC}"
