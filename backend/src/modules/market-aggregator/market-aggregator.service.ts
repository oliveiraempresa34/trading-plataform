import { Injectable, Logger, HttpException, HttpStatus, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { BinanceService } from '../binance/binance.service';
import { CoinGeckoService } from '../coingecko/coingecko.service';
import { CryptoCompareService } from '../cryptocompare/cryptocompare.service';

export enum Exchange {
  BINANCE = 'binance',
  COINGECKO = 'coingecko',
  CRYPTOCOMPARE = 'cryptocompare',
  ALL = 'all',
}

@Injectable()
export class MarketAggregatorService {
  private readonly logger = new Logger(MarketAggregatorService.name);

  constructor(
    private readonly binanceService: BinanceService,
    private readonly coinGeckoService: CoinGeckoService,
    private readonly cryptoCompareService: CryptoCompareService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  /**
   * Get price from multiple exchanges
   * Symbol mapping for each exchange
   */
  private async getPriceFromBinance(symbol: string): Promise<any> {
    try {
      // Format symbol for Binance (e.g., BTC -> BTCUSDT, BTC/USDT -> BTCUSDT)
      let formattedSymbol = symbol.toUpperCase().replace('/', '');

      // If symbol doesn't end with a quote currency, add USDT
      if (!formattedSymbol.endsWith('USDT') &&
          !formattedSymbol.endsWith('BUSD') &&
          !formattedSymbol.endsWith('BTC') &&
          !formattedSymbol.endsWith('ETH')) {
        formattedSymbol = `${formattedSymbol}USDT`;
      }

      this.logger.log(`Calling Binance with symbol: ${symbol} -> formatted: ${formattedSymbol}`);
      const price = await this.binanceService.getCurrentPrice(formattedSymbol);
      return {
        exchange: 'binance',
        symbol,
        price: parseFloat(price.price),
        timestamp: Date.now(),
      };
    } catch (error) {
      this.logger.warn(`Binance price fetch failed for ${symbol}: ${error.message}`);
      return null;
    }
  }

  private async getPriceFromCoinGecko(symbol: string): Promise<any> {
    try {
      // Map common symbols to CoinGecko IDs
      const symbolMap: Record<string, string> = {
        'BTC': 'bitcoin',
        'ETH': 'ethereum',
        'BNB': 'binancecoin',
        'SOL': 'solana',
        'ADA': 'cardano',
        'DOT': 'polkadot',
        'MATIC': 'matic-network',
        'AVAX': 'avalanche-2',
        'LINK': 'chainlink',
      };

      const coinId = symbolMap[symbol.toUpperCase()] || symbol.toLowerCase();
      const data = await this.coinGeckoService.getPrice(coinId, 'usd');

      return {
        exchange: 'coingecko',
        symbol,
        price: data[coinId]?.usd,
        change24h: data[coinId]?.usd_24h_change,
        volume24h: data[coinId]?.usd_24h_vol,
        marketCap: data[coinId]?.usd_market_cap,
        timestamp: data[coinId]?.last_updated_at * 1000,
      };
    } catch (error) {
      this.logger.warn(`CoinGecko price fetch failed for ${symbol}: ${error.message}`);
      return null;
    }
  }

  private async getPriceFromCryptoCompare(symbol: string): Promise<any> {
    try {
      const fsym = symbol.toUpperCase();
      const data = await this.cryptoCompareService.getPriceFull(fsym, 'USD');

      if (data.RAW && data.RAW[fsym] && data.RAW[fsym].USD) {
        const usdData = data.RAW[fsym].USD;
        return {
          exchange: 'cryptocompare',
          symbol,
          price: usdData.PRICE,
          change24h: usdData.CHANGEPCT24HOUR,
          volume24h: usdData.VOLUME24HOURTO,
          marketCap: usdData.MKTCAP,
          high24h: usdData.HIGH24HOUR,
          low24h: usdData.LOW24HOUR,
          timestamp: usdData.LASTUPDATE * 1000,
        };
      }
      return null;
    } catch (error) {
      this.logger.warn(`CryptoCompare price fetch failed for ${symbol}: ${error.message}`);
      return null;
    }
  }

  /**
   * Get aggregated price from multiple exchanges
   */
  async getAggregatedPrice(symbol: string, exchange?: Exchange) {
    const promises: Promise<any>[] = [];

    if (!exchange || exchange === Exchange.ALL || exchange === Exchange.BINANCE) {
      promises.push(this.getPriceFromBinance(symbol));
    }
    if (!exchange || exchange === Exchange.ALL || exchange === Exchange.COINGECKO) {
      promises.push(this.getPriceFromCoinGecko(symbol));
    }
    if (!exchange || exchange === Exchange.ALL || exchange === Exchange.CRYPTOCOMPARE) {
      promises.push(this.getPriceFromCryptoCompare(symbol));
    }

    const results = await Promise.all(promises);
    const validResults = results.filter(r => r !== null);

    if (validResults.length === 0) {
      throw new HttpException(
        `No price data available for ${symbol}`,
        HttpStatus.NOT_FOUND,
      );
    }

    // If requesting specific exchange, return that data
    if (exchange && exchange !== Exchange.ALL) {
      return validResults[0];
    }

    // If requesting all, calculate average and return all sources
    const prices = validResults.map(r => r.price).filter(p => p !== undefined);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

    return {
      symbol,
      averagePrice: avgPrice,
      sources: validResults,
      count: validResults.length,
      timestamp: Date.now(),
    };
  }

  /**
   * Get trending coins from all sources
   */
  async getTrending() {
    try {
      const [coinGeckoTrending, cryptoCompareTop] = await Promise.allSettled([
        this.coinGeckoService.getTrending(),
        this.cryptoCompareService.getTopByVolume('USD', 10),
      ]);

      return {
        coinGecko: coinGeckoTrending.status === 'fulfilled' ? coinGeckoTrending.value : null,
        cryptoCompare: cryptoCompareTop.status === 'fulfilled' ? cryptoCompareTop.value : null,
      };
    } catch (error) {
      this.logger.error('Error fetching trending coins:', error);
      throw error;
    }
  }

  /**
   * Get top coins by market cap from all sources
   */
  async getTopCoins(limit: number = 100) {
    try {
      const [coinGeckoTop, cryptoCompareTop] = await Promise.allSettled([
        this.coinGeckoService.getTopCoins('usd', limit),
        this.cryptoCompareService.getTopByMarketCap('USD', limit),
      ]);

      return {
        coinGecko: coinGeckoTop.status === 'fulfilled' ? coinGeckoTop.value : null,
        cryptoCompare: cryptoCompareTop.status === 'fulfilled' ? cryptoCompareTop.value : null,
      };
    } catch (error) {
      this.logger.error('Error fetching top coins:', error);
      throw error;
    }
  }

  /**
   * Search across multiple exchanges
   */
  async search(query: string) {
    try {
      const [binanceSearch, coinGeckoSearch] = await Promise.allSettled([
        this.binanceService.searchSymbols(query),
        this.coinGeckoService.search(query),
      ]);

      return {
        binance: binanceSearch.status === 'fulfilled' ? binanceSearch.value : null,
        coinGecko: coinGeckoSearch.status === 'fulfilled' ? coinGeckoSearch.value : null,
      };
    } catch (error) {
      this.logger.error('Error searching across exchanges:', error);
      throw error;
    }
  }

  /**
   * Get global market data
   */
  async getGlobalData() {
    try {
      const coinGeckoGlobal = await this.coinGeckoService.getGlobal();
      return coinGeckoGlobal;
    } catch (error) {
      this.logger.error('Error fetching global market data:', error);
      throw error;
    }
  }

  /**
   * Get news from CryptoCompare
   */
  async getNews(lang: string = 'EN') {
    try {
      const cacheKey = `market:news:${lang}`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug(`Cache hit for ${cacheKey}`);
        return cached;
      }

      const news = await this.cryptoCompareService.getNews(lang);
      await this.cacheManager.set(cacheKey, news, 900000); // 15 minutes
      return news;
    } catch (error) {
      this.logger.error('Error fetching news:', error);
      throw error;
    }
  }

  /**
   * Get market overview with top cryptocurrencies
   */
  async getMarketOverview() {
    try {
      const cacheKey = 'market:overview';
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) {
        this.logger.debug(`Cache hit for ${cacheKey}`);
        return cached;
      }

      const symbols = ['BTC', 'ETH', 'BNB', 'SOL', 'ADA', 'DOT', 'MATIC', 'AVAX'];

      // Get ticker data from Binance for multiple symbols
      const tickerData = await Promise.allSettled(
        symbols.map(async (symbol) => {
          try {
            const ticker = await this.binanceService.get24hrTicker(`${symbol}USDT`);
            return {
              symbol,
              price: parseFloat(ticker.lastPrice || ticker.price),
              change24h: parseFloat(ticker.priceChangePercent),
              volume24h: parseFloat(ticker.volume),
              high24h: parseFloat(ticker.highPrice),
              low24h: parseFloat(ticker.lowPrice),
            };
          } catch (error) {
            this.logger.warn(`Failed to fetch ticker for ${symbol}: ${error.message}`);
            return null;
          }
        })
      );

      // Get global market data
      let globalData = null;
      try {
        globalData = await this.coinGeckoService.getGlobal();
      } catch (error) {
        this.logger.warn(`Failed to fetch global data: ${error.message}`);
      }

      const overview = {
        topCoins: tickerData
          .filter(result => result.status === 'fulfilled' && result.value)
          .map(result => (result as PromiseFulfilledResult<any>).value),
        global: globalData || {
          total_market_cap: { usd: 0 },
          total_volume: { usd: 0 },
          market_cap_percentage: { btc: 0 },
        },
        timestamp: Date.now(),
      };

      // Cache for 1 minute
      await this.cacheManager.set(cacheKey, overview, 60000);
      this.logger.debug(`Cached ${cacheKey} for 60 seconds`);

      return overview;
    } catch (error) {
      this.logger.error('Error fetching market overview:', error);
      throw error;
    }
  }
}
