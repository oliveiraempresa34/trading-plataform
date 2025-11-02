import { Module } from '@nestjs/common';
import { ResearchHubService } from './research-hub.service';
import { ResearchHubController } from './research-hub.controller';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ResearchHubController],
  providers: [ResearchHubService],
  exports: [ResearchHubService],
})
export class ResearchHubModule {}
