import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { BinanceService } from './binance.service';

@ApiTags('Binance')
@Controller('binance')
export class BinanceController {
  constructor(private binanceService: BinanceService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search trading symbols' })
  @ApiQuery({ name: 'q', required: true })
  async searchSymbols(@Query('q') query: string) {
    return this.binanceService.searchSymbols(query);
  }

  @Get('klines')
  @ApiOperation({ summary: 'Get historical kline data' })
  @ApiQuery({ name: 'symbol', required: true, example: 'BTCUSDT' })
  @ApiQuery({ name: 'interval', required: true, example: '1h' })
  @ApiQuery({ name: 'limit', required: false, example: 500 })
  async getKlines(
    @Query('symbol') symbol: string,
    @Query('interval') interval: string,
    @Query('limit') limit?: string,
  ) {
    return this.binanceService.getKlines(symbol, interval, limit ? parseInt(limit) : 500);
  }

  @Get('ticker')
  @ApiOperation({ summary: 'Get 24hr ticker data' })
  @ApiQuery({ name: 'symbol', required: false })
  async get24hrTicker(@Query('symbol') symbol?: string) {
    return this.binanceService.get24hrTicker(symbol);
  }

  @Get('price')
  @ApiOperation({ summary: 'Get current price' })
  @ApiQuery({ name: 'symbol', required: true })
  async getCurrentPrice(@Query('symbol') symbol: string) {
    return this.binanceService.getCurrentPrice(symbol);
  }

  @Get('exchange-info')
  @ApiOperation({ summary: 'Get exchange information' })
  async getExchangeInfo() {
    return this.binanceService.getExchangeInfo();
  }
}
