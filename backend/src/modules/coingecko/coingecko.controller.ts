import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiParam } from '@nestjs/swagger';
import { CoinGeckoService } from './coingecko.service';

@ApiTags('CoinGecko')
@Controller('coingecko')
export class CoinGeckoController {
  constructor(private readonly coinGeckoService: CoinGeckoService) {}

  @Get('coins/list')
  @ApiOperation({ summary: 'Get list of all supported coins' })
  async getCoinsList() {
    return this.coinGeckoService.getCoinsList();
  }

  @Get('price')
  @ApiOperation({ summary: 'Get current price of cryptocurrencies' })
  @ApiQuery({ name: 'ids', description: 'Comma-separated coin ids (e.g., bitcoin,ethereum)', required: true })
  @ApiQuery({ name: 'vs_currencies', description: 'Comma-separated currencies (e.g., usd,eur)', required: false })
  async getPrice(
    @Query('ids') ids: string,
    @Query('vs_currencies') vsCurrencies?: string,
  ) {
    return this.coinGeckoService.getPrice(ids, vsCurrencies);
  }

  @Get('market-chart/:id')
  @ApiOperation({ summary: 'Get historical market data' })
  @ApiParam({ name: 'id', description: 'Coin id (e.g., bitcoin)' })
  @ApiQuery({ name: 'vs_currency', description: 'Target currency', required: false })
  @ApiQuery({ name: 'days', description: 'Days of data (1/7/14/30/90/180/365)', required: false })
  async getMarketChart(
    @Param('id') id: string,
    @Query('vs_currency') vsCurrency?: string,
    @Query('days') days?: number,
  ) {
    return this.coinGeckoService.getMarketChart(id, vsCurrency, days);
  }

  @Get('coin/:id')
  @ApiOperation({ summary: 'Get detailed coin data' })
  @ApiParam({ name: 'id', description: 'Coin id (e.g., bitcoin)' })
  async getCoinData(@Param('id') id: string) {
    return this.coinGeckoService.getCoinData(id);
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending coins (top-7)' })
  async getTrending() {
    return this.coinGeckoService.getTrending();
  }

  @Get('top')
  @ApiOperation({ summary: 'Get top coins by market cap' })
  @ApiQuery({ name: 'vs_currency', description: 'Target currency', required: false })
  @ApiQuery({ name: 'per_page', description: 'Results per page (max 250)', required: false })
  @ApiQuery({ name: 'page', description: 'Page number', required: false })
  async getTopCoins(
    @Query('vs_currency') vsCurrency?: string,
    @Query('per_page') perPage?: number,
    @Query('page') page?: number,
  ) {
    return this.coinGeckoService.getTopCoins(vsCurrency, perPage, page);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search for coins, categories and markets' })
  @ApiQuery({ name: 'q', description: 'Search query' })
  async search(@Query('q') query: string) {
    return this.coinGeckoService.search(query);
  }

  @Get('global')
  @ApiOperation({ summary: 'Get global cryptocurrency data' })
  async getGlobal() {
    return this.coinGeckoService.getGlobal();
  }

  @Get('ohlc/:id')
  @ApiOperation({ summary: 'Get OHLC chart data' })
  @ApiParam({ name: 'id', description: 'Coin id' })
  @ApiQuery({ name: 'vs_currency', description: 'Target currency', required: false })
  @ApiQuery({ name: 'days', description: 'Days (1/7/14/30/90/180/365)', required: false })
  async getOHLC(
    @Param('id') id: string,
    @Query('vs_currency') vsCurrency?: string,
    @Query('days') days?: number,
  ) {
    return this.coinGeckoService.getOHLC(id, vsCurrency, days);
  }
}
