import { Module } from '@nestjs/common';
import { BinanceModule } from '../binance/binance.module';
import { MarketDataService } from './market-data.service';

@Module({
  imports: [BinanceModule],
  providers: [MarketDataService],
  exports: [MarketDataService],
})
export class MarketDataModule {}
