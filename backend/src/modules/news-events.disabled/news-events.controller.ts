import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { NewsEventsService } from './news-events.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { CreateNewsSourceDto } from './dto/create-news-source.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('News & Events')
@Controller()
export class NewsEventsController {
  constructor(private readonly newsEventsService: NewsEventsService) {}

  // ==================== NEWS ====================

  @Get('news')
  @ApiOperation({ summary: 'Get news articles' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'tags', required: false, type: [String] })
  @ApiQuery({ name: 'limit', required: false, example: 50 })
  async getNews(
    @Query('category') category?: string,
    @Query('tags') tags?: string | string[],
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    const tagsArray = tags ? (Array.isArray(tags) ? tags : [tags]) : undefined;
    return this.newsEventsService.getNews(category, tagsArray, limitNum);
  }

  @Get('news/featured')
  @ApiOperation({ summary: 'Get featured news (editor\'s picks)' })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  async getFeaturedNews(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.newsEventsService.getFeaturedNews(limitNum);
  }

  @Post('news')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a news article (admin only)' })
  async createNews(@Body() createNewsDto: CreateNewsDto) {
    return this.newsEventsService.createNews(createNewsDto);
  }

  @Put('news/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a news article (admin only)' })
  async updateNews(@Param('id') id: string, @Body() updateNewsDto: UpdateNewsDto) {
    return this.newsEventsService.updateNews(parseInt(id, 10), updateNewsDto);
  }

  @Put('news/:id/editor-pick')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mark news as editor\'s pick (admin only)' })
  async markAsEditorPick(@Param('id') id: string, @Body() body: { isEditorPick: boolean }) {
    return this.newsEventsService.markAsEditorPick(parseInt(id, 10), body.isEditorPick);
  }

  @Delete('news/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a news article (admin only)' })
  async deleteNews(@Param('id') id: string) {
    return this.newsEventsService.deleteNews(parseInt(id, 10));
  }

  // ==================== EVENTS ====================

  @Get('events')
  @ApiOperation({ summary: 'Get upcoming events' })
  @ApiQuery({ name: 'importance', required: false, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] })
  @ApiQuery({ name: 'limit', required: false, example: 50 })
  async getEvents(@Query('importance') importance?: string, @Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.newsEventsService.getEvents(importance, limitNum);
  }

  @Get('events/important')
  @ApiOperation({ summary: 'Get high importance events' })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  async getImportantEvents(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 20;
    return this.newsEventsService.getImportantEvents(limitNum);
  }

  @Post('events')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create an event (admin only)' })
  async createEvent(@Body() createEventDto: CreateEventDto) {
    return this.newsEventsService.createEvent(createEventDto);
  }

  @Put('events/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an event (admin only)' })
  async updateEvent(@Param('id') id: string, @Body() updateEventDto: UpdateEventDto) {
    return this.newsEventsService.updateEvent(parseInt(id, 10), updateEventDto);
  }

  @Delete('events/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an event (admin only)' })
  async deleteEvent(@Param('id') id: string) {
    return this.newsEventsService.deleteEvent(parseInt(id, 10));
  }

  // ==================== NEWS SOURCES ====================

  @Get('news-sources')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all news sources (admin only)' })
  async getNewsSources() {
    return this.newsEventsService.getNewsSources();
  }

  @Post('news-sources')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a news source (admin only)' })
  async createNewsSource(@Body() createNewsSourceDto: CreateNewsSourceDto) {
    return this.newsEventsService.createNewsSource(createNewsSourceDto);
  }

  @Post('news-sources/fetch')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Trigger news fetch from sources (admin only)' })
  async fetchNewsFromSources() {
    return this.newsEventsService.fetchNewsFromSources();
  }
}
