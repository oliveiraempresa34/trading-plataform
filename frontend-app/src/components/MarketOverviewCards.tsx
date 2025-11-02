'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

interface CoinData {
  symbol: string
  price: number
  change24h: number
  volume24h: number
  high24h: number
  low24h: number
}

interface MarketOverview {
  topCoins: CoinData[]
  global: {
    total_market_cap: { usd: number }
    total_volume: { usd: number }
    market_cap_percentage: { btc: number }
  }
  timestamp: number
}

export default function MarketOverviewCards() {
  const [overview, setOverview] = useState<MarketOverview | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOverview()
    const interval = setInterval(fetchOverview, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  const fetchOverview = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await axios.get(`${API_URL}/market/overview`)
      setOverview(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching market overview:', error)
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    if (price >= 1) {
      return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }
    return `$${price.toFixed(6)}`
  }

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) {
      return `$${(volume / 1e9).toFixed(2)}B`
    }
    if (volume >= 1e6) {
      return `$${(volume / 1e6).toFixed(2)}M`
    }
    return `$${volume.toLocaleString()}`
  }

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1e12) {
      return `$${(marketCap / 1e12).toFixed(2)}T`
    }
    if (marketCap >= 1e9) {
      return `$${(marketCap / 1e9).toFixed(2)}B`
    }
    return `$${marketCap.toLocaleString()}`
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-gray-800 rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-1/2 mb-2"></div>
            <div className="h-6 bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-700 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    )
  }

  if (!overview) {
    return null
  }

  const globalData = (overview.global as any)?.data || overview.global
  const topCoins = overview.topCoins?.slice(0, 4) || []

  // Safety check for global data
  if (!globalData || !topCoins.length) {
    return (
      <div className="mb-6 bg-gray-800 rounded-lg p-4">
        <p className="text-gray-400 text-center">Loading market data...</p>
      </div>
    )
  }

  return (
    <div className="mb-6">
      {/* Top Coins Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {topCoins.map((coin) => (
          <div
            key={coin.symbol}
            className="bg-gray-800 rounded-lg p-4 hover:bg-gray-750 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm font-medium">{coin.symbol}/USDT</span>
              <span
                className={`text-sm font-semibold ${
                  coin.change24h >= 0 ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {coin.change24h >= 0 ? '+' : ''}
                {coin.change24h.toFixed(2)}%
              </span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {formatPrice(coin.price)}
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Vol: {formatVolume(coin.volume24h)}</span>
              <span>24h</span>
            </div>
            <div className="mt-2 h-1 bg-gray-700 rounded overflow-hidden">
              <div
                className={`h-full ${coin.change24h >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                style={{
                  width: `${Math.min(Math.abs(coin.change24h) * 10, 100)}%`,
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Global Market Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="text-gray-400 text-sm mb-1">Total Market Cap</div>
          <div className="text-xl font-bold text-white">
            {globalData?.total_market_cap?.usd ? formatMarketCap(globalData.total_market_cap.usd) : 'N/A'}
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="text-gray-400 text-sm mb-1">24h Volume</div>
          <div className="text-xl font-bold text-white">
            {globalData?.total_volume?.usd ? formatMarketCap(globalData.total_volume.usd) : 'N/A'}
          </div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="text-gray-400 text-sm mb-1">BTC Dominance</div>
          <div className="text-xl font-bold text-white">
            {globalData?.market_cap_percentage?.btc?.toFixed(2) || '0.00'}%
          </div>
        </div>
      </div>
    </div>
  )
}
