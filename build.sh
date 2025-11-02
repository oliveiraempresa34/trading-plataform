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

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_header "🏗️  Trading Platform - Build Script"

# Check Node.js version
print_info "Checking Node.js version..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 20+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version $NODE_VERSION is too old. Please install Node.js 18 or higher."
    exit 1
fi
print_success "Node.js version: $(node -v)"

# Build Backend
print_header "🔨 Building Backend"
cd backend

print_info "Installing backend dependencies..."
npm ci

print_info "Generating Prisma Client..."
npx prisma generate

print_info "Building NestJS application..."
npm run build

print_success "Backend build completed"
print_info "Build output: ./backend/dist/"

cd ..

# Build Frontend App
print_header "🎨 Building Frontend App"
cd frontend-app

print_info "Installing frontend-app dependencies..."
npm ci

print_info "Building Next.js application..."
npm run build

print_success "Frontend app build completed"
print_info "Build output: ./frontend-app/.next/"

cd ..

# Build Frontend Admin
print_header "⚙️  Building Frontend Admin"
cd frontend-admin

print_info "Installing frontend-admin dependencies..."
npm ci

print_info "Building Next.js application..."
npm run build

print_success "Frontend admin build completed"
print_info "Build output: ./frontend-admin/.next/"

cd ..

# Summary
print_header "📊 Build Summary"
echo ""
echo "Backend:"
echo "  - Dependencies: ✅ Installed"
echo "  - Prisma Client: ✅ Generated"
echo "  - Build: ✅ Completed"
echo "  - Output: ./backend/dist/"
echo ""
echo "Frontend App:"
echo "  - Dependencies: ✅ Installed"
echo "  - Build: ✅ Completed"
echo "  - Output: ./frontend-app/.next/"
echo ""
echo "Frontend Admin:"
echo "  - Dependencies: ✅ Installed"
echo "  - Build: ✅ Completed"
echo "  - Output: ./frontend-admin/.next/"
echo ""

print_header "🚀 Next Steps"
echo ""
echo "For development:"
echo "  1. Start database: docker-compose up -d postgres redis"
echo "  2. Apply migrations: ./migrate.sh"
echo "  3. Start backend: cd backend && npm run start:dev"
echo "  4. Start frontend-app: cd frontend-app && npm run dev"
echo "  5. Start frontend-admin: cd frontend-admin && npm run dev"
echo ""
echo "For production deployment:"
echo "  ./deploy.sh"
echo ""

print_success "Build completed successfully!"
