import { Module } from '@nestjs/common';
import { NewsEventsService } from './news-events.service';
import { NewsEventsController } from './news-events.controller';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [NewsEventsController],
  providers: [NewsEventsService],
  exports: [NewsEventsService],
})
export class NewsEventsModule {}
