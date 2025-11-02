import { Module } from '@nestjs/common';
import { ChartLayoutsController } from './chart-layouts.controller';
import { ChartLayoutsService } from './chart-layouts.service';

@Module({
  controllers: [ChartLayoutsController],
  providers: [ChartLayoutsService],
})
export class ChartLayoutsModule {}
