import { Injectable, Logger, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import WebSocket from 'ws';

export interface KLineData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

@Injectable()
export class BinanceService {
  private readonly logger = new Logger(BinanceService.name);
  private readonly apiUrl: string;
  private readonly wsUrl: string;
  private wsConnections: Map<string, WebSocket> = new Map();

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    this.apiUrl = this.configService.get('BINANCE_API_URL') || 'https://api.binance.com';
    this.wsUrl = this.configService.get('BINANCE_WS_URL') || 'wss://stream.binance.com:9443';
  }

  async getExchangeInfo() {
    const cacheKey = 'binance:exchangeInfo';

    try {
      // Try to get from cache first (15 minutes TTL)
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        return cached;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/api/v3/exchangeInfo`)
      );

      // Cache for 15 minutes (900 seconds)
      await this.cacheManager.set(cacheKey, response.data, 900000);

      return response.data;
    } catch (error) {
      this.logger.error('Error fetching exchange info', error.message);
      throw error;
    }
  }

  async searchSymbols(search: string): Promise<any[]> {
    try {
      const exchangeInfo = await this.getExchangeInfo();
      const symbols = exchangeInfo.symbols
        .filter((s: any) =>
          s.status === 'TRADING' &&
          (s.symbol.toLowerCase().includes(search.toLowerCase()) ||
           s.baseAsset.toLowerCase().includes(search.toLowerCase()))
        )
        .slice(0, 20)
        .map((s: any) => ({
          symbol: s.symbol,
          displayName: `${s.baseAsset}/${s.quoteAsset}`,
          baseAsset: s.baseAsset,
          quoteAsset: s.quoteAsset,
          exchange: 'Binance',
        }));

      return symbols;
    } catch (error) {
      this.logger.error('Error searching symbols', error.message);
      return [];
    }
  }

  async getKlines(symbol: string, interval: string, limit = 500): Promise<KLineData[]> {
    const cacheKey = `binance:klines:${symbol}:${interval}:${limit}`;

    try {
      // Cache for 1-5 minutes depending on interval
      const cacheTTL = this.getCacheTTLForInterval(interval);

      // Try to get from cache first
      const cached = await this.cacheManager.get<KLineData[]>(cacheKey);
      if (cached) {
        return cached;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/api/v3/klines`, {
          params: {
            symbol: symbol.replace('/', ''),
            interval,
            limit,
          },
        })
      );

      const klines: KLineData[] = response.data.map((k: any) => ({
        time: k[0],
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5]),
      }));

      // Cache with appropriate TTL
      await this.cacheManager.set(cacheKey, klines, cacheTTL);

      return klines;
    } catch (error) {
      this.logger.error(`Error fetching klines for ${symbol}`, error.message);
      throw error;
    }
  }

  private getCacheTTLForInterval(interval: string): number {
    // Return cache TTL in milliseconds based on interval
    const ttlMap: Record<string, number> = {
      '1m': 30000,    // 30 seconds
      '5m': 60000,    // 1 minute
      '15m': 120000,  // 2 minutes
      '1h': 300000,   // 5 minutes
      '4h': 600000,   // 10 minutes
      '1d': 900000,   // 15 minutes
      '1w': 1800000,  // 30 minutes
    };

    return ttlMap[interval] || 60000; // Default 1 minute
  }

  async get24hrTicker(symbol?: string) {
    try {
      const cacheKey = symbol ? `binance:ticker:${symbol}` : 'binance:ticker:all';

      // Check cache first (TTL: 1 minute)
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug(`Cache hit for ${cacheKey}`);
        return cached;
      }

      const params = symbol ? { symbol: symbol.replace('/', '') } : {};
      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/api/v3/ticker/24hr`, { params })
      );

      // Cache for 60 seconds
      await this.cacheManager.set(cacheKey, response.data, 60000);
      this.logger.debug(`Cached ${cacheKey} for 60 seconds`);

      return response.data;
    } catch (error) {
      this.logger.error('Error fetching 24hr ticker', error.message);
      throw error;
    }
  }

  async getCurrentPrice(symbol: string) {
    try {
      const cacheKey = `binance:price:${symbol}`;

      // Check cache first (TTL: 30 seconds)
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug(`Cache hit for ${cacheKey}`);
        return cached;
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/api/v3/ticker/price`, {
          params: { symbol: symbol.replace('/', '') },
        })
      );

      // Cache for 30 seconds
      await this.cacheManager.set(cacheKey, response.data, 30000);
      this.logger.debug(`Cached ${cacheKey} for 30 seconds`);

      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching price for ${symbol}`, error.message);
      throw error;
    }
  }

  // WebSocket methods
  subscribeToKlines(symbol: string, interval: string, callback: (data: any) => void) {
    const streamName = `${symbol.toLowerCase().replace('/', '')}@kline_${interval}`;
    const wsUrl = `${this.wsUrl}/ws/${streamName}`;

    const ws = new WebSocket(wsUrl);

    ws.on('open', () => {
      this.logger.log(`Connected to Binance WebSocket: ${streamName}`);
    });

    ws.on('message', (data: string) => {
      const parsed = JSON.parse(data);
      if (parsed.k) {
        const kline = {
          time: parsed.k.t,
          open: parseFloat(parsed.k.o),
          high: parseFloat(parsed.k.h),
          low: parseFloat(parsed.k.l),
          close: parseFloat(parsed.k.c),
          volume: parseFloat(parsed.k.v),
          isFinal: parsed.k.x,
        };
        callback(kline);
      }
    });

    ws.on('error', (error) => {
      this.logger.error(`WebSocket error for ${streamName}:`, error.message);
    });

    ws.on('close', () => {
      this.logger.log(`WebSocket closed for ${streamName}`);
      this.wsConnections.delete(streamName);
    });

    this.wsConnections.set(streamName, ws);
    return streamName;
  }

  unsubscribeFromKlines(streamName: string) {
    const ws = this.wsConnections.get(streamName);
    if (ws) {
      ws.close();
      this.wsConnections.delete(streamName);
      this.logger.log(`Unsubscribed from ${streamName}`);
    }
  }

  closeAllConnections() {
    this.wsConnections.forEach((ws, name) => {
      ws.close();
      this.logger.log(`Closed connection: ${name}`);
    });
    this.wsConnections.clear();
  }
}
