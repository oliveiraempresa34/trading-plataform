import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';
import { CryptoCompareService } from './cryptocompare.service';

@ApiTags('CryptoCompare')
@Controller('cryptocompare')
export class CryptoCompareController {
  constructor(private readonly cryptoCompareService: CryptoCompareService) {}

  @Get('price/multi')
  @ApiOperation({ summary: 'Get price for multiple symbols' })
  @ApiQuery({ name: 'fsyms', description: 'From symbols (comma-separated, e.g., BTC,ETH)', required: true })
  @ApiQuery({ name: 'tsyms', description: 'To symbols (comma-separated, e.g., USD,EUR)', required: false })
  async getPriceMulti(
    @Query('fsyms') fsyms: string,
    @Query('tsyms') tsyms?: string,
  ) {
    return this.cryptoCompareService.getPriceMulti(fsyms, tsyms);
  }

  @Get('price/full')
  @ApiOperation({ summary: 'Get full price data with change and volume' })
  @ApiQuery({ name: 'fsyms', description: 'From symbols (comma-separated)', required: true })
  @ApiQuery({ name: 'tsyms', description: 'To symbols (comma-separated)', required: false })
  async getPriceFull(
    @Query('fsyms') fsyms: string,
    @Query('tsyms') tsyms?: string,
  ) {
    return this.cryptoCompareService.getPriceFull(fsyms, tsyms);
  }

  @Get('historical/daily')
  @ApiOperation({ summary: 'Get historical daily OHLCV data' })
  @ApiQuery({ name: 'fsym', description: 'From symbol (e.g., BTC)', required: true })
  @ApiQuery({ name: 'tsym', description: 'To symbol (e.g., USD)', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of data points (max: 2000)', required: false })
  async getHistoricalDaily(
    @Query('fsym') fsym: string,
    @Query('tsym') tsym?: string,
    @Query('limit') limit?: number,
  ) {
    return this.cryptoCompareService.getHistoricalDaily(fsym, tsym, limit);
  }

  @Get('historical/hourly')
  @ApiOperation({ summary: 'Get historical hourly OHLCV data' })
  @ApiQuery({ name: 'fsym', description: 'From symbol', required: true })
  @ApiQuery({ name: 'tsym', description: 'To symbol', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of data points (max: 2000)', required: false })
  async getHistoricalHourly(
    @Query('fsym') fsym: string,
    @Query('tsym') tsym?: string,
    @Query('limit') limit?: number,
  ) {
    return this.cryptoCompareService.getHistoricalHourly(fsym, tsym, limit);
  }

  @Get('historical/minute')
  @ApiOperation({ summary: 'Get historical minute OHLCV data' })
  @ApiQuery({ name: 'fsym', description: 'From symbol', required: true })
  @ApiQuery({ name: 'tsym', description: 'To symbol', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of data points (max: 2000)', required: false })
  async getHistoricalMinute(
    @Query('fsym') fsym: string,
    @Query('tsym') tsym?: string,
    @Query('limit') limit?: number,
  ) {
    return this.cryptoCompareService.getHistoricalMinute(fsym, tsym, limit);
  }

  @Get('top/volume')
  @ApiOperation({ summary: 'Get top coins by total volume' })
  @ApiQuery({ name: 'tsym', description: 'To symbol', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of results (max: 100)', required: false })
  async getTopByVolume(
    @Query('tsym') tsym?: string,
    @Query('limit') limit?: number,
  ) {
    return this.cryptoCompareService.getTopByVolume(tsym, limit);
  }

  @Get('top/marketcap')
  @ApiOperation({ summary: 'Get top coins by market cap' })
  @ApiQuery({ name: 'tsym', description: 'To symbol', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of results (max: 100)', required: false })
  async getTopByMarketCap(
    @Query('tsym') tsym?: string,
    @Query('limit') limit?: number,
  ) {
    return this.cryptoCompareService.getTopByMarketCap(tsym, limit);
  }

  @Get('exchanges')
  @ApiOperation({ summary: 'Get all exchanges and trading pairs' })
  async getAllExchanges() {
    return this.cryptoCompareService.getAllExchanges();
  }

  @Get('news')
  @ApiOperation({ summary: 'Get latest news articles' })
  @ApiQuery({ name: 'lang', description: 'Language (EN, PT, etc.)', required: false })
  async getNews(@Query('lang') lang?: string) {
    return this.cryptoCompareService.getNews(lang);
  }

  @Get('coins')
  @ApiOperation({ summary: 'Get list of all coins' })
  async getAllCoins() {
    return this.cryptoCompareService.getAllCoins();
  }

  @Get('rate-limit')
  @ApiOperation({ summary: 'Get rate limit stats' })
  async getRateLimitStats() {
    return this.cryptoCompareService.getRateLimitStats();
  }
}
