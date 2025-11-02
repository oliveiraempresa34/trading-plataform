import { Module } from '@nestjs/common';
import { PublishedNewsController } from './published-news.controller';
import { PublishedNewsService } from './published-news.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [PublishedNewsController],
  providers: [PublishedNewsService],
  exports: [PublishedNewsService],
})
export class PublishedNewsModule {}
