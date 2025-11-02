import { Module } from '@nestjs/common';
import { DexAggregatorService } from './dex-aggregator.service';
import { DexAggregatorController } from './dex-aggregator.controller';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [DexAggregatorController],
  providers: [DexAggregatorService],
  exports: [DexAggregatorService],
})
export class DexAggregatorModule {}
