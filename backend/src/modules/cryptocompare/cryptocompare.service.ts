import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class CryptoCompareService {
  private readonly logger = new Logger(CryptoCompareService.name);
  private readonly apiClient: AxiosInstance;
  private readonly baseUrl = 'https://min-api.cryptocompare.com/data';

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
      this.logger.log(`CryptoCompare API Request: ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });

    // Response interceptor for error handling
    this.apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        this.logger.error(`CryptoCompare API Error: ${error.message}`);
        throw new HttpException(
          error.response?.data?.Message || 'CryptoCompare API error',
          error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      },
    );
  }

  /**
   * Get price for multiple symbols
   * @param fsyms From symbols (comma-separated, e.g., 'BTC,ETH')
   * @param tsyms To symbols (comma-separated, e.g., 'USD,EUR')
   */
  async getPriceMulti(fsyms: string, tsyms: string = 'USD') {
    try {
      const response = await this.apiClient.get('/pricemulti', {
        params: { fsyms, tsyms },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching multi price:', error);
      throw error;
    }
  }

  /**
   * Get full price data (with change and volume)
   * @param fsyms From symbols (comma-separated)
   * @param tsyms To symbols (comma-separated)
   */
  async getPriceFull(fsyms: string, tsyms: string = 'USD') {
    try {
      const response = await this.apiClient.get('/pricemultifull', {
        params: { fsyms, tsyms },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching full price:', error);
      throw error;
    }
  }

  /**
   * Get historical daily OHLCV data
   * @param fsym From symbol (e.g., 'BTC')
   * @param tsym To symbol (e.g., 'USD')
   * @param limit Number of data points (default: 30, max: 2000)
   */
  async getHistoricalDaily(fsym: string, tsym: string = 'USD', limit: number = 30) {
    try {
      const response = await this.apiClient.get('/v2/histoday', {
        params: {
          fsym,
          tsym,
          limit: Math.min(limit, 2000),
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching historical daily data:', error);
      throw error;
    }
  }

  /**
   * Get historical hourly OHLCV data
   * @param fsym From symbol
   * @param tsym To symbol
   * @param limit Number of data points (default: 24, max: 2000)
   */
  async getHistoricalHourly(fsym: string, tsym: string = 'USD', limit: number = 24) {
    try {
      const response = await this.apiClient.get('/v2/histohour', {
        params: {
          fsym,
          tsym,
          limit: Math.min(limit, 2000),
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching historical hourly data:', error);
      throw error;
    }
  }

  /**
   * Get historical minute OHLCV data
   * @param fsym From symbol
   * @param tsym To symbol
   * @param limit Number of data points (default: 60, max: 2000)
   */
  async getHistoricalMinute(fsym: string, tsym: string = 'USD', limit: number = 60) {
    try {
      const response = await this.apiClient.get('/v2/histominute', {
        params: {
          fsym,
          tsym,
          limit: Math.min(limit, 2000),
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching historical minute data:', error);
      throw error;
    }
  }

  /**
   * Get top coins by total volume
   * @param tsym To symbol (default: 'USD')
   * @param limit Number of results (default: 10, max: 100)
   */
  async getTopByVolume(tsym: string = 'USD', limit: number = 10) {
    try {
      const response = await this.apiClient.get('/top/totalvolfull', {
        params: {
          tsym,
          limit: Math.min(limit, 100),
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching top coins by volume:', error);
      throw error;
    }
  }

  /**
   * Get top coins by market cap
   * @param tsym To symbol
   * @param limit Number of results
   */
  async getTopByMarketCap(tsym: string = 'USD', limit: number = 10) {
    try {
      const response = await this.apiClient.get('/top/mktcapfull', {
        params: {
          tsym,
          limit: Math.min(limit, 100),
        },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching top coins by market cap:', error);
      throw error;
    }
  }

  /**
   * Get all exchanges and trading pairs
   */
  async getAllExchanges() {
    try {
      const response = await this.apiClient.get('/all/exchanges');
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching all exchanges:', error);
      throw error;
    }
  }

  /**
   * Get latest news articles
   * @param lang Language (EN, PT, etc.)
   */
  async getNews(lang: string = 'EN') {
    try {
      const newsUrl = 'https://min-api.cryptocompare.com/data/v2/news/';
      const response = await axios.get(newsUrl, {
        params: { lang },
        timeout: 10000,
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching news:', error);
      throw error;
    }
  }

  /**
   * Get social stats for a coin
   * @param coinId Coin id
   */
  async getSocialStats(coinId: number) {
    try {
      const response = await this.apiClient.get('/social/coin/latest', {
        params: { coinId },
      });
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching social stats:', error);
      throw error;
    }
  }

  /**
   * Get list of all coins
   */
  async getAllCoins() {
    try {
      const response = await this.apiClient.get('/all/coinlist');
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching all coins:', error);
      throw error;
    }
  }

  /**
   * Get rate limit stats
   */
  async getRateLimitStats() {
    try {
      const response = await this.apiClient.get('/stats/rate/limit');
      return response.data;
    } catch (error) {
      this.logger.error('Error fetching rate limit stats:', error);
      throw error;
    }
  }
}
