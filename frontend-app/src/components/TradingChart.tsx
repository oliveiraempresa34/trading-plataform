'use client'

import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001'

interface TradingChartProps {
  symbol: string
}

export default function TradingChart({ symbol }: TradingChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const socketRef = useRef<Socket | null>(null)
  const [klineChart, setKlineChart] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Dynamically import KLineChart Pro
    const initChart = async () => {
      try {
        // Note: This is a simplified version. In production, you'd integrate the full KLineChart Pro
        // For now, we'll create a basic container
        setIsLoading(false)
      } catch (error) {
        console.error('Error loading chart:', error)
        setIsLoading(false)
      }
    }

    initChart()

    // Connect to WebSocket
    socketRef.current = io(WS_URL)

    socketRef.current.on('connect', () => {
      console.log('Connected to WebSocket')
    })

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  useEffect(() => {
    if (!socketRef.current) return

    // Subscribe to symbol data
    socketRef.current.emit('subscribe', {
      symbol,
      interval: '1h',
    })

    // Listen for kline updates
    socketRef.current.on('kline', (data: any) => {
      console.log('Received kline data:', data)
      // Update chart with new data
    })

    // Fetch historical data
    axios
      .get(`${API_URL}/market/klines`, {
        params: {
          symbol,
          interval: '1h',
          limit: 500,
        },
      })
      .then((response) => {
        console.log('Historical data:', response.data)
        // Initialize chart with historical data
      })
      .catch((error) => {
        console.error('Error fetching historical data:', error)
      })

    return () => {
      socketRef.current?.emit('unsubscribe', {
        symbol,
        interval: '1h',
      })
    }
  }, [symbol])

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">Loading chart...</div>
  }

  return (
    <div className="w-full h-[calc(100vh-120px)] bg-gray-800 rounded-lg">
      <div ref={chartRef} className="w-full h-full">
        {/* KLineChart Pro will be rendered here */}
        <div className="flex items-center justify-center h-full text-gray-400">
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">{symbol} Chart</h3>
            <p className="text-sm">Real-time trading chart will appear here</p>
            <p className="text-xs mt-2">Connected to Binance WebSocket</p>
          </div>
        </div>
      </div>
    </div>
  )
}
