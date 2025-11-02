'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

interface TrendingCoin {
  id: string
  name: string
  symbol: string
  market_cap_rank: number
  thumb: string
  price_btc: number
}

export default function TrendingWidget() {
  const [trending, setTrending] = useState<TrendingCoin[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTrending()
    const interval = setInterval(fetchTrending, 300000) // Update every 5 minutes
    return () => clearInterval(interval)
  }, [])

  const fetchTrending = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await axios.get(`${API_URL}/market/trending`)

      if (response.data.coins) {
        setTrending(response.data.coins.slice(0, 10).map((c: any) => c.item))
      }
      setLoading(false)
    } catch (error) {
      console.error('Error fetching trending:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Trending Coins</h3>
          <div className="w-12 h-6 bg-gray-700 rounded animate-pulse"></div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center space-x-3 animate-pulse">
              <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Trending Coins</h3>
        <span className="flex items-center text-xs text-gray-400">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z"
              clipRule="evenodd"
            />
          </svg>
          Live
        </span>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {trending.map((coin, index) => (
          <div
            key={coin.id}
            className="flex items-center space-x-3 hover:bg-gray-750 p-2 rounded transition-colors cursor-pointer"
          >
            <div className="flex-shrink-0 w-6 text-center text-gray-500 text-sm font-semibold">
              {index + 1}
            </div>
            <img
              src={coin.thumb}
              alt={coin.name}
              className="w-8 h-8 rounded-full"
              onError={(e) => {
                ;(e.target as HTMLImageElement).src =
                  'https://via.placeholder.com/32?text=' + coin.symbol
              }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-white text-sm truncate">
                  {coin.name}
                </span>
                <span className="text-gray-400 text-xs">
                  {coin.symbol.toUpperCase()}
                </span>
              </div>
              <div className="text-xs text-gray-500">
                Rank #{coin.market_cap_rank}
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="text-right text-xs text-gray-400">
                {coin.price_btc.toFixed(8)} BTC
              </div>
            </div>
          </div>
        ))}
      </div>
      {trending.length === 0 && !loading && (
        <div className="text-center py-8 text-gray-500">
          <svg
            className="w-12 h-12 mx-auto mb-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <p>No trending coins available</p>
        </div>
      )}
    </div>
  )
}
