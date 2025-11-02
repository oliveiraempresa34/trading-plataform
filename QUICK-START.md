# ⚡ Quick Start Guide - Trading Platform

## 🎯 Get Running in 5 Minutes

### Step 1: Navigate to Project
```bash
cd /root/trading-platform
```

### Step 2: Start Everything
```bash
./start.sh
```

That's it! The script will:
- ✅ Start all Docker containers
- ✅ Wait for services to be ready
- ✅ Run database migrations
- ✅ Seed initial data (admin + demo users)
- ✅ Display access information

### Step 3: Access Applications

Open your browser:

**User Application**: http://localhost:3000
**Admin Panel**: http://localhost:3002
**API Documentation**: http://localhost:3001/api/docs

### Step 4: Login

**Admin Account**:
- Email: `admin@trading.com`
- Password: `admin123456`

**Demo User**:
- Email: `demo@trading.com`
- Password: `demo123456`

## 🔧 Useful Commands

### View All Services
```bash
docker-compose ps
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend-app
```

### Stop Everything
```bash
docker-compose down
```

### Restart a Service
```bash
docker-compose restart backend
```

### Health Check
```bash
./health-check.sh
```

### Access Database
```bash
docker-compose exec postgres psql -U trading_user trading_platform
```

### Run Prisma Studio (Database GUI)
```bash
cd backend
npx prisma studio
# Opens at http://localhost:5555
```

## 📱 What You Can Do

### As a User (app.)
1. **Login** at http://localhost:3000
2. **View Charts** with real-time Binance data
3. **Switch Symbols** (BTC/USDT, ETH/USDT, etc.)
4. **Create Watchlists** of favorite pairs
5. **Save Chart Layouts** with custom indicators

### As an Admin (admin.)
1. **Login** at http://localhost:3002 with admin account
2. **Manage Users** - view, edit, delete users
3. **Publish Charts** - draw on charts and publish to users
4. **View Analytics** - user activity and system metrics

## 🐛 Troubleshooting

### Services not starting?
```bash
# Check Docker is running
docker info

# Remove old containers and rebuild
docker-compose down -v
docker-compose up -d --build
```

### Database errors?
```bash
# Reset database
docker-compose down -v
docker-compose up -d postgres
sleep 10
docker-compose up -d backend
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npm run seed
```

### Port already in use?
```bash
# Check what's using the port
sudo lsof -i :3000
sudo lsof -i :3001
sudo lsof -i :3002

# Kill the process or change ports in docker-compose.yml
```

## 🎨 Customization

### Add More Trading Pairs
Edit `frontend-app/src/app/dashboard/page.tsx`:
```tsx
<option value="DOGEUSDT">DOGE/USDT</option>
<option value="XRPUSDT">XRP/USDT</option>
```

### Change Theme
Edit `frontend-app/src/app/globals.css`:
```css
:root {
  --background: #your-color;
  --foreground: #your-color;
}
```

### Modify Database Schema
Edit `backend/prisma/schema.prisma`, then:
```bash
cd backend
npx prisma migrate dev --name your_change_name
```

## 📊 Default Data

After seeding, you'll have:
- ✅ 2 users (admin + demo)
- ✅ 1 sample published chart (BTC/USDT analysis)
- ✅ 1 sample watchlist for demo user

## 🚀 Next Steps

1. **Explore the API**: http://localhost:3001/api/docs
2. **Read Full Documentation**: See README.md
3. **Deploy to Production**: See DEPLOY.md
4. **Technical Details**: See TECHNICAL-SUMMARY.md

## 💡 Tips

- **Real-time data** comes from Binance (no API key needed!)
- **All passwords** are hashed with bcrypt
- **JWT tokens** expire after 7 days
- **Database backups** are automatic (if configured)
- **Logs** are stored in Docker volumes

## 🎉 You're Ready!

Start trading, analyzing charts, and building your platform!

Need help? Check the logs:
```bash
docker-compose logs -f
```

Happy Trading! 📈
