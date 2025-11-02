import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security: Helmet middleware for HTTP headers
  app.use(helmet({
    contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
    crossOriginEmbedderPolicy: false,
  }));

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS configuration
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3002',
      'https://app.terminalpricing.com.br',
      'https://admin.terminalpricing.com.br',
      process.env.FRONTEND_APP_URL,
      process.env.FRONTEND_ADMIN_URL,
    ].filter(Boolean),
    credentials: true,
  });

  // Swagger API Documentation
  const config = new DocumentBuilder()
    .setTitle('Trading Platform API')
    .setDescription('Complete API for Trading Platform with multi-exchange real-time market data, analytics, and research')
    .setVersion('3.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication endpoints')
    .addTag('users', 'User management')
    .addTag('Market Aggregator', 'Unified market data from multiple exchanges')
    .addTag('CoinGecko', 'CoinGecko API integration')
    .addTag('CryptoCompare', 'CryptoCompare API integration')
    .addTag('Binance', 'Binance direct API endpoints')
    .addTag('charts', 'Published charts')
    .addTag('watchlist', 'User watchlists')
    .addTag('Crypto Screener', 'Advanced cryptocurrency screener with custom filters')
    .addTag('Pattern Detection', 'AI-powered chart pattern detection')
    .addTag('Technical Signals', 'Technical analysis signals and indicators')
    .addTag('Alerts', 'Price, volume, and pattern alerts')
    .addTag('User Settings', 'User profile and preferences management')
    .addTag('Two-Factor Auth', 'Two-factor authentication management')
    .addTag('DEX Aggregator', 'Decentralized exchange aggregator for best swap routes')
    .addTag('Research Hub', 'Curated research, coin picks, and market reports')
    .addTag('News & Events', 'Cryptocurrency news and events calendar')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`
    🚀 Trading Platform Backend Started!
    📡 API: http://localhost:${port}
    📚 Swagger Docs: http://localhost:${port}/api/docs
    🔌 WebSocket: ws://localhost:${port}
    🗄️  Database: ${process.env.DATABASE_URL ? '✅ Connected' : '❌ Not configured'}
  `);
}

bootstrap();
