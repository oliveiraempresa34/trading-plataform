import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BinanceModule } from './modules/binance/binance.module';
import { CoinGeckoModule } from './modules/coingecko/coingecko.module';
import { CryptoCompareModule } from './modules/cryptocompare/cryptocompare.module';
import { MarketAggregatorModule } from './modules/market-aggregator/market-aggregator.module';
import { MarketDataModule } from './modules/market-data/market-data.module';
import { PublishedChartsModule } from './modules/published-charts/published-charts.module';
import { WatchlistModule } from './modules/watchlist/watchlist.module';
import { ChartLayoutsModule } from './modules/chart-layouts/chart-layouts.module';
import { DatabaseModule } from './database/database.module';
import { WebSocketModule } from './websocket/websocket.module';
import { RedisCacheModule } from './cache/cache.module';
import { CryptoScreenerModule } from './modules/crypto-screener/crypto-screener.module';
import { PatternDetectionModule } from './modules/pattern-detection/pattern-detection.module';
import { PublishedNewsModule } from './modules/published-news/published-news.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { TechnicalSignalsModule } from './modules/technical-signals/technical-signals.module';
import { UserSettingsModule } from './modules/user-settings/user-settings.module';
import { TwoFactorModule } from './modules/two-factor/two-factor.module';
import { EmailModule } from './modules/email/email.module';
// import { NewsEventsModule } from './modules/news-events/news-events.module';
// import { DexAggregatorModule } from './modules/dex-aggregator/dex-aggregator.module';
// import { ResearchHubModule } from './modules/research-hub/research-hub.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'production' ? undefined : '.env',
    }),
    // Rate Limiting: 100 requests per minute per IP
    ThrottlerModule.forRoot([{
      ttl: 60000, // 60 seconds
      limit: 100, // 100 requests
    }]),
    // Redis Cache Module
    RedisCacheModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    BinanceModule,
    CoinGeckoModule,
    CryptoCompareModule,
    MarketAggregatorModule,
    MarketDataModule,
    PublishedChartsModule,
    WatchlistModule,
    ChartLayoutsModule,
    WebSocketModule,
    // Analytics & Trading Modules - ACTIVE (5/8 modules working)
    CryptoScreenerModule,
    PatternDetectionModule,
    PublishedNewsModule,
    TechnicalSignalsModule,
    AlertsModule,
    // User Settings & Security Modules
    UserSettingsModule,
    TwoFactorModule,
    // Email Module
    EmailModule,
    // TODO: Activate remaining 3 modules when needed
    // NewsEventsModule,
    // DexAggregatorModule,
    // ResearchHubModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
