import { Module } from '@nestjs/common';
import { MarketGateway } from './market.gateway';
import { MarketDataModule } from '../modules/market-data/market-data.module';

@Module({
  imports: [MarketDataModule],
  providers: [MarketGateway],
})
export class WebSocketModule {}
