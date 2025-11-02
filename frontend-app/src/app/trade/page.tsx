'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import PageHeader from '@/components/PageHeader'
import Navigation from '@/components/Navigation'
import { cryptoApi } from '@/lib/api'

const tokens = [
  { symbol: 'BTC', name: 'Bitcoin', logo: '₿' },
  { symbol: 'ETH', name: 'Ethereum', logo: 'Ξ' },
  { symbol: 'BNB', name: 'Binance Coin', logo: 'BNB' },
  { symbol: 'USDT', name: 'Tether', logo: 'USDT' },
  { symbol: 'USDC', name: 'USD Coin', logo: 'USDC' },
  { symbol: 'SOL', name: 'Solana', logo: 'SOL' },
  { symbol: 'ADA', name: 'Cardano', logo: 'ADA' },
  { symbol: 'DOT', name: 'Polkadot', logo: 'DOT' },
]

export default function TradePage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, user, logout } = useAuthStore()
  const [fromToken, setFromToken] = useState(tokens[0])
  const [toToken, setToToken] = useState(tokens[1])
  const [amount, setAmount] = useState('')
  const [quote, setQuote] = useState<any>(null)
  const [routes, setRoutes] = useState<any[]>([])
  const [showRoutes, setShowRoutes] = useState(false)
  const [loading, setLoading] = useState(false)
  const [transactions, setTransactions] = useState<any[]>([])

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

  const handleSwap = () => {
    const temp = fromToken
    setFromToken(toToken)
    setToToken(temp)
  }

  const handleGetQuote = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    setLoading(true)
    try {
      const response = await cryptoApi.getQuote({
        fromToken: fromToken.symbol,
        toToken: toToken.symbol,
        amount: parseFloat(amount),
      })
      setQuote(response.data)
    } catch (error) {
      console.error('Error getting quote:', error)
      alert('Failed to get quote. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCompareRoutes = async () => {
    setLoading(true)
    try {
      const response = await cryptoApi.getRoutes({
        fromToken: fromToken.symbol,
        toToken: toToken.symbol,
        amount: parseFloat(amount),
      })
      setRoutes(response.data.routes || [])
      setShowRoutes(true)
    } catch (error) {
      console.error('Error getting routes:', error)
    } finally {
      setLoading(false)
    }
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-white">Terminal Pricing</h1>
              <span className="px-2 py-1 bg-blue-600 text-white text-xs font-semibold rounded">PRO</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-300 text-sm">Welcome, <span className="font-semibold">{user?.username}</span></span>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
        <Navigation />
      </header>

      {/* Main Content */}
      <main className="p-6">
        <PageHeader
          title="Swap Cryptocurrencies - Best Rates Across DEXes"
          subtitle="Get the best exchange rates from multiple decentralized exchanges"
          breadcrumbs={[
            { label: 'Home', href: '/dashboard' },
            { label: 'Trade' },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Swap Interface */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-6">Swap Tokens</h2>

            {/* From Token */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                From
              </label>
              <div className="flex items-center space-x-2">
                <select
                  value={fromToken.symbol}
                  onChange={(e) => setFromToken(tokens.find(t => t.symbol === e.target.value)!)}
                  className="flex-1 bg-gray-700 text-white px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {tokens.map((token) => (
                    <option key={token.symbol} value={token.symbol}>
                      {token.logo} {token.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.0"
                  className="flex-1 bg-gray-700 text-white px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center my-4">
              <button
                onClick={handleSwap}
                className="p-2 bg-gray-700 text-white rounded-full hover:bg-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>
            </div>

            {/* To Token */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                To
              </label>
              <select
                value={toToken.symbol}
                onChange={(e) => setToToken(tokens.find(t => t.symbol === e.target.value)!)}
                className="w-full bg-gray-700 text-white px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {tokens.map((token) => (
                  <option key={token.symbol} value={token.symbol}>
                    {token.logo} {token.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Get Quote Button */}
            <button
              onClick={handleGetQuote}
              disabled={loading}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50"
            >
              {loading ? 'Getting Quote...' : 'Get Quote'}
            </button>
          </div>

          {/* Quote Results */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-bold text-white mb-6">Best Route</h2>

            {quote ? (
              <div className="space-y-4">
                {/* Route Visualization */}
                <div className="bg-gray-900 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <div className="text-2xl mb-1">{fromToken.logo}</div>
                      <div className="text-white font-semibold">{fromToken.symbol}</div>
                      <div className="text-gray-400 text-sm">{amount}</div>
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                      <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                    <div className="text-center px-3 py-2 bg-blue-600/20 rounded">
                      <div className="text-blue-400 text-xs font-semibold">{quote.dex || 'Uniswap'}</div>
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                      <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl mb-1">{toToken.logo}</div>
                      <div className="text-white font-semibold">{toToken.symbol}</div>
                      <div className="text-green-400 text-sm font-semibold">{quote.estimatedOutput || '0.0'}</div>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Price Impact</span>
                    <span className={`font-semibold ${
                      (quote.priceImpact || 0) > 3 ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {(quote.priceImpact || 0.5).toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Estimated Output</span>
                    <span className="text-white font-semibold">{quote.estimatedOutput || '0.0'} {toToken.symbol}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Gas Estimate</span>
                    <span className="text-white">${(quote.gasEstimate || 5.2).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Provider</span>
                    <span className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded text-sm font-semibold">
                      {quote.provider || 'Uniswap V3'}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 pt-4 border-t border-gray-700">
                  <button
                    onClick={handleCompareRoutes}
                    className="w-full px-6 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
                  >
                    Compare Routes
                  </button>
                  <button
                    disabled
                    className="w-full px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Connect Wallet to Execute Swap
                  </button>
                  <p className="text-xs text-gray-500 text-center">
                    Wallet connection not implemented (UI only)
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Enter amount and get a quote to see the best route
              </div>
            )}
          </div>
        </div>

        {/* Compare Routes Modal/Section */}
        {showRoutes && routes.length > 0 && (
          <div className="mt-6 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">All Available Routes</h3>
              <button
                onClick={() => setShowRoutes(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">DEX</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Output</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Price Impact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Gas</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Route</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {routes.map((route, index) => (
                    <tr key={index} className="hover:bg-gray-750">
                      <td className="px-6 py-4 text-sm text-white">{route.dex}</td>
                      <td className="px-6 py-4 text-sm text-green-400 font-semibold">{route.output} {toToken.symbol}</td>
                      <td className="px-6 py-4 text-sm text-gray-300">{route.priceImpact}%</td>
                      <td className="px-6 py-4 text-sm text-gray-300">${route.gas}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{route.path}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Transactions */}
        {transactions.length > 0 && (
          <div className="mt-6 bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4">Recent Transactions</h3>
            <div className="space-y-3">
              {transactions.map((tx, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-900 rounded">
                  <div>
                    <div className="text-white font-medium">{tx.from} → {tx.to}</div>
                    <div className="text-gray-400 text-sm">{tx.timestamp}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white">{tx.amount}</div>
                    <div className="text-green-400 text-sm">Completed</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
