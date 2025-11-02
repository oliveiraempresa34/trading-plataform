import { Module } from '@nestjs/common';
import { MarketAggregatorService } from './market-aggregator.service';
import { MarketAggregatorController } from './market-aggregator.controller';
import { BinanceModule } from '../binance/binance.module';
import { CoinGeckoModule } from '../coingecko/coingecko.module';
import { CryptoCompareModule } from '../cryptocompare/cryptocompare.module';

@Module({
  imports: [BinanceModule, CoinGeckoModule, CryptoCompareModule],
  controllers: [MarketAggregatorController],
  providers: [MarketAggregatorService],
  exports: [MarketAggregatorService],
})
export class MarketAggregatorModule {}
