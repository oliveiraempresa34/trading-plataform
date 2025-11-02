import axios from 'axios'
import { io, Socket } from 'socket.io-client'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001'

export class BinanceDatafeed {
  private socket: Socket | null = null
  private subscribers: Map<string, (data: any) => void> = new Map()

  constructor() {
    this.socket = io(WS_URL)

    this.socket.on('connect', () => {
      console.log('DataFeed connected to WebSocket')
    })

    this.socket.on('kline', (data: any) => {
      const key = `${data.symbol}_${data.interval}`
      const callback = this.subscribers.get(key)
      if (callback) {
        callback(data.data)
      }
    })
  }

  async searchSymbols(search: string) {
    try {
      const response = await axios.get(`${API_URL}/market/search`, {
        params: { q: search }
      })
      return response.data.map((item: any) => ({
        symbol: item.symbol,
        ticker: item.symbol,
        name: item.displayName,
        exchange: item.exchange,
        market: 'crypto',
        priceCurrency: item.quoteAsset,
      }))
    } catch (error) {
      console.error('Error searching symbols:', error)
      return []
    }
  }

  async getHistoryKLineData(
    symbol: string,
    interval: string,
    from?: number,
    to?: number,
  ) {
    try {
      const response = await axios.get(`${API_URL}/market/klines`, {
        params: {
          symbol,
          interval,
          limit: 1000,
        }
      })

      return response.data.map((kline: any) => ({
        timestamp: kline.time,
        open: kline.open,
        high: kline.high,
        low: kline.low,
        close: kline.close,
        volume: kline.volume,
      }))
    } catch (error) {
      console.error('Error fetching kline data:', error)
      return []
    }
  }

  subscribe(symbol: string, interval: string, callback: (data: any) => void) {
    if (!this.socket) return

    const key = `${symbol}_${interval}`
    this.subscribers.set(key, callback)

    this.socket.emit('subscribe', {
      symbol,
      interval,
    })

    return key
  }

  unsubscribe(key: string) {
    if (!this.socket) return

    const [symbol, interval] = key.split('_')
    this.socket.emit('unsubscribe', {
      symbol,
      interval,
    })

    this.subscribers.delete(key)
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
    this.subscribers.clear()
  }
}
