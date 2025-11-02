import { Injectable } from '@nestjs/common';
import { BinanceService } from '../binance/binance.service';

@Injectable()
export class MarketDataService {
  constructor(private binanceService: BinanceService) {}

  async getHistoricalData(symbol: string, interval: string, limit?: number) {
    return this.binanceService.getKlines(symbol, interval, limit);
  }

  async searchSymbols(query: string) {
    return this.binanceService.searchSymbols(query);
  }

  subscribeToRealtime(symbol: string, interval: string, callback: (data: any) => void) {
    return this.binanceService.subscribeToKlines(symbol, interval, callback);
  }

  unsubscribeFromRealtime(streamName: string) {
    this.binanceService.unsubscribeFromKlines(streamName);
  }
}
