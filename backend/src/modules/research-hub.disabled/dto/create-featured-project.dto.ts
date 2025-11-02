import { IsString, IsNumber, IsBoolean, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateFeaturedProjectDto {
  @ApiProperty({ description: 'Project name' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Project symbol' })
  @IsString()
  symbol: string;

  @ApiProperty({ description: 'Project description' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ description: 'Website URL' })
  @IsOptional()
  @IsUrl()
  website?: string;

  @ApiPropertyOptional({ description: 'Logo URL' })
  @IsOptional()
  @IsUrl()
  logoUrl?: string;

  @ApiProperty({ description: 'Category' })
  @IsString()
  category: string;

  @ApiPropertyOptional({ description: 'Market cap' })
  @IsOptional()
  @IsNumber()
  marketCap?: number;

  @ApiProperty({ description: 'Display order', example: 1 })
  @IsNumber()
  displayOrder: number;

  @ApiProperty({ description: 'Is featured', default: true })
  @IsBoolean()
  isFeatured: boolean;

  @ApiPropertyOptional({ description: 'Highlights', type: [String] })
  @IsOptional()
  highlights?: string[];
}
