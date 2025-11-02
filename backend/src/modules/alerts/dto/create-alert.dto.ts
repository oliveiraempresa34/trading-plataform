import { IsString, IsEnum, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum AlertType {
  PRICE = 'PRICE',
  VOLUME = 'VOLUME',
  PATTERN = 'PATTERN',
  INDICATOR = 'INDICATOR',
}

export enum PriceCondition {
  ABOVE = 'ABOVE',
  BELOW = 'BELOW',
  CROSSES_ABOVE = 'CROSSES_ABOVE',
  CROSSES_BELOW = 'CROSSES_BELOW',
}

export class IndicatorAlertDto {
  @ApiProperty({ description: 'Indicator name (e.g., RSI, MACD)' })
  @IsString()
  indicator: string;

  @ApiProperty({ description: 'Condition to check' })
  @IsString()
  condition: string;

  @ApiProperty({ description: 'Target value' })
  @IsNumber()
  value: number;
}

export class CreateAlertDto {
  @ApiProperty({ description: 'Trading pair symbol', example: 'BTCUSDT' })
  @IsString()
  symbol: string;

  @ApiProperty({ description: 'Type of alert', enum: AlertType })
  @IsEnum(AlertType)
  alertType: AlertType;

  @ApiPropertyOptional({ description: 'Target price for price alerts' })
  @IsOptional()
  @IsNumber()
  targetPrice?: number;

  @ApiPropertyOptional({ description: 'Price condition', enum: PriceCondition })
  @IsOptional()
  @IsEnum(PriceCondition)
  priceCondition?: PriceCondition;

  @ApiPropertyOptional({ description: 'Target volume for volume alerts' })
  @IsOptional()
  @IsNumber()
  targetVolume?: number;

  @ApiPropertyOptional({ description: 'Pattern names to watch for', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  patterns?: string[];

  @ApiPropertyOptional({ description: 'Indicator alerts configuration', type: [IndicatorAlertDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IndicatorAlertDto)
  indicatorAlerts?: IndicatorAlertDto[];

  @ApiPropertyOptional({ description: 'Custom message for the alert' })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({ description: 'Enable web notifications', default: true })
  @IsBoolean()
  notifyWeb: boolean;

  @ApiProperty({ description: 'Enable email notifications', default: false })
  @IsBoolean()
  notifyEmail: boolean;
}
