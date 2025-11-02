import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateScreenerFilterDto, UpdateScreenerFilterDto, ScreenCryptoDto } from './dto';
import axios from 'axios';

@Injectable()
export class CryptoScreenerService {
  constructor(private prisma: PrismaService) {}

  // ==================== SCREENER FILTERS (CRUD) ====================

  async createFilter(userId: string, dto: CreateScreenerFilterDto) {
    return this.prisma.screenerFilter.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
        criteria: dto.criteria,
        columns: dto.columns || ['symbol', 'price', 'marketCap', 'volume', 'change24h'],
        sortBy: dto.sortBy || 'marketCap',
        sortOrder: dto.sortOrder || 'desc',
        isPublic: dto.isPublic || false,
      },
    });
  }

  async getUserFilters(userId: string) {
    return this.prisma.screenerFilter.findMany({
      where: {
        OR: [
          { userId },
          { isPublic: true },
        ],
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getFilterById(filterId: string, userId: string) {
    const filter = await this.prisma.screenerFilter.findUnique({
      where: { id: filterId },
    });

    if (!filter) {
      throw new NotFoundException('Filter not found');
    }

    // Check access rights
    if (filter.userId !== userId && !filter.isPublic) {
      throw new NotFoundException('Filter not found');
    }

    return filter;
  }

  async updateFilter(filterId: string, userId: string, dto: UpdateScreenerFilterDto) {
    // Verify ownership
    const filter = await this.prisma.screenerFilter.findUnique({
      where: { id: filterId },
    });

    if (!filter || filter.userId !== userId) {
      throw new NotFoundException('Filter not found');
    }

    return this.prisma.screenerFilter.update({
      where: { id: filterId },
      data: dto,
    });
  }

  async deleteFilter(filterId: string, userId: string) {
    const filter = await this.prisma.screenerFilter.findUnique({
      where: { id: filterId },
    });

    if (!filter || filter.userId !== userId) {
      throw new NotFoundException('Filter not found');
    }

    return this.prisma.screenerFilter.delete({
      where: { id: filterId },
    });
  }

  // ==================== SCREENING LOGIC ====================

  async screenCryptos(dto: ScreenCryptoDto) {
    // Fetch market data from CoinGecko
    const marketData = await this.fetchMarketData();

    // Apply filters
    let filtered = marketData;

    // Market Cap filter
    if (dto.criteria?.marketCap) {
      const { min, max } = dto.criteria.marketCap;
      filtered = filtered.filter(coin => {
        const mc = coin.market_cap || 0;
        return (min === undefined || mc >= min) && (max === undefined || mc <= max);
      });
    }

    // Volume filter
    if (dto.criteria?.volume) {
      const { min, max } = dto.criteria.volume;
      filtered = filtered.filter(coin => {
        const vol = coin.total_volume || 0;
        return (min === undefined || vol >= min) && (max === undefined || vol <= max);
      });
    }

    // Price change filter
    if (dto.criteria?.priceChange24h) {
      const { min, max } = dto.criteria.priceChange24h;
      filtered = filtered.filter(coin => {
        const change = coin.price_change_percentage_24h || 0;
        return (min === undefined || change >= min) && (max === undefined || change <= max);
      });
    }

    // For technical indicators, we need to fetch kline data and calculate
    // This would be done in a worker for performance
    if (dto.criteria?.indicators) {
      filtered = await this.applyIndicatorFilters(filtered, dto.criteria.indicators);
    }

    // Sort results
    const sortBy = dto.sortBy || 'market_cap';
    const sortOrder = dto.sortOrder || 'desc';

    filtered.sort((a, b) => {
      const aVal = a[sortBy] || 0;
      const bVal = b[sortBy] || 0;
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    });

    // Limit results
    const limit = dto.limit || 100;
    return {
      total: filtered.length,
      data: filtered.slice(0, limit),
    };
  }

  private async fetchMarketData() {
    try {
      const response = await axios.get(
        'https://api.coingecko.com/api/v3/coins/markets',
        {
          params: {
            vs_currency: 'usd',
            order: 'market_cap_desc',
            per_page: 250,
            page: 1,
            sparkline: false,
            price_change_percentage: '24h,7d',
          },
        },
      );

      return response.data;
    } catch (error) {
      console.error('Error fetching market data:', error);
      return [];
    }
  }

  private async applyIndicatorFilters(coins: any[], indicators: any) {
    // This is a placeholder - in production, this would:
    // 1. Fetch historical kline data for each coin
    // 2. Calculate technical indicators (RSI, MACD, MA, etc.)
    // 3. Apply filters based on indicator values

    // For now, we'll just return the coins as-is
    // The actual implementation would be in a worker service
    return coins;
  }

  // ==================== PRESET FILTERS ====================

  async getPresetFilters() {
    return [
      {
        id: 'top-gainers',
        name: 'Top Gainers 24h',
        description: 'Cryptocurrencies with highest 24h price increase',
        criteria: {
          priceChange24h: { min: 5 },
          marketCap: { min: 1000000 },
        },
        sortBy: 'price_change_percentage_24h',
        sortOrder: 'desc',
      },
      {
        id: 'top-losers',
        name: 'Top Losers 24h',
        description: 'Cryptocurrencies with highest 24h price decrease',
        criteria: {
          priceChange24h: { max: -5 },
          marketCap: { min: 1000000 },
        },
        sortBy: 'price_change_percentage_24h',
        sortOrder: 'asc',
      },
      {
        id: 'high-volume',
        name: 'High Volume',
        description: 'Cryptocurrencies with high trading volume',
        criteria: {
          volume: { min: 10000000 },
        },
        sortBy: 'total_volume',
        sortOrder: 'desc',
      },
      {
        id: 'large-cap',
        name: 'Large Cap',
        description: 'Cryptocurrencies with market cap > $1B',
        criteria: {
          marketCap: { min: 1000000000 },
        },
        sortBy: 'market_cap',
        sortOrder: 'desc',
      },
      {
        id: 'mid-cap',
        name: 'Mid Cap',
        description: 'Cryptocurrencies with market cap between $100M - $1B',
        criteria: {
          marketCap: { min: 100000000, max: 1000000000 },
        },
        sortBy: 'market_cap',
        sortOrder: 'desc',
      },
      {
        id: 'small-cap-gems',
        name: 'Small Cap Gems',
        description: 'Small cap coins with positive momentum',
        criteria: {
          marketCap: { min: 10000000, max: 100000000 },
          priceChange24h: { min: 0 },
          volume: { min: 1000000 },
        },
        sortBy: 'price_change_percentage_24h',
        sortOrder: 'desc',
      },
    ];
  }
}
