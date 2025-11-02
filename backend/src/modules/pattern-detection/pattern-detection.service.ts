import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ChartPattern } from '@prisma/client';

interface KlineData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface PatternDetectionResult {
  pattern: ChartPattern;
  confidence: number;
  successRate?: number;
  patternData: any;
  targetPrice?: number;
  stopLoss?: number;
  riskReward?: number;
}

@Injectable()
export class PatternDetectionService {
  constructor(private prisma: PrismaService) {}

  // ==================== PATTERN DETECTION ====================

  async detectPatterns(
    symbol: string,
    timeframe: string,
    klines: KlineData[],
  ): Promise<PatternDetectionResult[]> {
    const patterns: PatternDetectionResult[] = [];

    // Detect various patterns
    const doubleTop = this.detectDoubleTop(klines);
    if (doubleTop) patterns.push(doubleTop);

    const doubleBottom = this.detectDoubleBottom(klines);
    if (doubleBottom) patterns.push(doubleBottom);

    const headAndShoulders = this.detectHeadAndShoulders(klines);
    if (headAndShoulders) patterns.push(headAndShoulders);

    const triangle = this.detectTriangle(klines);
    if (triangle) patterns.push(triangle);

    const wedge = this.detectWedge(klines);
    if (wedge) patterns.push(wedge);

    const channel = this.detectChannel(klines);
    if (channel) patterns.push(channel);

    const supportResistance = this.detectSupportResistance(klines);
    patterns.push(...supportResistance);

    return patterns;
  }

  async getPatternsBySymbol(symbol: string, timeframe?: string, limit = 50) {
    return this.prisma.chartPatternDetection.findMany({
      where: {
        symbol,
        ...(timeframe && { timeframe }),
        isActive: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async getAllActivePatterns(limit = 100) {
    return this.prisma.chartPatternDetection.findMany({
      where: {
        isActive: true,
        confidence: {
          gte: 60, // Only patterns with >= 60% confidence
        },
      },
      orderBy: [
        { confidence: 'desc' },
        { createdAt: 'desc' },
      ],
      take: limit,
    });
  }

  async savePatternDetection(
    symbol: string,
    timeframe: string,
    pattern: PatternDetectionResult,
    priceAtDetection: number,
  ) {
    return this.prisma.chartPatternDetection.create({
      data: {
        symbol,
        timeframe,
        pattern: pattern.pattern,
        confidence: pattern.confidence,
        successRate: pattern.successRate,
        startTime: new Date(),
        priceAtDetection,
        patternData: pattern.patternData,
        targetPrice: pattern.targetPrice,
        stopLoss: pattern.stopLoss,
        riskReward: pattern.riskReward,
      },
    });
  }

  // ==================== PATTERN DETECTION ALGORITHMS ====================

  private detectDoubleTop(klines: KlineData[]): PatternDetectionResult | null {
    if (klines.length < 20) return null;

    const highs = klines.map(k => k.high);
    const recent = highs.slice(-20);

    // Find two significant peaks
    const peaks = this.findPeaks(recent);
    if (peaks.length < 2) return null;

    const lastTwo = peaks.slice(-2);
    const [peak1, peak2] = lastTwo;

    // Check if peaks are at similar levels (within 2%)
    const priceDiff = Math.abs(peak1.value - peak2.value);
    const avgPrice = (peak1.value + peak2.value) / 2;

    if (priceDiff / avgPrice > 0.02) return null;

    // Check if there's a valley between peaks
    const valley = Math.min(...recent.slice(peak1.index, peak2.index));
    if (valley >= avgPrice * 0.95) return null;

    const confidence = this.calculateConfidence([
      { condition: priceDiff / avgPrice < 0.01, weight: 40 },
      { condition: valley < avgPrice * 0.90, weight: 30 },
      { condition: peak2.index > recent.length - 5, weight: 30 },
    ]);

    return {
      pattern: ChartPattern.DOUBLE_TOP,
      confidence,
      successRate: 65,
      patternData: {
        peak1: { index: peak1.index, price: peak1.value },
        peak2: { index: peak2.index, price: peak2.value },
        valley: valley,
      },
      targetPrice: valley - (avgPrice - valley),
      stopLoss: avgPrice * 1.02,
      riskReward: 2.0,
    };
  }

  private detectDoubleBottom(klines: KlineData[]): PatternDetectionResult | null {
    if (klines.length < 20) return null;

    const lows = klines.map(k => k.low);
    const recent = lows.slice(-20);

    const troughs = this.findTroughs(recent);
    if (troughs.length < 2) return null;

    const lastTwo = troughs.slice(-2);
    const [trough1, trough2] = lastTwo;

    const priceDiff = Math.abs(trough1.value - trough2.value);
    const avgPrice = (trough1.value + trough2.value) / 2;

    if (priceDiff / avgPrice > 0.02) return null;

    const peak = Math.max(...recent.slice(trough1.index, trough2.index));
    if (peak <= avgPrice * 1.05) return null;

    const confidence = this.calculateConfidence([
      { condition: priceDiff / avgPrice < 0.01, weight: 40 },
      { condition: peak > avgPrice * 1.10, weight: 30 },
      { condition: trough2.index > recent.length - 5, weight: 30 },
    ]);

    return {
      pattern: ChartPattern.DOUBLE_BOTTOM,
      confidence,
      successRate: 68,
      patternData: {
        trough1: { index: trough1.index, price: trough1.value },
        trough2: { index: trough2.index, price: trough2.value },
        peak: peak,
      },
      targetPrice: peak + (peak - avgPrice),
      stopLoss: avgPrice * 0.98,
      riskReward: 2.0,
    };
  }

  private detectHeadAndShoulders(klines: KlineData[]): PatternDetectionResult | null {
    if (klines.length < 30) return null;

    const highs = klines.map(k => k.high);
    const recent = highs.slice(-30);

    const peaks = this.findPeaks(recent);
    if (peaks.length < 3) return null;

    const lastThree = peaks.slice(-3);
    const [leftShoulder, head, rightShoulder] = lastThree;

    // Head should be higher than shoulders
    if (head.value <= leftShoulder.value || head.value <= rightShoulder.value) {
      return null;
    }

    // Shoulders should be at similar levels (within 3%)
    const shoulderDiff = Math.abs(leftShoulder.value - rightShoulder.value);
    const avgShoulder = (leftShoulder.value + rightShoulder.value) / 2;

    if (shoulderDiff / avgShoulder > 0.03) return null;

    const neckline = Math.min(
      ...recent.slice(leftShoulder.index, rightShoulder.index),
    );

    const confidence = this.calculateConfidence([
      { condition: shoulderDiff / avgShoulder < 0.02, weight: 30 },
      { condition: head.value > avgShoulder * 1.10, weight: 40 },
      { condition: rightShoulder.index > recent.length - 5, weight: 30 },
    ]);

    return {
      pattern: ChartPattern.HEAD_AND_SHOULDERS,
      confidence,
      successRate: 72,
      patternData: {
        leftShoulder: { index: leftShoulder.index, price: leftShoulder.value },
        head: { index: head.index, price: head.value },
        rightShoulder: { index: rightShoulder.index, price: rightShoulder.value },
        neckline,
      },
      targetPrice: neckline - (head.value - neckline),
      stopLoss: head.value,
      riskReward: 1.5,
    };
  }

  private detectTriangle(klines: KlineData[]): PatternDetectionResult | null {
    if (klines.length < 20) return null;

    const highs = klines.map(k => k.high);
    const lows = klines.map(k => k.low);
    const recent = klines.slice(-20);

    // Calculate trend lines
    const upperTrend = this.calculateTrendLine(recent.map(k => k.high));
    const lowerTrend = this.calculateTrendLine(recent.map(k => k.low));

    // Symmetric triangle: both lines converging
    const isConverging = Math.abs(upperTrend.slope) > 0.001 &&
                         Math.abs(lowerTrend.slope) > 0.001 &&
                         upperTrend.slope < 0 &&
                         lowerTrend.slope > 0;

    if (isConverging) {
      return {
        pattern: ChartPattern.SYMMETRIC_TRIANGLE,
        confidence: 70,
        successRate: 60,
        patternData: {
          upperTrend,
          lowerTrend,
        },
      };
    }

    return null;
  }

  private detectWedge(klines: KlineData[]): PatternDetectionResult | null {
    if (klines.length < 20) return null;

    const recent = klines.slice(-20);
    const upperTrend = this.calculateTrendLine(recent.map(k => k.high));
    const lowerTrend = this.calculateTrendLine(recent.map(k => k.low));

    // Rising wedge: both lines rising, converging
    if (upperTrend.slope > 0 && lowerTrend.slope > 0 &&
        upperTrend.slope < lowerTrend.slope) {
      return {
        pattern: ChartPattern.RISING_WEDGE,
        confidence: 68,
        successRate: 62,
        patternData: { upperTrend, lowerTrend },
      };
    }

    // Falling wedge: both lines falling, converging
    if (upperTrend.slope < 0 && lowerTrend.slope < 0 &&
        upperTrend.slope > lowerTrend.slope) {
      return {
        pattern: ChartPattern.FALLING_WEDGE,
        confidence: 68,
        successRate: 64,
        patternData: { upperTrend, lowerTrend },
      };
    }

    return null;
  }

  private detectChannel(klines: KlineData[]): PatternDetectionResult | null {
    if (klines.length < 20) return null;

    const recent = klines.slice(-20);
    const upperTrend = this.calculateTrendLine(recent.map(k => k.high));
    const lowerTrend = this.calculateTrendLine(recent.map(k => k.low));

    // Parallel lines (similar slopes)
    const slopeDiff = Math.abs(upperTrend.slope - lowerTrend.slope);
    if (slopeDiff > 0.002) return null;

    let pattern: ChartPattern;
    if (upperTrend.slope > 0.001) {
      pattern = ChartPattern.ASCENDING_CHANNEL;
    } else if (upperTrend.slope < -0.001) {
      pattern = ChartPattern.DESCENDING_CHANNEL;
    } else {
      pattern = ChartPattern.HORIZONTAL_CHANNEL;
    }

    return {
      pattern,
      confidence: 65,
      successRate: 58,
      patternData: { upperTrend, lowerTrend },
    };
  }

  private detectSupportResistance(klines: KlineData[]): PatternDetectionResult[] {
    if (klines.length < 20) return [];

    const results: PatternDetectionResult[] = [];
    const prices = klines.map(k => k.close);

    // Find price levels that were tested multiple times
    const levels = this.findSignificantLevels(prices);

    const currentPrice = prices[prices.length - 1];

    for (const level of levels) {
      if (level.price > currentPrice * 1.01) {
        // Resistance
        results.push({
          pattern: ChartPattern.RESISTANCE_LEVEL,
          confidence: Math.min(level.touches * 15, 90),
          successRate: 55,
          patternData: {
            price: level.price,
            touches: level.touches,
          },
        });
      } else if (level.price < currentPrice * 0.99) {
        // Support
        results.push({
          pattern: ChartPattern.SUPPORT_LEVEL,
          confidence: Math.min(level.touches * 15, 90),
          successRate: 55,
          patternData: {
            price: level.price,
            touches: level.touches,
          },
        });
      }
    }

    return results.slice(0, 3); // Return top 3
  }

  // ==================== HELPER FUNCTIONS ====================

  private findPeaks(data: number[]): Array<{ index: number; value: number }> {
    const peaks: Array<{ index: number; value: number }> = [];

    for (let i = 1; i < data.length - 1; i++) {
      if (data[i] > data[i - 1] && data[i] > data[i + 1]) {
        // Additional check: peak should be significant (> 1% from neighbors)
        if (data[i] > Math.max(data[i - 1], data[i + 1]) * 1.01) {
          peaks.push({ index: i, value: data[i] });
        }
      }
    }

    return peaks;
  }

  private findTroughs(data: number[]): Array<{ index: number; value: number }> {
    const troughs: Array<{ index: number; value: number }> = [];

    for (let i = 1; i < data.length - 1; i++) {
      if (data[i] < data[i - 1] && data[i] < data[i + 1]) {
        if (data[i] < Math.min(data[i - 1], data[i + 1]) * 0.99) {
          troughs.push({ index: i, value: data[i] });
        }
      }
    }

    return troughs;
  }

  private calculateTrendLine(data: number[]): { slope: number; intercept: number } {
    const n = data.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += data[i];
      sumXY += i * data[i];
      sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return { slope, intercept };
  }

  private findSignificantLevels(prices: number[]): Array<{ price: number; touches: number }> {
    const tolerance = 0.005; // 0.5% tolerance
    const levels: Map<number, number> = new Map();

    for (const price of prices) {
      let found = false;

      for (const [level, count] of levels.entries()) {
        if (Math.abs(price - level) / level < tolerance) {
          levels.set(level, count + 1);
          found = true;
          break;
        }
      }

      if (!found) {
        levels.set(price, 1);
      }
    }

    return Array.from(levels.entries())
      .map(([price, touches]) => ({ price, touches }))
      .filter(l => l.touches >= 3)
      .sort((a, b) => b.touches - a.touches);
  }

  private calculateConfidence(conditions: Array<{ condition: boolean; weight: number }>): number {
    let score = 0;
    for (const { condition, weight } of conditions) {
      if (condition) score += weight;
    }
    return Math.min(score, 100);
  }
}
