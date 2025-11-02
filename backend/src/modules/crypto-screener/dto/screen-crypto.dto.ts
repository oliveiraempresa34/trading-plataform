import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsObject, IsString, IsNumber } from 'class-validator';

export class ScreenCryptoDto {
  @ApiPropertyOptional({
    example: {
      marketCap: { min: 100000000, max: 1000000000 },
      volume: { min: 10000000 },
      priceChange24h: { min: 0 },
    },
  })
  @IsObject()
  @IsOptional()
  criteria?: any;

  @ApiPropertyOptional({ example: 'market_cap' })
  @IsString()
  @IsOptional()
  sortBy?: string;

  @ApiPropertyOptional({ example: 'desc' })
  @IsString()
  @IsOptional()
  sortOrder?: string;

  @ApiPropertyOptional({ example: 100 })
  @IsNumber()
  @IsOptional()
  limit?: number;
}
