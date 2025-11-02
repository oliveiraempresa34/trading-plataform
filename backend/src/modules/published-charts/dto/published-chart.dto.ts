import { IsString, IsOptional, IsBoolean, IsNumber, IsArray, IsEnum, IsObject, IsDateString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum ChartPattern {
  RISING_WEDGE = 'RISING_WEDGE',
  FALLING_WEDGE = 'FALLING_WEDGE',
  UPTREND = 'UPTREND',
  DOWNTREND = 'DOWNTREND',
  SIDEWAYS = 'SIDEWAYS',
  SYMMETRIC_TRIANGLE = 'SYMMETRIC_TRIANGLE',
  ASCENDING_TRIANGLE = 'ASCENDING_TRIANGLE',
  DESCENDING_TRIANGLE = 'DESCENDING_TRIANGLE',
  HEAD_AND_SHOULDERS = 'HEAD_AND_SHOULDERS',
  INVERSE_HEAD_SHOULDERS = 'INVERSE_HEAD_SHOULDERS',
  DOUBLE_TOP = 'DOUBLE_TOP',
  DOUBLE_BOTTOM = 'DOUBLE_BOTTOM',
  TRIPLE_TOP = 'TRIPLE_TOP',
  TRIPLE_BOTTOM = 'TRIPLE_BOTTOM',
  FLAG = 'FLAG',
  PENNANT = 'PENNANT',
  RECTANGLE = 'RECTANGLE',
  ASCENDING_CHANNEL = 'ASCENDING_CHANNEL',
  DESCENDING_CHANNEL = 'DESCENDING_CHANNEL',
  HORIZONTAL_CHANNEL = 'HORIZONTAL_CHANNEL',
  GARTLEY = 'GARTLEY',
  BUTTERFLY = 'BUTTERFLY',
  BAT = 'BAT',
  CRAB = 'CRAB',
  DOJI = 'DOJI',
  HAMMER = 'HAMMER',
  SHOOTING_STAR = 'SHOOTING_STAR',
  ENGULFING = 'ENGULFING',
  SUPPORT_LEVEL = 'SUPPORT_LEVEL',
  RESISTANCE_LEVEL = 'RESISTANCE_LEVEL',
  BREAKOUT = 'BREAKOUT',
  BREAKDOWN = 'BREAKDOWN',
  CUP_AND_HANDLE = 'CUP_AND_HANDLE',
  ROUNDING_BOTTOM = 'ROUNDING_BOTTOM',
  FIBONACCI_RETRACEMENT = 'FIBONACCI_RETRACEMENT',
  ELLIOTT_WAVE = 'ELLIOTT_WAVE',
  CUSTOM = 'CUSTOM'
}

export enum SignalType {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  NEUTRAL = 'NEUTRAL'
}

export class CreatePublishedChartDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  symbol: string;

  @IsString()
  timeframe: string;

  @IsOptional()
  overlays?: any; // Chart drawings/overlays data (array or object)

  @IsOptional()
  indicators?: any; // Active indicators configuration (array or object)

  @IsOptional()
  settings?: any; // Chart settings

  @IsOptional()
  klineData?: any; // Optional kline data snapshot

  @IsOptional()
  @IsString()
  analysis?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keyPoints?: string[];

  @IsOptional()
  @IsNumber()
  targetPrice?: number;

  @IsOptional()
  @IsNumber()
  stopLoss?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  riskReward?: number;

  @IsOptional()
  @IsEnum(ChartPattern)
  pattern?: ChartPattern;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  patternTags?: string[];

  @IsOptional()
  @IsEnum(SignalType)
  signalType?: SignalType;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @IsOptional()
  @IsNumber()
  priority?: number;

  @IsOptional()
  @IsBoolean()
  showOnDashboard?: boolean;

  @IsOptional()
  @IsBoolean()
  showOnLogin?: boolean;

  @IsOptional()
  @IsBoolean()
  showInFeed?: boolean;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class UpdatePublishedChartDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  symbol?: string;

  @IsOptional()
  @IsString()
  timeframe?: string;

  @IsOptional()
  @IsObject()
  overlays?: any;

  @IsOptional()
  @IsObject()
  indicators?: any;

  @IsOptional()
  @IsObject()
  settings?: any;

  @IsOptional()
  @IsObject()
  klineData?: any;

  @IsOptional()
  @IsString()
  analysis?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keyPoints?: string[];

  @IsOptional()
  @IsNumber()
  targetPrice?: number;

  @IsOptional()
  @IsNumber()
  stopLoss?: number;

  @IsOptional()
  @IsNumber()
  riskReward?: number;

  @IsOptional()
  @IsEnum(ChartPattern)
  pattern?: ChartPattern;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  patternTags?: string[];

  @IsOptional()
  @IsEnum(SignalType)
  signalType?: SignalType;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @IsOptional()
  @IsNumber()
  priority?: number;

  @IsOptional()
  @IsBoolean()
  showOnDashboard?: boolean;

  @IsOptional()
  @IsBoolean()
  showOnLogin?: boolean;

  @IsOptional()
  @IsBoolean()
  showInFeed?: boolean;

  @IsOptional()
  @IsString()
  thumbnail?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class QueryPublishedChartsDto {
  @IsOptional()
  @IsString()
  symbol?: string;

  @IsOptional()
  @IsEnum(ChartPattern)
  pattern?: ChartPattern;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  patternTags?: string[];

  @IsOptional()
  @IsEnum(SignalType)
  signalType?: SignalType;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  sortBy?: string = 'publishedAt';

  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
