import { IsString, IsBoolean, IsUrl, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateNewsSourceDto {
  @ApiProperty({ description: 'Source name', example: 'CoinDesk' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'RSS feed URL' })
  @IsOptional()
  @IsUrl()
  rssFeedUrl?: string;

  @ApiPropertyOptional({ description: 'API endpoint URL' })
  @IsOptional()
  @IsUrl()
  apiEndpoint?: string;

  @ApiPropertyOptional({ description: 'API key if required' })
  @IsOptional()
  @IsString()
  apiKey?: string;

  @ApiProperty({ description: 'Is source enabled', default: true })
  @IsBoolean()
  isEnabled: boolean;

  @ApiPropertyOptional({ description: 'Fetch interval in minutes', example: 30 })
  @IsOptional()
  fetchInterval?: number;
}
