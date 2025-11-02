import { Module } from '@nestjs/common';
import { CryptoCompareService } from './cryptocompare.service';
import { CryptoCompareController } from './cryptocompare.controller';

@Module({
  controllers: [CryptoCompareController],
  providers: [CryptoCompareService],
  exports: [CryptoCompareService],
})
export class CryptoCompareModule {}
