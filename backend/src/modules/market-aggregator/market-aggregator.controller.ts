import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { MarketAggregatorService, Exchange } from './market-aggregator.service';

@ApiTags('Market Aggregator')
@Controller('market')
export class MarketAggregatorController {
  constructor(private readonly marketAggregatorService: MarketAggregatorService) {}

  @Get('price')
  @ApiOperation({ summary: 'Get aggregated price from multiple exchanges' })
  @ApiQuery({ name: 'symbol', description: 'Trading symbol (e.g., BTC, ETH)', required: true })
  @ApiQuery({ name: 'exchange', description: 'Specific exchange or "all"', required: false, enum: Exchange })
  async getAggregatedPrice(
    @Query('symbol') symbol: string,
    @Query('exchange') exchange?: Exchange,
  ) {
    return this.marketAggregatorService.getAggregatedPrice(symbol, exchange);
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending coins from multiple sources' })
  async getTrending() {
    return this.marketAggregatorService.getTrending();
  }

  @Get('top')
  @ApiOperation({ summary: 'Get top coins by market cap from multiple sources' })
  @ApiQuery({ name: 'limit', description: 'Number of results', required: false })
  async getTopCoins(@Query('limit') limit?: number) {
    return this.marketAggregatorService.getTopCoins(limit);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search across multiple exchanges' })
  @ApiQuery({ name: 'q', description: 'Search query' })
  async search(@Query('q') query: string) {
    return this.marketAggregatorService.search(query);
  }

  @Get('global')
  @ApiOperation({ summary: 'Get global market data' })
  async getGlobalData() {
    return this.marketAggregatorService.getGlobalData();
  }

  @Get('news')
  @ApiOperation({ summary: 'Get latest cryptocurrency news' })
  @ApiQuery({ name: 'lang', description: 'Language (EN, PT, etc.)', required: false })
  async getNews(@Query('lang') lang?: string) {
    return this.marketAggregatorService.getNews(lang);
  }

  @Get('overview')
  @ApiOperation({ summary: 'Get market overview with top cryptocurrencies' })
  async getMarketOverview() {
    return this.marketAggregatorService.getMarketOverview();
  }
}
