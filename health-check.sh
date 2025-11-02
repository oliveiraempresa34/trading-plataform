#!/bin/bash

echo "🏥 Trading Platform - Health Check"
echo "===================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Function to check service
check_service() {
    SERVICE=$1
    PORT=$2

    if docker-compose ps | grep -q "$SERVICE.*Up"; then
        echo -e "${GREEN}✅ $SERVICE is running${NC}"
        if [ ! -z "$PORT" ]; then
            if nc -z localhost $PORT 2>/dev/null; then
                echo -e "${GREEN}   Port $PORT is accessible${NC}"
            else
                echo -e "${RED}   ⚠️  Port $PORT is not accessible${NC}"
            fi
        fi
        return 0
    else
        echo -e "${RED}❌ $SERVICE is not running${NC}"
        return 1
    fi
}

# Check Docker
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker is running${NC}"
echo ""

# Check all services
echo "📦 Checking Services:"
echo "--------------------"
check_service "postgres" 5432
check_service "redis" 6379
check_service "backend" 3001
check_service "frontend-app" 3000
check_service "frontend-admin" 3002

echo ""
echo "🔗 Testing Endpoints:"
echo "--------------------"

# Test Backend API
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/api/docs | grep -q "200\|301\|302"; then
    echo -e "${GREEN}✅ Backend API responding${NC}"
else
    echo -e "${RED}❌ Backend API not responding${NC}"
fi

# Test Frontend App
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200\|301\|302"; then
    echo -e "${GREEN}✅ Frontend App responding${NC}"
else
    echo -e "${RED}❌ Frontend App not responding${NC}"
fi

# Test Frontend Admin
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3002 | grep -q "200\|301\|302"; then
    echo -e "${GREEN}✅ Frontend Admin responding${NC}"
else
    echo -e "${RED}❌ Frontend Admin not responding${NC}"
fi

echo ""
echo "💾 Database Check:"
echo "--------------------"

# Check PostgreSQL connection
if docker-compose exec -T postgres pg_isready -U trading_user -d trading_platform > /dev/null 2>&1; then
    echo -e "${GREEN}✅ PostgreSQL is ready${NC}"

    # Count users
    USER_COUNT=$(docker-compose exec -T postgres psql -U trading_user -d trading_platform -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | tr -d ' \n')
    if [ ! -z "$USER_COUNT" ]; then
        echo -e "${GREEN}   Users in database: $USER_COUNT${NC}"
    fi
else
    echo -e "${RED}❌ PostgreSQL is not ready${NC}"
fi

# Check Redis connection
if docker-compose exec -T redis redis-cli -a redis_pass_2024 ping 2>/dev/null | grep -q "PONG"; then
    echo -e "${GREEN}✅ Redis is ready${NC}"
else
    echo -e "${RED}❌ Redis is not ready${NC}"
fi

echo ""
echo "📊 System Resources:"
echo "--------------------"

# Docker stats (one-time snapshot)
docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}" | head -n 7

echo ""
echo "🔍 Quick Access:"
echo "--------------------"
echo "   User App:     http://localhost:3000"
echo "   Admin Panel:  http://localhost:3002"
echo "   API Docs:     http://localhost:3001/api/docs"
echo ""

# Summary
TOTAL_CHECKS=8
FAILED_CHECKS=$(docker-compose ps | grep -c "Exit\|Restarting" || true)

if [ $FAILED_CHECKS -eq 0 ]; then
    echo -e "${GREEN}=========================================="
    echo "✅ All systems operational!"
    echo "==========================================${NC}"
else
    echo -e "${YELLOW}=========================================="
    echo "⚠️  Some services need attention"
    echo "==========================================${NC}"
fi
