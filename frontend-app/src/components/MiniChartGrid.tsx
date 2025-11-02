'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

interface MiniChartProps {
  symbol: string
  interval?: string
}

interface Kline {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

function MiniChart({ symbol, interval = '1h' }: MiniChartProps) {
  const [klines, setKlines] = useState<Kline[]>([])
  const [price, setPrice] = useState<number | null>(null)
  const [change, setChange] = useState<number>(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [symbol, interval])

  const fetchData = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await axios.get(`${API_URL}/binance/klines`, {
        params: {
          symbol: `${symbol}USDT`,
          interval,
          limit: 24,
        },
      })

      const data: Kline[] = response.data
      setKlines(data)

      if (data.length > 0) {
        const lastCandle = data[data.length - 1]
        const firstCandle = data[0]
        setPrice(lastCandle.close)
        const priceChange = ((lastCandle.close - firstCandle.open) / firstCandle.open) * 100
        setChange(priceChange)
      }

      setLoading(false)
    } catch (error) {
      console.error(`Error fetching data for ${symbol}:`, error)
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    if (price >= 1) {
      return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }
    return `$${price.toFixed(6)}`
  }

  // Calculate SVG path for mini sparkline
  const getSparklinePath = () => {
    if (klines.length === 0) return ''

    const width = 100
    const height = 40
    const padding = 2

    const prices = klines.map(k => k.close)
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const range = maxPrice - minPrice || 1

    const points = prices.map((price, i) => {
      const x = (i / (prices.length - 1)) * (width - 2 * padding) + padding
      const y = height - padding - ((price - minPrice) / range) * (height - 2 * padding)
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })

    return `M ${points.join(' L ')}`
  }

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-3 h-32 animate-pulse">
        <div className="h-4 bg-gray-700 rounded w-1/3 mb-2"></div>
        <div className="h-6 bg-gray-700 rounded w-1/2 mb-2"></div>
        <div className="h-12 bg-gray-700 rounded"></div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800 rounded-lg p-3 hover:bg-gray-750 transition-colors cursor-pointer h-32">
      <div className="flex items-center justify-between mb-1">
        <span className="text-gray-300 text-sm font-semibold">{symbol}</span>
        <span
          className={`text-xs font-semibold ${
            change >= 0 ? 'text-green-500' : 'text-red-500'
          }`}
        >
          {change >= 0 ? '+' : ''}
          {change.toFixed(2)}%
        </span>
      </div>
      <div className="text-lg font-bold text-white mb-2">
        {price ? formatPrice(price) : '-'}
      </div>
      <div className="h-12">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
          className="overflow-visible"
        >
          <path
            d={getSparklinePath()}
            fill="none"
            stroke={change >= 0 ? '#10b981' : '#ef4444'}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  )
}

export default function MiniChartGrid() {
  const symbols = ['BTC', 'ETH', 'BNB', 'SOL', 'ADA', 'DOT', 'MATIC', 'AVAX', 'LINK', 'UNI', 'ATOM', 'XRP']

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Market Overview</h2>
        <select className="bg-gray-800 text-white text-sm px-3 py-1 rounded border border-gray-700">
          <option value="1h">1 Hour</option>
          <option value="4h">4 Hours</option>
          <option value="1d">1 Day</option>
        </select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {symbols.map((symbol) => (
          <MiniChart key={symbol} symbol={symbol} />
        ))}
      </div>
    </div>
  )
}
