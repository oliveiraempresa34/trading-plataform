import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { PatternDetectionService } from './pattern-detection.service';

@ApiTags('Pattern Detection')
@Controller('patterns')
export class PatternDetectionController {
  constructor(private readonly patternService: PatternDetectionService) {}

  @Get('symbol/:symbol')
  @ApiOperation({ summary: 'Get detected patterns for a symbol' })
  @ApiQuery({ name: 'timeframe', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getPatternsBySymbol(
    @Param('symbol') symbol: string,
    @Query('timeframe') timeframe?: string,
    @Query('limit') limit?: string,
  ) {
    return this.patternService.getPatternsBySymbol(
      symbol,
      timeframe,
      limit ? parseInt(limit) : 50,
    );
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active patterns across all symbols' })
  @ApiQuery({ name: 'limit', required: false })
  async getAllActivePatterns(@Query('limit') limit?: string) {
    return this.patternService.getAllActivePatterns(
      limit ? parseInt(limit) : 100,
    );
  }
}
