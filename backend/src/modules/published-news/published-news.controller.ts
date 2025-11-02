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
  Request,
} from '@nestjs/common';
import { PublishedNewsService } from './published-news.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreatePublishedNewsDto, UpdatePublishedNewsDto, QueryPublishedNewsDto } from './dto/published-news.dto';

@Controller('published-news')
export class PublishedNewsController {
  constructor(private readonly publishedNewsService: PublishedNewsService) {}

  // PUBLIC ENDPOINTS
  @Get('public')
  async getPublicNews(@Query() query: QueryPublishedNewsDto) {
    return this.publishedNewsService.getPublicNews(query);
  }

  @Get('public/:id')
  async getPublicNewsById(@Param('id') id: string) {
    return this.publishedNewsService.getPublicNewsById(id);
  }

  @Get('dashboard')
  async getDashboardNews(@Query('limit') limit?: string) {
    return this.publishedNewsService.getDashboardNews(limit ? parseInt(limit) : 5);
  }

  // ADMIN ENDPOINTS
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async create(@Body() createDto: CreatePublishedNewsDto, @Request() req) {
    return this.publishedNewsService.create(createDto, req.user.id, req.user.username);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getAll(@Query() query: QueryPublishedNewsDto) {
    return this.publishedNewsService.getAll(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getById(@Param('id') id: string) {
    return this.publishedNewsService.getById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async update(@Param('id') id: string, @Body() updateDto: UpdatePublishedNewsDto) {
    return this.publishedNewsService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async delete(@Param('id') id: string) {
    return this.publishedNewsService.delete(id);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async publish(@Param('id') id: string) {
    return this.publishedNewsService.publish(id);
  }

  @Post(':id/unpublish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async unpublish(@Param('id') id: string) {
    return this.publishedNewsService.unpublish(id);
  }

  @Post(':id/increment-view')
  async incrementView(@Param('id') id: string) {
    return this.publishedNewsService.incrementView(id);
  }
}
