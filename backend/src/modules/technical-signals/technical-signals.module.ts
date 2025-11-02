import { Module } from '@nestjs/common';
import { TechnicalSignalsService } from './technical-signals.service';
import { TechnicalSignalsController } from './technical-signals.controller';
import { DatabaseModule } from '../../database/database.module';
import { BinanceModule } from '../binance/binance.module';

@Module({
  imports: [DatabaseModule, BinanceModule],
  controllers: [TechnicalSignalsController],
  providers: [TechnicalSignalsService],
  exports: [TechnicalSignalsService],
})
export class TechnicalSignalsModule {}
