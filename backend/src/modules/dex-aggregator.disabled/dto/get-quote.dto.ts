import { IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetQuoteDto {
  @ApiProperty({ description: 'From token address or symbol', example: 'ETH' })
  @IsString()
  fromToken: string;

  @ApiProperty({ description: 'To token address or symbol', example: 'USDT' })
  @IsString()
  toToken: string;

  @ApiProperty({ description: 'Amount to swap', example: 1.0 })
  @IsNumber()
  amount: number;
}
