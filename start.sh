#!/bin/bash

echo "🚀 Trading Platform - Starting All Services"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Error: Docker is not running${NC}"
    echo "Please start Docker and try again"
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Error: docker-compose is not installed${NC}"
    exit 1
fi

echo -e "${BLUE}📦 Starting Docker containers...${NC}"
docker-compose up -d

echo ""
echo -e "${YELLOW}⏳ Waiting for services to be ready...${NC}"
sleep 10

# Check if PostgreSQL is ready
echo -e "${BLUE}🗄️  Checking PostgreSQL...${NC}"
until docker-compose exec -T postgres pg_isready -U trading_user -d trading_platform > /dev/null 2>&1; do
    echo "Waiting for PostgreSQL to be ready..."
    sleep 2
done
echo -e "${GREEN}✅ PostgreSQL is ready${NC}"

# Check if Redis is ready
echo -e "${BLUE}💾 Checking Redis...${NC}"
until docker-compose exec -T redis redis-cli -a redis_pass_2024 ping > /dev/null 2>&1; do
    echo "Waiting for Redis to be ready..."
    sleep 2
done
echo -e "${GREEN}✅ Redis is ready${NC}"

echo ""
echo -e "${BLUE}🔄 Running database migrations...${NC}"
docker-compose exec -T backend npx prisma migrate deploy

echo ""
echo -e "${BLUE}🌱 Seeding database...${NC}"
docker-compose exec -T backend npm run seed

echo ""
echo -e "${GREEN}=========================================="
echo "✅ Trading Platform is ready!"
echo "==========================================${NC}"
echo ""
echo -e "${BLUE}📱 Access Points:${NC}"
echo "   • User App:     http://localhost:3000"
echo "   • Admin Panel:  http://localhost:3002"
echo "   • API Docs:     http://localhost:3001/api/docs"
echo ""
echo -e "${BLUE}👥 Login Credentials:${NC}"
echo "   Admin:"
echo "   • Email:    admin@trading.com"
echo "   • Password: admin123456"
echo ""
echo "   Demo User:"
echo "   • Email:    demo@trading.com"
echo "   • Password: demo123456"
echo ""
echo -e "${BLUE}🔧 Useful Commands:${NC}"
echo "   • View logs:        docker-compose logs -f"
echo "   • Stop services:    docker-compose down"
echo "   • Restart services: docker-compose restart"
echo "   • View status:      docker-compose ps"
echo ""
echo -e "${GREEN}Happy Trading! 📈${NC}"
