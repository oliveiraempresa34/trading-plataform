import { io, Socket } from 'socket.io-client'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001'

interface Subscription {
  symbol: string
  interval: string
  callback: (data: any) => void
}

class WebSocketService {
  private socket: Socket | null = null
  private subscriptions: Map<string, Subscription[]> = new Map()
  private isConnected: boolean = false
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5

  constructor() {
    if (typeof window !== 'undefined') {
      this.connect()
    }
  }

  private connect() {
    if (this.socket?.connected) {
      return
    }

    console.log('WebSocket: Connecting to', WS_URL)

    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: this.maxReconnectAttempts,
    })

    this.socket.on('connect', () => {
      console.log('WebSocket: Connected successfully')
      this.isConnected = true
      this.reconnectAttempts = 0
      this.resubscribeAll()
    })

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket: Disconnected -', reason)
      this.isConnected = false
    })

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket: Connection error', error)
      this.reconnectAttempts++

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('WebSocket: Max reconnection attempts reached')
      }
    })

    this.socket.on('kline', (data: any) => {
      this.handleKlineUpdate(data)
    })

    this.socket.on('error', (error: any) => {
      console.error('WebSocket: Error', error)
    })
  }

  private getSubscriptionKey(symbol: string, interval: string): string {
    return `${symbol}:${interval}`
  }

  private resubscribeAll() {
    if (!this.socket || !this.isConnected) return

    console.log('WebSocket: Resubscribing to all channels')

    this.subscriptions.forEach((subs, key) => {
      if (subs.length > 0) {
        const [symbol, interval] = key.split(':')
        this.socket!.emit('subscribe', { symbol, interval })
      }
    })
  }

  private handleKlineUpdate(data: any) {
    const key = this.getSubscriptionKey(data.symbol, data.interval)
    const subs = this.subscriptions.get(key)

    if (subs) {
      subs.forEach(sub => {
        try {
          sub.callback(data)
        } catch (error) {
          console.error('WebSocket: Error in callback', error)
        }
      })
    }
  }

  subscribe(
    symbol: string,
    interval: string,
    callback: (data: any) => void
  ): () => void {
    const key = this.getSubscriptionKey(symbol, interval)

    if (!this.subscriptions.has(key)) {
      this.subscriptions.set(key, [])
    }

    const subscription: Subscription = { symbol, interval, callback }
    this.subscriptions.get(key)!.push(subscription)

    // Only emit subscribe if this is the first subscription for this key
    if (this.subscriptions.get(key)!.length === 1 && this.isConnected && this.socket) {
      console.log(`WebSocket: Subscribing to ${symbol} ${interval}`)
      this.socket.emit('subscribe', { symbol, interval })
    }

    // Return unsubscribe function
    return () => {
      this.unsubscribe(subscription)
    }
  }

  private unsubscribe(subscription: Subscription) {
    const key = this.getSubscriptionKey(subscription.symbol, subscription.interval)
    const subs = this.subscriptions.get(key)

    if (subs) {
      const index = subs.indexOf(subscription)
      if (index > -1) {
        subs.splice(index, 1)
      }

      // If no more subscriptions for this key, unsubscribe from server
      if (subs.length === 0 && this.isConnected && this.socket) {
        console.log(`WebSocket: Unsubscribing from ${subscription.symbol} ${subscription.interval}`)
        this.socket.emit('unsubscribe', {
          symbol: subscription.symbol,
          interval: subscription.interval,
        })
        this.subscriptions.delete(key)
      }
    }
  }

  getHistory(symbol: string, interval: string): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.isConnected) {
        reject(new Error('WebSocket not connected'))
        return
      }

      const timeout = setTimeout(() => {
        reject(new Error('Request timeout'))
      }, 10000)

      this.socket.once('history', (data: any) => {
        clearTimeout(timeout)
        resolve(data)
      })

      this.socket.emit('getHistory', { symbol, interval })
    })
  }

  disconnect() {
    if (this.socket) {
      console.log('WebSocket: Disconnecting')
      this.subscriptions.clear()
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
    }
  }

  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true
  }

  getActiveSubscriptionsCount(): number {
    return this.subscriptions.size
  }
}

// Singleton instance
const websocketService = new WebSocketService()

export default websocketService
