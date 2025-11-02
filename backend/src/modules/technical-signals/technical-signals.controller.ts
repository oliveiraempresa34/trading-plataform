import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { TechnicalSignalsService } from './technical-signals.service';

@ApiTags('Technical Signals')
@Controller('signals')
export class TechnicalSignalsController {
  constructor(private readonly technicalSignalsService: TechnicalSignalsService) {}

  @Get(':symbol')
  @ApiOperation({ summary: 'Get technical signals for a specific symbol' })
  @ApiParam({ name: 'symbol', description: 'Trading pair symbol (e.g., BTCUSDT)' })
  @ApiQuery({ name: 'timeframe', required: false, description: 'Timeframe (e.g., 1h, 4h, 1d)', example: '1h' })
  async getSignalsForSymbol(
    @Param('symbol') symbol: string,
    @Query('timeframe') timeframe: string = '1h',
  ) {
    const summary = await this.technicalSignalsService.getSignalsSummary(symbol.toUpperCase(), timeframe);

    if (!summary) {
      return {
        symbol: symbol.toUpperCase(),
        timeframe,
        message: 'No recent signals available',
        signals: [],
        bullishCount: 0,
        bearishCount: 0,
        neutralCount: 0,
        overallRecommendation: 'NEUTRAL',
      };
    }

    return summary;
  }

  @Get('summary/all')
  @ApiOperation({ summary: 'Get summary of all active technical signals' })
  @ApiQuery({ name: 'limit', required: false, description: 'Maximum number of signals to return', example: 50 })
  async getAllSignalsSummary(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    return this.technicalSignalsService.getAllSignals(limitNum);
  }
}
