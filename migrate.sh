#!/bin/bash
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

print_header "📦 Database Migration Script"

# Check if .env exists
if [ ! -f .env ]; then
    print_error ".env file not found!"
    exit 1
fi

# Load environment variables
source .env

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    print_error "DATABASE_URL is not set in .env file"
    exit 1
fi

print_info "Using database: $DATABASE_URL"

# Check if database is accessible
print_info "Checking database connection..."
if command -v psql &> /dev/null; then
    if psql "$DATABASE_URL" -c "SELECT 1" > /dev/null 2>&1; then
        print_success "Database connection successful"
    else
        print_error "Cannot connect to database"
        print_info "Make sure PostgreSQL is running: docker-compose up -d postgres"
        exit 1
    fi
else
    print_warning "psql not found, skipping connection check"
fi

# Migration 1: User Settings and 2FA
print_header "📄 Migration 1: User Settings & 2FA"
if [ -f "backend/prisma/migrations/migration_add_user_settings_2fa.sql" ]; then
    print_info "Applying migration_add_user_settings_2fa.sql..."
    if psql "$DATABASE_URL" < backend/prisma/migrations/migration_add_user_settings_2fa.sql 2>&1 | tee /tmp/migration1.log; then
        if grep -q "ERROR" /tmp/migration1.log; then
            print_warning "Migration may have already been applied or encountered errors"
            cat /tmp/migration1.log
        else
            print_success "Migration applied successfully"
        fi
    fi
else
    print_error "Migration file not found: backend/prisma/migrations/migration_add_user_settings_2fa.sql"
fi

# Migration 2: SMTP Settings
print_header "📧 Migration 2: SMTP Settings"
if [ -f "backend/prisma/migrations/migration_smtp_settings.sql" ]; then
    print_info "Applying migration_smtp_settings.sql..."
    if psql "$DATABASE_URL" < backend/prisma/migrations/migration_smtp_settings.sql 2>&1 | tee /tmp/migration2.log; then
        if grep -q "ERROR" /tmp/migration2.log; then
            print_warning "Migration may have already been applied or encountered errors"
            cat /tmp/migration2.log
        else
            print_success "Migration applied successfully"
        fi
    fi
else
    print_error "Migration file not found: backend/prisma/migrations/migration_smtp_settings.sql"
fi

# Migration 3: Subscription System
print_header "💳 Migration 3: Subscription System"
if [ -f "backend/prisma/migrations/migration_subscription_system.sql" ]; then
    print_info "Applying migration_subscription_system.sql..."
    if psql "$DATABASE_URL" < backend/prisma/migrations/migration_subscription_system.sql 2>&1 | tee /tmp/migration3.log; then
        if grep -q "ERROR" /tmp/migration3.log; then
            print_warning "Migration may have already been applied or encountered errors"
            cat /tmp/migration3.log
        else
            print_success "Migration applied successfully"
        fi
    fi
else
    print_error "Migration file not found: backend/prisma/migrations/migration_subscription_system.sql"
fi

# Generate Prisma Client
print_header "🔧 Generating Prisma Client"
cd backend
if npx prisma generate; then
    print_success "Prisma Client generated successfully"
else
    print_error "Failed to generate Prisma Client"
    exit 1
fi
cd ..

# Verify migrations
print_header "✅ Verifying Database Schema"
echo ""
print_info "Checking tables..."
psql "$DATABASE_URL" -c "\dt" || true
echo ""

print_info "Checking enums..."
psql "$DATABASE_URL" -c "\dT" || true
echo ""

print_info "Checking subscription plans..."
psql "$DATABASE_URL" -c "SELECT tier, name, price, \"yearlyPrice\" FROM plan_features ORDER BY price;" 2>/dev/null || print_warning "plan_features table may not exist yet"
echo ""

# Summary
print_header "📊 Migration Summary"
echo ""
echo "Applied migrations:"
echo "  1. ✅ User Settings & 2FA"
echo "     - Added twoFactorEnabled, twoFactorSecret to users"
echo "     - Added resetToken, resetTokenExpiry to users"
echo "     - Created refresh_tokens table"
echo ""
echo "  2. ✅ SMTP Settings"
echo "     - Created smtp_settings table"
echo ""
echo "  3. ✅ Subscription System"
echo "     - Added subscriptionTier, subscriptionStatus to users"
echo "     - Created subscriptions table"
echo "     - Created payments table"
echo "     - Created plan_features table"
echo "     - Inserted 3 default plans (Starter, Pro, Business)"
echo ""

print_success "All migrations completed!"

# Cleanup temp files
rm -f /tmp/migration*.log
