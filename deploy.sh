#!/bin/bash
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if .env file exists
if [ ! -f .env ]; then
    print_error ".env file not found!"
    print_info "Creating .env from .env.example..."
    cp .env.example .env
    print_warning "Please edit .env file with your configuration before continuing."
    exit 1
fi

# Load environment variables
source .env

print_header "🚀 Trading Platform - Production Deployment"

# Step 1: Check Docker
print_info "Checking Docker installation..."
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi
print_success "Docker and Docker Compose are installed"

# Step 2: Check environment variables
print_info "Validating environment variables..."
required_vars=("JWT_SECRET" "POSTGRES_PASSWORD" "REDIS_PASSWORD")
missing_vars=()

for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        missing_vars+=("$var")
    fi
done

if [ ${#missing_vars[@]} -ne 0 ]; then
    print_error "Missing required environment variables:"
    for var in "${missing_vars[@]}"; do
        echo "  - $var"
    done
    print_warning "Please update your .env file"
    exit 1
fi
print_success "All required environment variables are set"

# Step 3: Backup existing database (if running)
if docker ps | grep -q trading_postgres; then
    print_info "Creating database backup..."
    mkdir -p ./backups
    BACKUP_FILE="./backups/backup_$(date +%Y%m%d_%H%M%S).sql"
    docker exec trading_postgres_prod pg_dump -U trading_user trading_platform > "$BACKUP_FILE" 2>/dev/null || true
    if [ -f "$BACKUP_FILE" ]; then
        gzip "$BACKUP_FILE"
        print_success "Database backup created: $BACKUP_FILE.gz"
    fi
fi

# Step 4: Stop existing containers
print_info "Stopping existing containers..."
docker-compose -f docker-compose.prod.yml down || true
print_success "Containers stopped"

# Step 5: Build images
print_header "🏗️  Building Docker Images"
docker-compose -f docker-compose.prod.yml build --no-cache
print_success "Images built successfully"

# Step 6: Start database and redis first
print_header "🗄️  Starting Database Services"
docker-compose -f docker-compose.prod.yml up -d postgres redis
print_info "Waiting for database to be ready (30 seconds)..."
sleep 30

# Step 7: Check database health
print_info "Checking database health..."
for i in {1..10}; do
    if docker exec trading_postgres_prod pg_isready -U trading_user -d trading_platform > /dev/null 2>&1; then
        print_success "Database is ready"
        break
    fi
    if [ $i -eq 10 ]; then
        print_error "Database failed to start"
        docker-compose -f docker-compose.prod.yml logs postgres
        exit 1
    fi
    sleep 3
done

# Step 8: Apply database migrations
print_header "📦 Applying Database Migrations"
print_info "Applying user settings and 2FA migration..."
docker exec -i trading_postgres_prod psql -U trading_user -d trading_platform < backend/prisma/migrations/migration_add_user_settings_2fa.sql || print_warning "Migration may have already been applied"

print_info "Applying SMTP settings migration..."
docker exec -i trading_postgres_prod psql -U trading_user -d trading_platform < backend/prisma/migrations/migration_smtp_settings.sql || print_warning "Migration may have already been applied"

print_info "Applying subscription system migration..."
docker exec -i trading_postgres_prod psql -U trading_user -d trading_platform < backend/prisma/migrations/migration_subscription_system.sql || print_warning "Migration may have already been applied"

print_success "Database migrations applied"

# Step 9: Start all services
print_header "🚀 Starting All Services"
docker-compose -f docker-compose.prod.yml up -d
print_success "All services started"

# Step 10: Wait for services to be healthy
print_info "Waiting for services to be ready (60 seconds)..."
sleep 60

# Step 11: Verify services
print_header "✅ Verifying Services"

# Check backend
print_info "Checking backend..."
if docker ps | grep -q trading_backend_prod; then
    if docker exec trading_backend_prod wget --quiet --tries=1 --spider http://localhost:3001/api/docs 2>/dev/null; then
        print_success "Backend is running"
    else
        print_warning "Backend is running but health check failed"
        docker-compose -f docker-compose.prod.yml logs --tail=50 backend
    fi
else
    print_error "Backend is not running"
    docker-compose -f docker-compose.prod.yml logs backend
    exit 1
fi

# Check frontend-app
print_info "Checking frontend app..."
if docker ps | grep -q trading_frontend_app_prod; then
    print_success "Frontend app is running"
else
    print_error "Frontend app is not running"
    docker-compose -f docker-compose.prod.yml logs frontend-app
fi

# Check frontend-admin
print_info "Checking frontend admin..."
if docker ps | grep -q trading_frontend_admin_prod; then
    print_success "Frontend admin is running"
else
    print_error "Frontend admin is not running"
    docker-compose -f docker-compose.prod.yml logs frontend-admin
fi

# Step 12: Display service status
print_header "📊 Service Status"
docker-compose -f docker-compose.prod.yml ps

# Step 13: Display URLs
print_header "🌐 Application URLs"
echo ""
echo "Backend API:      http://localhost:3001"
echo "Swagger Docs:     http://localhost:3001/api/docs"
echo "Frontend App:     http://localhost:3000"
echo "Frontend Admin:   http://localhost:3002"
echo ""

if [ -n "$FRONTEND_APP_URL" ]; then
    echo "Production URLs:"
    echo "Frontend App:     $FRONTEND_APP_URL"
fi

if [ -n "$FRONTEND_ADMIN_URL" ]; then
    echo "Admin Panel:      $FRONTEND_ADMIN_URL"
fi

if [ -n "$NEXT_PUBLIC_API_URL" ]; then
    echo "API:              $NEXT_PUBLIC_API_URL"
fi

echo ""

# Step 14: Next steps
print_header "📝 Next Steps"
echo ""
echo "1. Configure SMTP settings:"
echo "   Navigate to: http://localhost:3002/dashboard/smtp-settings"
echo ""
echo "2. Create admin user (if not exists):"
echo "   curl -X POST http://localhost:3001/auth/register \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -d '{\"email\":\"admin@trading.com\",\"password\":\"SecurePass123!\",\"firstName\":\"Admin\",\"lastName\":\"User\",\"role\":\"ADMIN\"}'"
echo ""
echo "3. View logs:"
echo "   docker-compose -f docker-compose.prod.yml logs -f"
echo ""
echo "4. Monitor services:"
echo "   docker-compose -f docker-compose.prod.yml ps"
echo "   docker stats"
echo ""
echo "5. Create SSL certificates (for production):"
echo "   sudo certbot certonly --standalone -d yourdomain.com"
echo ""

# Step 15: Setup automatic backups
print_info "Setting up automatic database backups..."
cat > backup-db.sh << 'BACKUP_EOF'
#!/bin/bash
BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/trading_platform_$DATE.sql"

mkdir -p $BACKUP_DIR

docker exec trading_postgres_prod pg_dump -U trading_user trading_platform > $BACKUP_FILE

if [ -f "$BACKUP_FILE" ]; then
    gzip $BACKUP_FILE
    echo "Backup completed: $BACKUP_FILE.gz"

    # Keep only last 7 days
    find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
else
    echo "Backup failed!"
    exit 1
fi
BACKUP_EOF

chmod +x backup-db.sh
print_success "Backup script created: ./backup-db.sh"
print_info "To schedule daily backups, add to crontab: 0 2 * * * /root/trading-platform/backup-db.sh"

print_header "✅ Deployment Completed Successfully!"
echo ""
print_success "Trading Platform is now running in production mode"
echo ""
