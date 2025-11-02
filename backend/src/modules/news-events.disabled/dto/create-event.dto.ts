import { IsString, IsDate, IsEnum, IsOptional, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum EventImportance {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export class CreateEventDto {
  @ApiProperty({ description: 'Event title' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Event description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Event date and time' })
  @Type(() => Date)
  @IsDate()
  eventDate: Date;

  @ApiProperty({ description: 'Importance level', enum: EventImportance })
  @IsEnum(EventImportance)
  importance: EventImportance;

  @ApiPropertyOptional({ description: 'Category or type of event' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Related symbol or coin' })
  @IsOptional()
  @IsString()
  relatedSymbol?: string;

  @ApiPropertyOptional({ description: 'Source or reference URL' })
  @IsOptional()
  @IsUrl()
  sourceUrl?: string;

  @ApiPropertyOptional({ description: 'Tags', type: [String] })
  @IsOptional()
  tags?: string[];
}
