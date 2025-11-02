import { Module } from '@nestjs/common';
import { PublishedChartsController } from './published-charts.controller';
import { PublishedChartsService } from './published-charts.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PublishedChartsController],
  providers: [PublishedChartsService],
  exports: [PublishedChartsService],
})
export class PublishedChartsModule {}
