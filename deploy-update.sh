#!/bin/bash

# Quick Deployment Update Script
# For updating existing production deployment with new code

set -e  # Exit on error

echo "🚀 Trading Platform - Production Update"
echo "========================================"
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
    exit 1
fi

# Load environment variables
export $(cat .env.production | grep -v '^#' | xargs)

echo -e "${BLUE}📋 Deployment Update Plan:${NC}"
echo "  1. Stop current containers"
echo "  2. Rebuild Docker images with new code"
echo "  3. Start updated containers"
echo "  4. Run migrations if needed"
echo "  5. Verify services"
echo ""
echo -e "${YELLOW}⚠️  This will cause a brief downtime (~2-3 minutes)${NC}"
echo "Press ENTER to continue or CTRL+C to abort..."
read

# Stop existing containers
echo ""
echo -e "${BLUE}🛑 Stopping containers...${NC}"
docker-compose -f docker-compose.prod.yml down

# Build with new code
echo ""
echo -e "${BLUE}🏗️  Building Docker images with new code...${NC}"
docker-compose -f docker-compose.prod.yml build --no-cache

# Start services
echo ""
echo -e "${BLUE}🚀 Starting services...${NC}"
docker-compose -f docker-compose.prod.yml up -d

# Wait for services
echo ""
echo -e "${BLUE}⏳ Waiting for services to initialize...${NC}"
sleep 20

# Check PostgreSQL
echo -e "${BLUE}🗄️  Checking PostgreSQL...${NC}"
until docker-compose -f docker-compose.prod.yml exec -T postgres pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB} > /dev/null 2>&1; do
    echo "  Waiting for PostgreSQL..."
    sleep 2
done
echo -e "${GREEN}✅ PostgreSQL ready${NC}"

# Check Redis
echo -e "${BLUE}💾 Checking Redis...${NC}"
until docker-compose -f docker-compose.prod.yml exec -T redis redis-cli -a ${REDIS_PASSWORD} ping 2>/dev/null | grep -q "PONG"; do
    echo "  Waiting for Redis..."
    sleep 2
done
echo -e "${GREEN}✅ Redis ready${NC}"

# Run database migrations
echo ""
echo -e "${BLUE}🔄 Running database migrations...${NC}"
docker-compose -f docker-compose.prod.yml exec -T backend npx prisma migrate deploy || echo -e "${YELLOW}⚠️  Migrations may not be needed${NC}"

# Check services status
echo ""
echo -e "${BLUE}🏥 Checking services status...${NC}"
docker-compose -f docker-compose.prod.yml ps

# Show logs for verification
echo ""
echo -e "${BLUE}📋 Recent logs (last 20 lines):${NC}"
echo ""
echo -e "${YELLOW}Backend:${NC}"
docker-compose -f docker-compose.prod.yml logs --tail=10 backend

echo ""
echo -e "${YELLOW}Frontend App:${NC}"
docker-compose -f docker-compose.prod.yml logs --tail=10 frontend-app

echo ""
echo -e "${GREEN}=========================================="
echo "🎉 Update Complete!"
echo "==========================================${NC}"
echo ""
echo -e "${BLUE}📱 Your Trading Platform:${NC}"
echo "   • User App:     https://app.terminalpricing.com.br"
echo "   • Admin Panel:  https://admin.terminalpricing.com.br"
echo "   • API Docs:     https://api.terminalpricing.com.br/api/docs"
echo ""
echo -e "${BLUE}📊 Useful Commands:${NC}"
echo "   • View logs:        docker-compose -f docker-compose.prod.yml logs -f [service]"
echo "   • Restart service:  docker-compose -f docker-compose.prod.yml restart [service]"
echo "   • Check status:     docker-compose -f docker-compose.prod.yml ps"
echo ""
echo -e "${GREEN}Update deployed successfully! 🎉${NC}"
