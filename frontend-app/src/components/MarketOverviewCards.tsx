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
      {/* Top Coins Grid with Enhanced Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {topCoins.map((coin, index) => (
          <div
            key={coin.symbol}
            className="group relative backdrop-blur-xl bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-cyan-500/20 rounded-2xl p-5 hover:border-cyan-400/40 transition-all duration-300 cursor-pointer hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/20"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Hover glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-purple-500/0 group-hover:from-cyan-500/5 group-hover:to-purple-500/5 rounded-2xl transition-all duration-300" />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-400/30 flex items-center justify-center text-xs font-bold text-cyan-300">
                    {coin.symbol.substring(0, 2)}
                  </div>
                  <span className="text-gray-300 text-sm font-bold group-hover:text-white transition-colors">{coin.symbol}/USDT</span>
                </div>
                <span
                  className={`text-sm font-black px-2.5 py-1 rounded-lg ${
                    coin.change24h >= 0
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}
                >
                  {coin.change24h >= 0 ? '+' : ''}
                  {coin.change24h.toFixed(2)}%
                </span>
              </div>

              <div className="text-3xl font-black bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2 group-hover:from-cyan-200 group-hover:to-purple-200 transition-all duration-300">
                {formatPrice(coin.price)}
              </div>

              <div className="flex items-center justify-between text-xs mb-3">
                <span className="text-gray-500 font-medium">Volume</span>
                <span className="text-gray-400 font-bold">{formatVolume(coin.volume24h)}</span>
              </div>

              {/* Enhanced progress bar with gradient */}
              <div className="relative h-1.5 bg-gray-700/50 rounded-full overflow-hidden">
                <div
                  className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${
                    coin.change24h >= 0
                      ? 'bg-gradient-to-r from-green-500 to-emerald-400 shadow-lg shadow-green-500/50'
                      : 'bg-gradient-to-r from-red-500 to-pink-400 shadow-lg shadow-red-500/50'
                  }`}
                  style={{
                    width: `${Math.min(Math.abs(coin.change24h) * 10, 100)}%`,
                  }}
                />
              </div>

              {/* Sparkle effect on hover */}
              <div className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-pulse" />
            </div>
          </div>
        ))}
      </div>

      {/* Global Market Stats with Modern Design */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="group relative backdrop-blur-xl bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-cyan-500/20 rounded-2xl p-5 hover:border-cyan-400/40 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/20">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-blue-500/0 group-hover:from-cyan-500/5 group-hover:to-blue-500/5 rounded-2xl transition-all duration-300" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-400/30 flex items-center justify-center">
                <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-gray-400 text-sm font-semibold">Total Market Cap</span>
            </div>
            <div className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              {globalData?.total_market_cap?.usd ? formatMarketCap(globalData.total_market_cap.usd) : 'N/A'}
            </div>
          </div>
        </div>

        <div className="group relative backdrop-blur-xl bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-purple-500/20 rounded-2xl p-5 hover:border-purple-400/40 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/5 group-hover:to-pink-500/5 rounded-2xl transition-all duration-300" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-400/30 flex items-center justify-center">
                <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <span className="text-gray-400 text-sm font-semibold">24h Volume</span>
            </div>
            <div className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {globalData?.total_volume?.usd ? formatMarketCap(globalData.total_volume.usd) : 'N/A'}
            </div>
          </div>
        </div>

        <div className="group relative backdrop-blur-xl bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-orange-500/20 rounded-2xl p-5 hover:border-orange-400/40 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/20">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 to-yellow-500/0 group-hover:from-orange-500/5 group-hover:to-yellow-500/5 rounded-2xl transition-all duration-300" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500/20 to-yellow-500/20 border border-orange-400/30 flex items-center justify-center">
                <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="text-gray-400 text-sm font-semibold">BTC Dominance</span>
            </div>
            <div className="text-2xl font-black bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent">
              {globalData?.market_cap_percentage?.btc?.toFixed(2) || '0.00'}%
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
