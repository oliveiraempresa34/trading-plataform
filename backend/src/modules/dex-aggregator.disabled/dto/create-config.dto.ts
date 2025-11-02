import { IsString, IsBoolean, IsNumber, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateConfigDto {
  @ApiProperty({ description: 'Provider name (e.g., 1inch, Uniswap, PancakeSwap)', example: '1inch' })
  @IsString()
  provider: string;

  @ApiProperty({ description: 'API endpoint URL' })
  @IsString()
  apiEndpoint: string;

  @ApiPropertyOptional({ description: 'API key if required' })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: 'Is provider enabled', default: true })
  @IsBoolean()
  isEnabled: boolean;

  @ApiProperty({ description: 'Priority (higher = preferred)', example: 10 })
  @IsNumber()
  priority: number;

  @ApiPropertyOptional({ description: 'Additional settings as JSON object' })
  @IsOptional()
  @IsObject()
  settings?: Record<string, any>;
}
