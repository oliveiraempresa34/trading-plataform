import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { CryptoScreenerService } from './crypto-screener.service';
import { CreateScreenerFilterDto, UpdateScreenerFilterDto, ScreenCryptoDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Crypto Screener')
@Controller('crypto-screener')
export class CryptoScreenerController {
  constructor(private readonly screenerService: CryptoScreenerService) {}

  // ==================== SCREEN CRYPTOS ====================

  @Post('screen')
  @ApiOperation({ summary: 'Screen cryptocurrencies with filters' })
  @ApiResponse({ status: 200, description: 'Returns filtered cryptocurrencies' })
  async screenCryptos(@Body() dto: ScreenCryptoDto) {
    return this.screenerService.screenCryptos(dto);
  }

  @Get('presets')
  @ApiOperation({ summary: 'Get preset filters' })
  async getPresets() {
    return this.screenerService.getPresetFilters();
  }

  // ==================== SAVED FILTERS ====================

  @Post('filters')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a custom screener filter' })
  async createFilter(@Request() req, @Body() dto: CreateScreenerFilterDto) {
    return this.screenerService.createFilter(req.user.sub, dto);
  }

  @Get('filters')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user saved filters' })
  async getUserFilters(@Request() req) {
    return this.screenerService.getUserFilters(req.user.sub);
  }

  @Get('filters/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get filter by ID' })
  async getFilterById(@Request() req, @Param('id') id: string) {
    return this.screenerService.getFilterById(id, req.user.sub);
  }

  @Put('filters/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a filter' })
  async updateFilter(
    @Request() req,
    @Param('id') id: string,
    @Body() dto: UpdateScreenerFilterDto,
  ) {
    return this.screenerService.updateFilter(id, req.user.sub, dto);
  }

  @Delete('filters/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a filter' })
  async deleteFilter(@Request() req, @Param('id') id: string) {
    return this.screenerService.deleteFilter(id, req.user.sub);
  }
}
