# 📈 Trading Platform - Complete Crypto Trading Application

A professional, full-stack trading platform with real-time market data from Binance, advanced charting with KLineChart Pro, and comprehensive admin panel.

## 🚀 Features

### User Application (app.*)
- **Real-time Market Data**: Live cryptocurrency prices from Binance
- **Advanced Charts**: Professional candlestick charts with KLineChart Pro
- **Multiple Indicators**: 26+ technical indicators (MA, EMA, MACD, RSI, BOLL, etc.)
- **Drawing Tools**: 18 drawing tools (Fibonacci, Elliott Waves, trend lines, etc.)
- **WebSocket Streaming**: Real-time price updates
- **Watchlists**: Save your favorite trading pairs
- **Chart Layouts**: Save and restore chart configurations

### Admin Panel (admin.*)
- **User Management**: View, manage, and delete users
- **Chart Publishing**: Draw on charts and publish them for users
- **Analytics Dashboard**: User activity and system metrics
- **Published Charts Management**: Control which charts users see on login

### Backend API (api.*)
- **RESTful API**: Complete CRUD operations
- **WebSocket Gateway**: Real-time data streaming
- **JWT Authentication**: Secure user authentication
- **Binance Integration**: Free API integration for market data
- **PostgreSQL Database**: Scalable relational database
- **Redis Caching**: High-performance data caching

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│  Frontend App (Next.js 14 App Router)   │
│  Port: 3000 | Domain: app.*             │
│  - User Interface                        │
│  - Real-time Charts                      │
│  - WebSocket Client                      │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  Backend API (NestJS)                    │
│  Port: 3001 | Domain: api.*             │
│  - REST API                              │
│  - WebSocket Gateway (Socket.io)        │
│  - Binance API Integration              │
│  - Authentication (JWT)                  │
└──────────┬────────────┬─────────────────┘
           │            │
    ┌──────▼─────┐  ┌──▼──────┐
    │ PostgreSQL │  │  Redis  │
    │  Port:5432 │  │Port:6379│
    └────────────┘  └─────────┘
               │
┌──────────────▼──────────────────────────┐
│  Frontend Admin (Next.js 14)            │
│  Port: 3002 | Domain: admin.*           │
│  - Admin Dashboard                       │
│  - User Management                       │
│  - Chart Publishing                      │
└─────────────────────────────────────────┘
```

## 🛠️ Tech Stack

### Backend
- **NestJS** - Scalable Node.js framework
- **Prisma ORM** - Type-safe database access
- **PostgreSQL** - Relational database
- **Redis** - Caching and session storage
- **Socket.io** - WebSocket communication
- **Passport JWT** - Authentication
- **Axios** - HTTP client for Binance API

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **TailwindCSS** - Utility-first CSS
- **Zustand** - State management
- **KLineChart Pro** - Professional charting library
- **Socket.io Client** - Real-time communication
- **React Hot Toast** - Notifications

### Infrastructure
- **Docker & Docker Compose** - Containerization
- **Binance API** - Free market data (no API key needed)

## 📋 Prerequisites

- Docker & Docker Compose (latest version)
- Node.js 20+ (for local development)
- Git

## 🚀 Quick Start

### Option 1: Docker (Recommended)

1. **Clone and navigate to the project**:
```bash
cd /root/trading-platform
```

2. **Start all services**:
```bash
docker-compose up -d
```

3. **Wait for services to initialize** (about 1-2 minutes for first run)

4. **Run database migrations and seed**:
```bash
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma db seed
```

5. **Access the applications**:
- **User App**: http://localhost:3000
- **Admin Panel**: http://localhost:3002
- **API Docs**: http://localhost:3001/api/docs
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

### Option 2: Local Development

1. **Setup Backend**:
```bash
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

2. **Setup Frontend App**:
```bash
cd ../frontend-app
npm install
npm run dev
```

3. **Setup Frontend Admin**:
```bash
cd ../frontend-admin
npm install
npm run dev
```

## 👥 Default Credentials

After running the seed script, you can login with:

### Admin Account
- **Email**: admin@trading.com
- **Password**: admin123456
- **Access**: Full admin privileges, user management, chart publishing

### Demo User Account
- **Email**: demo@trading.com
- **Password**: demo123456
- **Access**: Regular user access, trading interface

## 🔐 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://trading_user:trading_pass_2024@localhost:5432/trading_platform
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=redis_pass_2024
JWT_SECRET=your_super_secret_jwt_key_change_in_production_2024
JWT_EXPIRATION=7d
BINANCE_API_URL=https://api.binance.com
BINANCE_WS_URL=wss://stream.binance.com:9443
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

## 📊 Database Schema

### Main Tables
- **users** - User accounts and authentication
- **user_settings** - User preferences and configurations
- **watchlists** - User's favorite trading pairs
- **chart_layouts** - Saved chart configurations
- **published_charts** - Admin-published charts with drawings
- **favorites** - User's favorite symbols
- **price_alerts** - Price notifications
- **system_logs** - System activity logs
- **user_activities** - User analytics

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `GET /auth/me` - Get current user
- `POST /auth/verify` - Verify JWT token

### Market Data
- `GET /market/search?q=BTC` - Search symbols
- `GET /market/klines?symbol=BTCUSDT&interval=1h` - Get historical data
- `GET /market/ticker?symbol=BTCUSDT` - Get 24hr ticker
- `GET /market/price?symbol=BTCUSDT` - Get current price

### Published Charts
- `GET /charts` - Get all published charts
- `GET /charts/login` - Get charts shown on login
- `POST /charts` - Create chart (Admin)
- `PUT /charts/:id` - Update chart (Admin)
- `DELETE /charts/:id` - Delete chart (Super Admin)

### Users (Admin only)
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user (Super Admin)

### WebSocket Events
- `subscribe` - Subscribe to symbol updates
- `unsubscribe` - Unsubscribe from symbol
- `getHistory` - Get historical kline data
- `kline` - Receive real-time kline updates

## 🎨 Customization

### Adding New Trading Pairs
Edit the symbol selector in:
- `frontend-app/src/app/dashboard/page.tsx`
- Add any Binance trading pair (format: BTCUSDT, ETHUSDT, etc.)

### Changing Chart Timeframes
Modify the interval in WebSocket subscriptions:
- Supported: 1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 8h, 12h, 1d, 3d, 1w, 1M

### Customizing Chart Indicators
Available indicators (configured in published charts):
- Trend: MA, EMA, SMA, BOLL, BBI, SAR
- Momentum: MACD, KDJ, RSI, MTM, ROC, AO
- Volume: VOL, OBV, PVT, EMV, VR
- Oscillators: BIAS, BRAR, CCI, DMI, CR, PSY, DMA, TRIX, WR

## 🐛 Troubleshooting

### Database connection issues
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### Backend not starting
```bash
# Check backend logs
docker-compose logs backend

# Rebuild backend
docker-compose up -d --build backend
```

### WebSocket connection fails
- Ensure CORS is configured correctly in backend
- Check firewall rules for ports 3001
- Verify NEXT_PUBLIC_WS_URL in frontend .env.local

## 📝 Development Workflow

1. **Make changes to code**
2. **Rebuild specific service**:
```bash
docker-compose up -d --build backend
# or
docker-compose up -d --build frontend-app
```

3. **View logs**:
```bash
docker-compose logs -f backend
```

4. **Access database**:
```bash
docker-compose exec postgres psql -U trading_user -d trading_platform
```

5. **Run Prisma Studio** (database GUI):
```bash
cd backend
npx prisma studio
```

## 🔒 Security Considerations

**⚠️ IMPORTANT FOR PRODUCTION:**

1. **Change default passwords** in docker-compose.yml
2. **Generate strong JWT_SECRET**
3. **Enable HTTPS** with SSL certificates
4. **Configure firewall** rules
5. **Set up rate limiting** in production
6. **Enable database backups**
7. **Use environment-specific .env files**
8. **Never commit .env files** to version control

## 🚧 Future Enhancements

- [ ] Community/Social features
- [ ] Public chat in chart view
- [ ] Advanced order types
- [ ] Portfolio tracking
- [ ] Price alerts with email/SMS
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and reports
- [ ] Multi-exchange support
- [ ] Paper trading mode
- [ ] Educational content integration

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review API documentation at http://localhost:3001/api/docs

---

**Built with ❤️ using modern technologies for a professional trading experience.**
