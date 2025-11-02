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
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <StarSolidIcon className="w-5 h-5 text-yellow-500" />
          <h3 className="text-lg font-bold text-white">Watchlist</h3>
        </div>
        <button
          onClick={() => setShowAddSymbol(!showAddSymbol)}
          className="p-1 hover:bg-gray-700 rounded transition-colors"
          title="Add symbol"
        >
          <PlusIcon className="w-5 h-5 text-gray-400 hover:text-white" />
        </button>
      </div>

      {showAddSymbol && (
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addSymbol()}
            placeholder="Enter symbol (e.g., BTCUSDT)"
            className="flex-1 px-3 py-2 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <button
            onClick={addSymbol}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Add
          </button>
        </div>
      )}

      <div className="space-y-2">
        {selectedWatchlist && selectedWatchlist.symbols.length > 0 ? (
          selectedWatchlist.symbols.map((symbol) => {
            const priceData = symbolPrices.get(symbol)

            return (
              <div
                key={symbol}
                className="flex items-center justify-between p-3 bg-gray-750 hover:bg-gray-700 rounded-lg transition-colors group"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-white">
                      {symbol.replace('USDT', '/USDT')}
                    </span>
                    <button
                      onClick={() => removeSymbol(symbol)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-600 rounded transition-all"
                      title="Remove from watchlist"
                    >
                      <TrashIcon className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                  {priceData ? (
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm text-gray-300">
                        ${priceData.price.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          priceData.change24h >= 0
                            ? 'text-green-500'
                            : 'text-red-500'
                        }`}
                      >
                        {priceData.change24h >= 0 ? '+' : ''}
                        {priceData.change24h.toFixed(2)}%
                      </span>
                    </div>
                  ) : (
                    <div className="mt-1">
                      <div className="h-3 bg-gray-700 rounded w-20 animate-pulse"></div>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        ) : (
          <div className="text-center py-8 text-gray-400">
            <StarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No symbols in watchlist</p>
            <button
              onClick={() => setShowAddSymbol(true)}
              className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
            >
              Add your first symbol
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
