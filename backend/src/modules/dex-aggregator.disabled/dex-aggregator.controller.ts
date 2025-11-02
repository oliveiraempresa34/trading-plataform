import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DexAggregatorService } from './dex-aggregator.service';
import { GetQuoteDto } from './dto/get-quote.dto';
import { CreateConfigDto } from './dto/create-config.dto';
import { UpdateConfigDto } from './dto/update-config.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('DEX Aggregator')
@Controller('dex')
export class DexAggregatorController {
  constructor(private readonly dexAggregatorService: DexAggregatorService) {}

  @Post('quote')
  @ApiOperation({ summary: 'Get swap quote from DEX aggregators (public)' })
  async getQuote(@Body() getQuoteDto: GetQuoteDto) {
    return this.dexAggregatorService.getQuote(
      getQuoteDto.fromToken,
      getQuoteDto.toToken,
      getQuoteDto.amount,
    );
  }

  @Post('best-route')
  @ApiOperation({ summary: 'Find best route across multiple DEXes (public)' })
  async getBestRoute(@Body() getQuoteDto: GetQuoteDto) {
    return this.dexAggregatorService.getBestRoute(
      getQuoteDto.fromToken,
      getQuoteDto.toToken,
      getQuoteDto.amount,
    );
  }

  @Get('providers')
  @ApiOperation({ summary: 'Get enabled DEX providers (public)' })
  async getProviders() {
    return this.dexAggregatorService.getProviders();
  }

  @Post('config')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create DEX provider config (admin only)' })
  async createConfig(@Body() createConfigDto: CreateConfigDto) {
    return this.dexAggregatorService.createConfig(createConfigDto);
  }

  @Get('config')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all DEX provider configs (admin only)' })
  async getConfigs() {
    return this.dexAggregatorService.getConfigs();
  }

  @Put('config/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update DEX provider config (admin only)' })
  async updateConfig(@Param('id') id: string, @Body() updateConfigDto: UpdateConfigDto) {
    return this.dexAggregatorService.updateConfig(parseInt(id, 10), updateConfigDto);
  }

  @Delete('config/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete DEX provider config (admin only)' })
  async deleteConfig(@Param('id') id: string) {
    return this.dexAggregatorService.deleteConfig(parseInt(id, 10));
  }
}
