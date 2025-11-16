'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuthStore } from '@/stores/auth-store'
import toast from 'react-hot-toast'
import { PlusIcon, TrashIcon, StarIcon } from '@heroicons/react/24/outline'
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface Watchlist {
  id: string
  name: string
  symbols: string[]
  createdAt: string
}

interface SymbolPrice {
  symbol: string
  price: number
  change24h: number
}

export default function WatchlistWidget() {
  const { token } = useAuthStore()
  const [watchlists, setWatchlists] = useState<Watchlist[]>([])
  const [selectedWatchlist, setSelectedWatchlist] = useState<Watchlist | null>(null)
  const [symbolPrices, setSymbolPrices] = useState<Map<string, SymbolPrice>>(new Map())
  const [loading, setLoading] = useState(true)
  const [showAddSymbol, setShowAddSymbol] = useState(false)
  const [newSymbol, setNewSymbol] = useState('')

  useEffect(() => {
    if (token) {
      loadWatchlists()
    }
  }, [token])

  useEffect(() => {
    if (selectedWatchlist) {
      loadPrices()
      const interval = setInterval(loadPrices, 10000) // Update every 10 seconds
      return () => clearInterval(interval)
    }
  }, [selectedWatchlist])

  const loadWatchlists = async () => {
    if (!token) return

    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/watchlist`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      setWatchlists(response.data)

      // Auto-select first watchlist or create default
      if (response.data.length > 0) {
        setSelectedWatchlist(response.data[0])
      } else {
        // Create default watchlist
        await createDefaultWatchlist()
      }
    } catch (error: any) {
      console.error('Error loading watchlists:', error)
      if (error.response?.status !== 404) {
        toast.error('Failed to load watchlists')
      } else {
        // No watchlists exist, create default
        await createDefaultWatchlist()
      }
    } finally {
      setLoading(false)
    }
  }

  const createDefaultWatchlist = async () => {
    if (!token) return

    try {
      const response = await axios.post(
        `${API_URL}/watchlist`,
        {
          name: 'My Watchlist',
          symbols: ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT'],
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      setWatchlists([response.data])
      setSelectedWatchlist(response.data)
      toast.success('Created default watchlist')
    } catch (error) {
      console.error('Error creating default watchlist:', error)
    }
  }

  const loadPrices = async () => {
    if (!selectedWatchlist || selectedWatchlist.symbols.length === 0) return

    try {
      const priceMap = new Map<string, SymbolPrice>()

      await Promise.all(
        selectedWatchlist.symbols.map(async (symbol) => {
          try {
            const [priceRes, tickerRes] = await Promise.all([
              axios.get(`${API_URL}/binance/price`, { params: { symbol } }),
              axios.get(`${API_URL}/binance/ticker`, { params: { symbol } }),
            ])

            priceMap.set(symbol, {
              symbol,
              price: parseFloat(priceRes.data.price),
              change24h: parseFloat(tickerRes.data.priceChangePercent),
            })
          } catch (error) {
            console.error(`Error fetching price for ${symbol}:`, error)
          }
        })
      )

      setSymbolPrices(priceMap)
    } catch (error) {
      console.error('Error loading prices:', error)
    }
  }

  const addSymbol = async () => {
    if (!selectedWatchlist || !newSymbol.trim() || !token) return

    const formattedSymbol = newSymbol.toUpperCase().replace('/', '').trim()

    try {
      await axios.post(
        `${API_URL}/watchlist/${selectedWatchlist.id}/symbols`,
        { symbol: formattedSymbol },
        { headers: { Authorization: `Bearer ${token}` } }
      )

      toast.success(`Added ${formattedSymbol} to watchlist`)
      setNewSymbol('')
      setShowAddSymbol(false)
      loadWatchlists()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add symbol')
    }
  }

  const removeSymbol = async (symbol: string) => {
    if (!selectedWatchlist || !token) return

    try {
      await axios.delete(
        `${API_URL}/watchlist/${selectedWatchlist.id}/symbols/${symbol}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )

      toast.success(`Removed ${symbol} from watchlist`)
      loadWatchlists()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to remove symbol')
    }
  }

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-4">
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-gray-700 rounded w-1/2"></div>
          <div className="h-10 bg-gray-700 rounded"></div>
          <div className="h-10 bg-gray-700 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative backdrop-blur-xl bg-gradient-to-br from-gray-800/60 to-gray-900/60 border border-cyan-500/20 rounded-2xl p-5 hover:border-cyan-400/30 transition-all duration-300 shadow-xl">
      {/* Header with gradient */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg blur-md opacity-40 animate-pulse"></div>
            <div className="relative w-9 h-9 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
              <StarSolidIcon className="w-5 h-5 text-white" />
            </div>
          </div>
          <h3 className="text-lg font-black bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Watchlist</h3>
        </div>
        <button
          onClick={() => setShowAddSymbol(!showAddSymbol)}
          className="group relative p-2 rounded-xl bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:scale-110"
          title="Add symbol"
        >
          <PlusIcon className="w-5 h-5 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
        </button>
      </div>

      {/* Add Symbol Input with Animation */}
      {showAddSymbol && (
        <div className="mb-4 flex gap-2 animate-fadeIn">
          <input
            type="text"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addSymbol()}
            placeholder="Enter symbol (e.g., BTCUSDT)"
            className="flex-1 px-4 py-2.5 bg-gray-700/50 text-white rounded-xl border border-cyan-500/30 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-400/50 text-sm font-medium placeholder-gray-500 transition-all duration-300"
            autoFocus
          />
          <button
            onClick={addSymbol}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl text-sm font-bold transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-cyan-500/40"
          >
            Add
          </button>
        </div>
      )}

      {/* Watchlist Items with Enhanced Design */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
        {selectedWatchlist && selectedWatchlist.symbols.length > 0 ? (
          selectedWatchlist.symbols.map((symbol, index) => {
            const priceData = symbolPrices.get(symbol)

            return (
              <div
                key={symbol}
                className="group relative backdrop-blur-xl bg-gradient-to-r from-gray-700/40 to-gray-800/40 border border-gray-600/30 hover:border-cyan-500/40 rounded-xl p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/10 cursor-pointer"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Hover glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 to-purple-500/0 group-hover:from-cyan-500/5 group-hover:to-purple-500/5 rounded-xl transition-all duration-300" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-400/30 flex items-center justify-center">
                        <span className="text-xs font-bold text-cyan-300">{symbol.substring(0, 2)}</span>
                      </div>
                      <span className="font-bold text-white group-hover:text-cyan-200 transition-colors">
                        {symbol.replace('USDT', '/USDT')}
                      </span>
                    </div>
                    <button
                      onClick={() => removeSymbol(symbol)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 rounded-lg transition-all duration-200 border border-transparent hover:border-red-400/30"
                      title="Remove from watchlist"
                    >
                      <TrashIcon className="w-4 h-4 text-red-400" />
                    </button>
                  </div>

                  {priceData ? (
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-gray-200">
                        ${priceData.price.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      <div className="flex items-center gap-1">
                        <span
                          className={`text-sm font-black px-2.5 py-1 rounded-lg ${
                            priceData.change24h >= 0
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {priceData.change24h >= 0 ? '+' : ''}
                          {priceData.change24h.toFixed(2)}%
                        </span>
                        {priceData.change24h >= 0 ? (
                          <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                          </svg>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-1">
                      <div className="h-4 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 rounded-lg w-24 animate-shimmer"></div>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-10 text-gray-400">
            <div className="relative inline-block mb-4">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full blur-xl animate-pulse"></div>
              <StarIcon className="relative w-16 h-16 mx-auto text-gray-600" />
            </div>
            <p className="text-sm font-medium mb-3">No symbols in watchlist</p>
            <button
              onClick={() => setShowAddSymbol(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl text-sm font-bold transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-cyan-500/40"
            >
              Add your first symbol
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
