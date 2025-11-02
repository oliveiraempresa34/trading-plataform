import { Module } from '@nestjs/common';
import { CoinGeckoService } from './coingecko.service';
import { CoinGeckoController } from './coingecko.controller';

@Module({
  controllers: [CoinGeckoController],
  providers: [CoinGeckoService],
  exports: [CoinGeckoService],
})
export class CoinGeckoModule {}
