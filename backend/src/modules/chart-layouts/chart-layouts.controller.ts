import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChartLayoutsService } from './chart-layouts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('chart-layouts')
@Controller('chart-layouts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChartLayoutsController {
  constructor(private layoutsService: ChartLayoutsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user chart layouts' })
  async getUserLayouts(@Request() req) {
    return this.layoutsService.findByUser(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create chart layout' })
  async createLayout(@Request() req, @Body() data: any) {
    return this.layoutsService.create(req.user.id, data);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get layout by ID' })
  async getLayoutById(@Param('id') id: string) {
    return this.layoutsService.findById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update layout' })
  async updateLayout(@Param('id') id: string, @Body() data: any) {
    return this.layoutsService.update(id, data);
  }

  @Put(':id/set-default')
  @ApiOperation({ summary: 'Set layout as default' })
  async setDefault(@Request() req, @Param('id') id: string) {
    return this.layoutsService.setDefault(req.user.id, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete layout' })
  async deleteLayout(@Param('id') id: string) {
    return this.layoutsService.delete(id);
  }
}
