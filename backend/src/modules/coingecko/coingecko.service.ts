import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class CoinGeckoService {
  private readonly logger = new Logger(CoinGeckoService.name);
  private readonly apiClient: AxiosInstance;
  private readonly baseUrl = 'https://api.coingecko.com/api/v3';

  constructor() {
    this.apiClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'Accept': 'application/json',
      },
    });

    // Request interceptor for logging
    this.apiClient.interceptors.request.use((config) => {
      this.logger.log(`CoinGecko API Request: ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });

    // Response interceptor for error handling
    this.apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        this.logger.error(`CoinGecko API Error: ${error.message}`);
        throw new HttpException(
          error.response?.data?.error || 'CoinGecko API error',
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      },
    );
  }

  /**
   * Get list of all supported coins with id, name and symbol
   */
  async getCoinsList() {
    try {
      const response = await this.apiClient.get('/coins/list');
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching coins list:', error);
      throw error;
    }
  }

  /**
   * Get current price of cryptocurrencies
   * @param ids Comma-separated coin ids (e.g., 'bitcoin,ethereum')
   * @param vsCurrencies Comma-separated currencies (e.g., 'usd,eur')
   */
  async getPrice(ids: string, vsCurrencies: string = 'usd') {
    try {
      const response = await this.apiClient.get('/simple/price', {
        params: {
          ids,
          vs_currencies: vsCurrencies,
          include_24hr_change: true,
          include_24hr_vol: true,
          include_market_cap: true,
          include_last_updated_at: true,
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching price:', error);
      throw error;
    }
  }

  /**
   * Get historical market data (price, market cap, volume)
   * @param id Coin id (e.g., 'bitcoin')
   * @param vsCurrency Target currency (default: 'usd')
   * @param days Data up to number of days ago (1/7/14/30/90/180/365/max)
   */
  async getMarketChart(id: string, vsCurrency: string = 'usd', days: number = 7) {
    try {
      const response = await this.apiClient.get(`/coins/${id}/market_chart`, {
        params: {
          vs_currency: vsCurrency,
          days,
          interval: days === 1 ? 'hourly' : 'daily',
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching market chart:', error);
      throw error;
    }
  }

  /**
   * Get coin data by id including market data
   * @param id Coin id (e.g., 'bitcoin')
   */
  async getCoinData(id: string) {
    try {
      const response = await this.apiClient.get(`/coins/${id}`, {
        params: {
          localization: false,
          tickers: false,
          market_data: true,
          community_data: false,
          developer_data: false,
          sparkline: true,
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching coin data:', error);
      throw error;
    }
  }

  /**
   * Get trending coins (top-7 trending coins on CoinGecko)
   */
  async getTrending() {
    try {
      const response = await this.apiClient.get('/search/trending');
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching trending coins:', error);
      throw error;
    }
  }

  /**
   * Get top coins by market cap
   * @param vsCurrency Target currency (default: 'usd')
   * @param perPage Results per page (max 250)
   * @param page Page number
   */
  async getTopCoins(vsCurrency: string = 'usd', perPage: number = 100, page: number = 1) {
    try {
      const response = await this.apiClient.get('/coins/markets', {
        params: {
          vs_currency: vsCurrency,
          order: 'market_cap_desc',
          per_page: Math.min(perPage, 250),
          page,
          sparkline: true,
          price_change_percentage: '1h,24h,7d',
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching top coins:', error);
      throw error;
    }
  }

  /**
   * Search for coins, categories and markets
   * @param query Search string
   */
  async search(query: string) {
    try {
      const response = await this.apiClient.get('/search', {
        params: { query },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error searching coins:', error);
      throw error;
    }
  }

  /**
   * Get global cryptocurrency data
   */
  async getGlobal() {
    try {
      const response = await this.apiClient.get('/global');
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching global data:', error);
      throw error;
    }
  }

  /**
   * Get OHLC chart data
   * @param id Coin id
   * @param vsCurrency Target currency
   * @param days Data up to number of days ago (1/7/14/30/90/180/365)
   */
  async getOHLC(id: string, vsCurrency: string = 'usd', days: number = 7) {
    try {
      const response = await this.apiClient.get(`/coins/${id}/ohlc`, {
        params: {
          vs_currency: vsCurrency,
          days,
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching OHLC data:', error);
      throw error;
    }
  }
}
