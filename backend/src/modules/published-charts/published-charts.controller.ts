import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { PublishedChartsService } from './published-charts.service';
import { CreatePublishedChartDto, UpdatePublishedChartDto, QueryPublishedChartsDto } from './dto/published-chart.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('published-charts')
export class PublishedChartsController {
  constructor(private readonly chartsService: PublishedChartsService) {}

  // Public endpoints
  @Get('public')
  async getPublicCharts(@Query() query: QueryPublishedChartsDto) {
    return this.chartsService.getPublicCharts(query);
  }

  @Get('public/:id')
  async getPublicChartById(@Param('id') id: string) {
    return this.chartsService.getPublicChartById(id);
  }

  @Get('dashboard')
  async getDashboardCharts(@Query('limit') limit?: string) {
    return this.chartsService.getDashboardCharts(limit ? parseInt(limit) : 5);
  }

  @Get('login')
  async getLoginCharts() {
    return this.chartsService.getLoginCharts();
  }

  @Get('patterns')
  async getPatterns() {
    return this.chartsService.getPatterns();
  }

  @Post('public/:id/view')
  async incrementView(@Param('id') id: string) {
    return this.chartsService.incrementView(id);
  }

  @Post('public/:id/like')
  async toggleLike(@Param('id') id: string, @Body('userId') userId?: string) {
    return this.chartsService.toggleLike(id, userId);
  }

  // Admin endpoints
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async create(@Body() dto: CreatePublishedChartDto, @Request() req: any) {
    return this.chartsService.create(dto, req.user.id, req.user.username);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getAll(@Query() query: QueryPublishedChartsDto) {
    return this.chartsService.getAll(query);
  }

  @Get('statistics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getStatistics() {
    return this.chartsService.getStatistics();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async getById(@Param('id') id: string) {
    return this.chartsService.getById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async update(@Param('id') id: string, @Body() dto: UpdatePublishedChartDto) {
    return this.chartsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async delete(@Param('id') id: string) {
    return this.chartsService.delete(id);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async publish(@Param('id') id: string) {
    return this.chartsService.publish(id);
  }

  @Post(':id/unpublish')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async unpublish(@Param('id') id: string) {
    return this.chartsService.unpublish(id);
  }

  @Post(':id/toggle-active')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async toggleActive(@Param('id') id: string) {
    return this.chartsService.toggleActive(id);
  }
}
