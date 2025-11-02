import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMarketReportDto {
  @ApiProperty({ description: 'Report title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Report content (markdown supported)' })
  @IsString()
  content: string;

  @ApiPropertyOptional({ description: 'Report summary' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiProperty({ description: 'Author name' })
  @IsString()
  author: string;

  @ApiPropertyOptional({ description: 'Category' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ description: 'Is published', default: false })
  @IsBoolean()
  isPublished: boolean;

  @ApiPropertyOptional({ description: 'Tags', type: [String] })
  @IsOptional()
  tags?: string[];
}
