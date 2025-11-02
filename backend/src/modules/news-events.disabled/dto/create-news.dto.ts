import { IsString, IsBoolean, IsOptional, IsUrl, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum NewsCategory {
  MARKET = 'MARKET',
  REGULATION = 'REGULATION',
  TECHNOLOGY = 'TECHNOLOGY',
  DEFI = 'DEFI',
  NFT = 'NFT',
  ADOPTION = 'ADOPTION',
  SECURITY = 'SECURITY',
  OTHER = 'OTHER',
}

export class CreateNewsDto {
  @ApiProperty({ description: 'News title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'News content or summary' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ description: 'Source URL' })
  @IsOptional()
  @IsUrl()
  sourceUrl?: string;

  @ApiProperty({ description: 'Source name', example: 'CoinDesk' })
  @IsString()
  source: string;

  @ApiProperty({ description: 'Category', enum: NewsCategory })
  @IsEnum(NewsCategory)
  category: NewsCategory;

  @ApiPropertyOptional({ description: 'Image URL' })
  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @ApiProperty({ description: 'Is editor pick', default: false })
  @IsBoolean()
  isEditorPick: boolean;

  @ApiPropertyOptional({ description: 'Tags', type: [String] })
  @IsOptional()
  tags?: string[];
}
