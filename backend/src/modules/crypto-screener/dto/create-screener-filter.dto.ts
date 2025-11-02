import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsObject, IsArray } from 'class-validator';

export class CreateScreenerFilterDto {
  @ApiProperty({ example: 'My Custom Filter' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'High volume altcoins with positive momentum' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: {
      marketCap: { min: 100000000, max: 1000000000 },
      volume: { min: 10000000 },
      priceChange24h: { min: 0 },
      indicators: {
        RSI: { condition: 'below', value: 70 },
        MACD: { condition: 'bullish' },
      },
    },
  })
  @IsObject()
  criteria: any;

  @ApiPropertyOptional({ example: ['symbol', 'price', 'marketCap', 'volume'] })
  @IsArray()
  @IsOptional()
  columns?: string[];

  @ApiPropertyOptional({ example: 'marketCap' })
  @IsString()
  @IsOptional()
  sortBy?: string;

  @ApiPropertyOptional({ example: 'desc' })
  @IsString()
  @IsOptional()
  sortOrder?: string;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isPublic?: boolean;
}
