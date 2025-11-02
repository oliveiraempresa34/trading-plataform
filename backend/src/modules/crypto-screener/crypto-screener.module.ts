import { Module } from '@nestjs/common';
import { CryptoScreenerController } from './crypto-screener.controller';
import { CryptoScreenerService } from './crypto-screener.service';
import { DatabaseModule } from '../../database/database.module';
import { MarketDataModule } from '../market-data/market-data.module';
import { BinanceModule } from '../binance/binance.module';

@Module({
  imports: [DatabaseModule, MarketDataModule, BinanceModule],
  controllers: [CryptoScreenerController],
  providers: [CryptoScreenerService],
  exports: [CryptoScreenerService],
})
export class CryptoScreenerModule {}
