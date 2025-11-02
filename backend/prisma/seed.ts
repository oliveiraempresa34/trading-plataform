import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123456', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@trading.com' },
    update: {},
    create: {
      email: 'admin@trading.com',
      username: 'admin',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'SUPER_ADMIN',
      isActive: true,
      emailVerified: true,
      settings: {
        create: {
          theme: 'dark',
          language: 'en-US',
          timezone: 'UTC',
          defaultTimeframe: '1h',
          defaultChartType: 'candle_solid',
        },
      },
    },
  });

  console.log('✅ Admin user created:', admin.email);

  // Create demo user
  const demoPassword = await bcrypt.hash('demo123456', 10);
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@trading.com' },
    update: {},
    create: {
      email: 'demo@trading.com',
      username: 'demo',
      password: demoPassword,
      firstName: 'Demo',
      lastName: 'User',
      role: 'USER',
      isActive: true,
      emailVerified: true,
      settings: {
        create: {
          theme: 'dark',
          language: 'en-US',
          timezone: 'UTC',
          defaultTimeframe: '4h',
          defaultChartType: 'candle_solid',
        },
      },
    },
  });

  console.log('✅ Demo user created:', demoUser.email);

  // Create a sample published chart
  // Create a sample published chart
  const publishedChart = await prisma.publishedChart.create({
    data: {
      title: 'BTC/USDT Technical Analysis',
      description: 'Bitcoin support and resistance levels with trend analysis',
      symbol: 'BTCUSDT',
      timeframe: '4h',
      authorId: admin.id,
      authorName: admin.username,
      overlays: { drawings: [] },
      indicators: { main: [], sub: [] },
      settings: { theme: 'dark' },
      showOnLogin: true,
      priority: 10,
      isActive: true,
      isPublished: true,
      pattern: 'SUPPORT_LEVEL',
      patternTags: ['support', 'resistance', 'BTC'],
    },
  });

  console.log('✅ Sample published chart created:', publishedChart.title);

  // Create sample watchlist
  const watchlist = await prisma.watchlist.create({
    data: {
      userId: demoUser.id,
      name: 'My Favorites',
      symbols: ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'ADAUSDT', 'SOLUSDT'],
    },
  });

  console.log('✅ Sample watchlist created:', watchlist.name);

  console.log('🎉 Seed completed successfully!');
  console.log('\n📝 Login Credentials:');
  console.log('   Admin: admin@trading.com / admin123456');
  console.log('   Demo:  demo@trading.com / demo123456\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
