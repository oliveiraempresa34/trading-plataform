import { IsString, IsNumber, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCoinPickDto {
  @ApiProperty({ description: 'Coin symbol', example: 'BTC' })
  @IsString()
  symbol: string;

  @ApiProperty({ description: 'Coin name', example: 'Bitcoin' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Analysis and recommendation' })
  @IsString()
  analysis: string;

  @ApiProperty({ description: 'Entry price', example: 50000 })
  @IsNumber()
  entryPrice: number;

  @ApiPropertyOptional({ description: 'Target price', example: 60000 })
  @IsOptional()
  @IsNumber()
  targetPrice?: number;

  @ApiPropertyOptional({ description: 'Stop loss price', example: 45000 })
  @IsOptional()
  @IsNumber()
  stopLoss?: number;

  @ApiProperty({ description: 'Risk level (1-10)', example: 5 })
  @IsNumber()
  riskLevel: number;

  @ApiProperty({ description: 'Is published', default: false })
  @IsBoolean()
  isPublished: boolean;

  @ApiPropertyOptional({ description: 'Tags', type: [String] })
  @IsOptional()
  tags?: string[];
}
