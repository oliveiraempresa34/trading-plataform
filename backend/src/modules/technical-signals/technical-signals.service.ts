import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SignalType } from '@prisma/client';

interface KlineData {
  openTime: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
  closeTime: number;
}

interface IndicatorSignal {
  name: string;
  signal: SignalType;
  value?: number;
  details?: string;
}

@Injectable()
export class TechnicalSignalsService {
  private readonly logger = new Logger(TechnicalSignalsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Calculate and store technical signals from kline data
   */
  async calculateSignals(
    symbol: string,
    timeframe: string,
    klines: KlineData[],
  ) {
    try {
      // Extract close prices and volumes
      const closePrices = klines.map((k) => parseFloat(k.close));
      const volumes = klines.map((k) => parseFloat(k.volume));
      const highPrices = klines.map((k) => parseFloat(k.high));
      const lowPrices = klines.map((k) => parseFloat(k.low));

      const indicators: Record<string, any> = {};
      let bullishCount = 0;
      let bearishCount = 0;
      let neutralCount = 0;

      // Calculate RSI
      const rsi = this.calculateRSI(closePrices, 14);
      if (rsi !== null) {
        const signal = rsi < 30 ? SignalType.BULLISH : rsi > 70 ? SignalType.BEARISH : SignalType.NEUTRAL;
        indicators.RSI = { value: rsi, signal, details: `RSI(14) = ${rsi.toFixed(2)}` };
        if (signal === SignalType.BULLISH) bullishCount++;
        else if (signal === SignalType.BEARISH) bearishCount++;
        else neutralCount++;
      }

      // Calculate MACD
      const macd = this.calculateMACD(closePrices);
      if (macd) {
        const signal =
          macd.histogram > 0 && macd.macd > macd.signal
            ? SignalType.BULLISH
            : macd.histogram < 0 && macd.macd < macd.signal
            ? SignalType.BEARISH
            : SignalType.NEUTRAL;
        indicators.MACD = {
          macd: macd.macd,
          signal: macd.signal,
          histogram: macd.histogram,
          signalType: signal,
          details: `MACD: ${macd.macd.toFixed(4)}, Signal: ${macd.signal.toFixed(4)}`,
        };
        if (signal === SignalType.BULLISH) bullishCount++;
        else if (signal === SignalType.BEARISH) bearishCount++;
        else neutralCount++;
      }

      // Calculate Moving Averages
      const ma20 = this.calculateSMA(closePrices, 20);
      const ma50 = this.calculateSMA(closePrices, 50);
      const currentPrice = closePrices[closePrices.length - 1];

      if (ma20 !== null && ma50 !== null) {
        const signal =
          ma20 > ma50 && currentPrice > ma20
            ? SignalType.BULLISH
            : ma20 < ma50 && currentPrice < ma20
            ? SignalType.BEARISH
            : SignalType.NEUTRAL;
        indicators.MA = {
          ma20,
          ma50,
          currentPrice,
          signalType: signal,
          details: `MA20: ${ma20.toFixed(2)}, MA50: ${ma50.toFixed(2)}`,
        };
        if (signal === SignalType.BULLISH) bullishCount++;
        else if (signal === SignalType.BEARISH) bearishCount++;
        else neutralCount++;
      }

      // Calculate Momentum
      const momentum = this.calculateMomentum(closePrices, 10);
      if (momentum !== null) {
        const signal = momentum > 0 ? SignalType.BULLISH : momentum < 0 ? SignalType.BEARISH : SignalType.NEUTRAL;
        indicators.MOMENTUM = {
          value: momentum,
          signalType: signal,
          details: `Momentum(10) = ${momentum.toFixed(2)}`,
        };
        if (signal === SignalType.BULLISH) bullishCount++;
        else if (signal === SignalType.BEARISH) bearishCount++;
        else neutralCount++;
      }

      // Volume analysis
      const avgVolume = this.calculateSMA(volumes, 20);
      const currentVolume = volumes[volumes.length - 1];
      let volumeSignal: SignalType = SignalType.NEUTRAL;
      if (avgVolume !== null) {
        const volumeRatio = currentVolume / avgVolume;
        volumeSignal =
          volumeRatio > 1.5 && closePrices[closePrices.length - 1] > closePrices[closePrices.length - 2]
            ? SignalType.BULLISH
            : volumeRatio > 1.5 && closePrices[closePrices.length - 1] < closePrices[closePrices.length - 2]
            ? SignalType.BEARISH
            : SignalType.NEUTRAL;
        indicators.VOLUME = {
          currentVolume,
          avgVolume,
          ratio: volumeRatio,
          signalType: volumeSignal,
        };
      }

      // Determine overall signals
      let trendSignal: SignalType = SignalType.NEUTRAL;
      let momentumSignal: SignalType = SignalType.NEUTRAL;

      if (bullishCount > bearishCount && bullishCount >= neutralCount) {
        trendSignal = SignalType.BULLISH;
        momentumSignal = SignalType.BULLISH;
      } else if (bearishCount > bullishCount && bearishCount >= neutralCount) {
        trendSignal = SignalType.BEARISH;
        momentumSignal = SignalType.BEARISH;
      }

      // Calculate volatility (using high-low range)
      const volatility = this.calculateVolatility(highPrices, lowPrices, closePrices);
      const volatilitySignal = volatility > 0.05 ? SignalType.BEARISH : SignalType.NEUTRAL;

      // Determine recommendation
      const score = bullishCount - bearishCount;
      let recommendation = 'NEUTRAL';
      if (score >= 3) recommendation = 'STRONG BUY';
      else if (score >= 1) recommendation = 'BUY';
      else if (score <= -3) recommendation = 'STRONG SELL';
      else if (score <= -1) recommendation = 'SELL';

      // Store in database
      await this.prisma.technicalSignal.upsert({
        where: {
          symbol_timeframe: {
            symbol,
            timeframe,
          },
        },
        update: {
          trend: trendSignal,
          momentum: momentumSignal,
          volume: volumeSignal,
          volatility: volatilitySignal,
          indicators,
          bullishCount,
          bearishCount,
          neutralCount,
          recommendation,
          updatedAt: new Date(),
        },
        create: {
          symbol,
          timeframe,
          trend: trendSignal,
          momentum: momentumSignal,
          volume: volumeSignal,
          volatility: volatilitySignal,
          indicators,
          bullishCount,
          bearishCount,
          neutralCount,
          recommendation,
        },
      });

      this.logger.log(`Technical signals calculated for ${symbol} ${timeframe}`);

      return {
        symbol,
        timeframe,
        trend: trendSignal,
        momentum: momentumSignal,
        volume: volumeSignal,
        volatility: volatilitySignal,
        indicators,
        bullishCount,
        bearishCount,
        neutralCount,
        recommendation,
      };
    } catch (error) {
      this.logger.error(`Error calculating signals for ${symbol}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get signals summary for a symbol and timeframe
   */
  async getSignalsSummary(symbol: string, timeframe: string) {
    try {
      const signal = await this.prisma.technicalSignal.findUnique({
        where: {
          symbol_timeframe: {
            symbol,
            timeframe,
          },
        },
      });

      return signal;
    } catch (error) {
      this.logger.error(`Error getting signals summary: ${error.message}`);
      return null;
    }
  }

  /**
   * Get all recent signals
   */
  async getAllSignals(limit: number = 50) {
    try {
      const signals = await this.prisma.technicalSignal.findMany({
        orderBy: {
          updatedAt: 'desc',
        },
        take: limit,
      });

      return signals;
    } catch (error) {
      this.logger.error(`Error getting all signals: ${error.message}`);
      return [];
    }
  }

  /**
   * Get signals by recommendation
   */
  async getSignalsByRecommendation(recommendation: string, limit: number = 20) {
    try {
      const signals = await this.prisma.technicalSignal.findMany({
        where: {
          recommendation,
        },
        orderBy: {
          updatedAt: 'desc',
        },
        take: limit,
      });

      return signals;
    } catch (error) {
      this.logger.error(`Error getting signals by recommendation: ${error.message}`);
      return [];
    }
  }

  /**
   * Calculate RSI (Relative Strength Index)
   */
  private calculateRSI(prices: number[], period: number = 14): number | null {
    if (prices.length < period + 1) return null;

    const gains: number[] = [];
    const losses: number[] = [];

    for (let i = 1; i < prices.length; i++) {
      const difference = prices[i] - prices[i - 1];
      gains.push(difference > 0 ? difference : 0);
      losses.push(difference < 0 ? Math.abs(difference) : 0);
    }

    const avgGain = gains.slice(-period).reduce((a, b) => a + b, 0) / period;
    const avgLoss = losses.slice(-period).reduce((a, b) => a + b, 0) / period;

    if (avgLoss === 0) return 100;

    const rs = avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);

    return rsi;
  }

  /**
   * Calculate MACD (Moving Average Convergence Divergence)
   */
  private calculateMACD(prices: number[]): {
    macd: number;
    signal: number;
    histogram: number;
  } | null {
    if (prices.length < 26) return null;

    const ema12 = this.calculateEMA(prices, 12);
    const ema26 = this.calculateEMA(prices, 26);

    if (ema12 === null || ema26 === null) return null;

    const macd = ema12 - ema26;
    const signal = macd * 0.9; // Simplified signal line

    return {
      macd,
      signal,
      histogram: macd - signal,
    };
  }

  /**
   * Calculate SMA (Simple Moving Average)
   */
  private calculateSMA(prices: number[], period: number): number | null {
    if (prices.length < period) return null;

    const slice = prices.slice(-period);
    const sum = slice.reduce((a, b) => a + b, 0);
    return sum / period;
  }

  /**
   * Calculate EMA (Exponential Moving Average)
   */
  private calculateEMA(prices: number[], period: number): number | null {
    if (prices.length < period) return null;

    const multiplier = 2 / (period + 1);
    let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;

    for (let i = period; i < prices.length; i++) {
      ema = (prices[i] - ema) * multiplier + ema;
    }

    return ema;
  }

  /**
   * Calculate Momentum
   */
  private calculateMomentum(prices: number[], period: number): number | null {
    if (prices.length < period + 1) return null;

    const currentPrice = prices[prices.length - 1];
    const pastPrice = prices[prices.length - period - 1];

    return currentPrice - pastPrice;
  }

  /**
   * Calculate Volatility
   */
  private calculateVolatility(highs: number[], lows: number[], closes: number[]): number {
    if (highs.length === 0) return 0;

    const recentPeriod = 14;
    const start = Math.max(0, highs.length - recentPeriod);

    const ranges = [];
    for (let i = start; i < highs.length; i++) {
      ranges.push((highs[i] - lows[i]) / closes[i]);
    }

    return ranges.reduce((a, b) => a + b, 0) / ranges.length;
  }
}
