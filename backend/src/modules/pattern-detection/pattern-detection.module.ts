import { Module } from '@nestjs/common';
import { PatternDetectionController } from './pattern-detection.controller';
import { PatternDetectionService } from './pattern-detection.service';
import { DatabaseModule } from '../../database/database.module';
import { BinanceModule } from '../binance/binance.module';

@Module({
  imports: [DatabaseModule, BinanceModule],
  controllers: [PatternDetectionController],
  providers: [PatternDetectionService],
  exports: [PatternDetectionService],
})
export class PatternDetectionModule {}
