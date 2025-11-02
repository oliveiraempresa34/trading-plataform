'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import PageHeader from '@/components/PageHeader'
import Navigation from '@/components/Navigation'
import { cryptoApi } from '@/lib/api'

type Tab = 'coin-picks' | 'whale-tracker' | 'reports' | 'valuations' | 'featured'

export default function ResearchPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState<Tab>('coin-picks')
  const [coinPicks, setCoinPicks] = useState<any[]>([])
  const [whaleTransactions, setWhaleTransactions] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  const [valuations, setValuations] = useState<any[]>([])
  const [featuredProjects, setFeaturedProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedPick, setSelectedPick] = useState<any>(null)
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterRisk, setFilterRisk] = useState('all')
  const [filterToken, setFilterToken] = useState('all')

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

  useEffect(() => {
    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated, activeTab])

  const loadData = async () => {
    setLoading(true)
    try {
      if (activeTab === 'coin-picks') {
        const response = await cryptoApi.getCoinPicks()
        setCoinPicks(response.data.picks || [])
      } else if (activeTab === 'whale-tracker') {
        const response = await cryptoApi.getWhaleTransactions()
        setWhaleTransactions(response.data.transactions || [])
      } else if (activeTab === 'reports') {
        const response = await cryptoApi.getReports()
        setReports(response.data.reports || [])
      } else if (activeTab === 'valuations') {
        const response = await cryptoApi.getValuations()
        setValuations(response.data.valuations || [])
      } else if (activeTab === 'featured') {
        const response = await cryptoApi.getFeaturedProjects()
        setFeaturedProjects(response.data.projects || [])
      }
    } catch (error) {
      console.error('Error loading data:', error)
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

  const filteredPicks = coinPicks.filter(pick => {
    if (filterCategory !== 'all' && pick.category !== filterCategory) return false
    if (filterRisk !== 'all' && pick.riskLevel !== filterRisk) return false
    return true
  })

  const filteredWhaleTransactions = filterToken === 'all'
    ? whaleTransactions
    : whaleTransactions.filter(tx => tx.symbol === filterToken)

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
          title="Research Hub"
          subtitle="Expert analysis, whale tracking, and comprehensive market research"
          breadcrumbs={[
            { label: 'Home', href: '/dashboard' },
            { label: 'Research' },
          ]}
        />

        {/* Tabs */}
        <div className="flex items-center space-x-2 mb-6 border-b border-gray-700 overflow-x-auto">
          {[
            { key: 'coin-picks', label: 'Coin Picks' },
            { key: 'whale-tracker', label: 'Whale Tracker' },
            { key: 'reports', label: 'Market Reports' },
            { key: 'valuations', label: 'Valuations' },
            { key: 'featured', label: 'Featured Projects' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as Tab)}
              className={`px-6 py-3 font-medium transition-colors border-b-2 whitespace-nowrap ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Coin Picks Tab */}
        {activeTab === 'coin-picks' && (
          <div>
            <div className="flex items-center space-x-4 mb-6">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                <option value="DeFi">DeFi</option>
                <option value="Layer 1">Layer 1</option>
                <option value="Layer 2">Layer 2</option>
                <option value="NFT">NFT</option>
                <option value="Gaming">Gaming</option>
              </select>
              <select
                value={filterRisk}
                onChange={(e) => setFilterRisk(e.target.value)}
                className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Risk Levels</option>
                <option value="Low">Low Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="High">High Risk</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPicks.map((pick, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedPick(pick)}
                    className="bg-gray-800 rounded-lg p-5 border border-gray-700 hover:bg-gray-750 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                          {pick.symbol?.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">{pick.symbol}</h3>
                          <p className="text-gray-400 text-sm">{pick.title}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 mb-3">
                      <span className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded text-xs font-semibold">
                        {pick.category}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        pick.riskLevel === 'Low' ? 'bg-green-500/20 text-green-400' :
                        pick.riskLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {pick.riskLevel} Risk
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <div>
                        <p className="text-xs text-gray-400">Entry</p>
                        <p className="text-sm font-semibold text-green-400">${pick.entryPrice}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Target</p>
                        <p className="text-sm font-semibold text-blue-400">${pick.targetPrice}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Stop</p>
                        <p className="text-sm font-semibold text-red-400">${pick.stopLoss}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-700">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400">Time Horizon</span>
                        <span className="text-white font-medium">{pick.timeHorizon}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Whale Tracker Tab */}
        {activeTab === 'whale-tracker' && (
          <div>
            <div className="mb-6">
              <select
                value={filterToken}
                onChange={(e) => setFilterToken(e.target.value)}
                className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Tokens</option>
                <option value="BTC">Bitcoin</option>
                <option value="ETH">Ethereum</option>
                <option value="BNB">Binance Coin</option>
                <option value="SOL">Solana</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredWhaleTransactions.map((tx, index) => (
                  <div
                    key={index}
                    className={`bg-gray-800 rounded-lg p-4 border border-gray-700 ${
                      tx.highlighted ? 'ring-2 ring-yellow-500' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {tx.highlighted && <span>⭐</span>}
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-white font-semibold">{tx.symbol}</span>
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              tx.type === 'buy' ? 'bg-green-500/20 text-green-400' :
                              tx.type === 'sell' ? 'bg-red-500/20 text-red-400' :
                              'bg-blue-500/20 text-blue-400'
                            }`}>
                              {tx.type?.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-400">
                            <span>{tx.amount} {tx.symbol}</span>
                            <span className="text-white font-semibold">${tx.usdValue?.toLocaleString()}</span>
                            <span>From: {tx.from?.substring(0, 8)}...</span>
                            <span>To: {tx.to?.substring(0, 8)}...</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right text-sm text-gray-400">
                        {tx.timestamp}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Market Reports Tab */}
        {activeTab === 'reports' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reports.map((report, index) => (
                  <div key={index} className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:bg-gray-750 transition-colors cursor-pointer">
                    {report.coverImage && (
                      <div className="h-48 bg-gray-700">
                        <img src={report.coverImage} alt={report.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center space-x-2 mb-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          report.type === 'Weekly' ? 'bg-blue-600/20 text-blue-400' :
                          report.type === 'Monthly' ? 'bg-purple-600/20 text-purple-400' :
                          'bg-orange-600/20 text-orange-400'
                        }`}>
                          {report.type}
                        </span>
                      </div>
                      <h3 className="text-white font-bold text-lg mb-2">{report.title}</h3>
                      <p className="text-gray-400 text-sm mb-4">{report.summary}</p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">By {report.author}</span>
                        <span className="text-gray-500">{report.publishedDate}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Valuations Tab */}
        {activeTab === 'valuations' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-6">
                {valuations.map((valuation, index) => (
                  <div key={index} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                    <h3 className="text-white font-bold text-xl mb-4">{valuation.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      {valuation.coins?.map((coin: any, idx: number) => (
                        <div key={idx} className="bg-gray-900 rounded-lg p-4">
                          <h4 className="text-white font-semibold mb-3">{coin.symbol}</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-400">Market Cap</span>
                              <span className="text-white">${coin.marketCap}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">TVL</span>
                              <span className="text-white">${coin.tvl}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Revenue</span>
                              <span className="text-white">${coin.revenue}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-gray-700">
                      <h4 className="text-white font-semibold mb-2">Conclusion</h4>
                      <p className="text-gray-400 text-sm">{valuation.conclusion}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Featured Projects Tab */}
        {activeTab === 'featured' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {featuredProjects.map((project, index) => (
                  <div key={index} className="bg-gray-800 rounded-lg p-5 border border-gray-700 hover:bg-gray-750 transition-colors">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {project.symbol?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-white font-bold">{project.name}</h3>
                        <p className="text-gray-400 text-sm">{project.symbol}</p>
                      </div>
                    </div>

                    <span className="inline-block px-2 py-1 bg-purple-600/20 text-purple-400 rounded text-xs font-semibold mb-3">
                      {project.category}
                    </span>

                    <ul className="space-y-1 mb-4">
                      {project.highlights?.map((highlight: string, idx: number) => (
                        <li key={idx} className="text-gray-300 text-sm flex items-start">
                          <span className="text-blue-400 mr-2">•</span>
                          {highlight}
                        </li>
                      ))}
                    </ul>

                    <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-gray-700">
                      <div>
                        <p className="text-xs text-gray-400">Market Cap</p>
                        <p className="text-sm font-semibold text-white">${project.marketCap}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">TVL</p>
                        <p className="text-sm font-semibold text-white">${project.tvl}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {project.twitter && (
                        <a href={project.twitter} target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors">
                          <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                          </svg>
                        </a>
                      )}
                      {project.telegram && (
                        <a href={project.telegram} target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors">
                          <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.053 5.56-5.023c.242-.213-.054-.334-.373-.121l-6.869 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.941z" />
                          </svg>
                        </a>
                      )}
                      {project.discord && (
                        <a href={project.discord} target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors">
                          <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                          </svg>
                        </a>
                      )}
                      {project.website && (
                        <a href={project.website} target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors">
                          <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                          </svg>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Detailed Pick Modal */}
        {selectedPick && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">{selectedPick.symbol} - {selectedPick.title}</h2>
                <button
                  onClick={() => setSelectedPick(null)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-4">
                <p className="text-gray-300">{selectedPick.analysis}</p>
                <div className="grid grid-cols-3 gap-4 p-4 bg-gray-900 rounded">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Entry Price</p>
                    <p className="text-lg font-bold text-green-400">${selectedPick.entryPrice}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Target Price</p>
                    <p className="text-lg font-bold text-blue-400">${selectedPick.targetPrice}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Stop Loss</p>
                    <p className="text-lg font-bold text-red-400">${selectedPick.stopLoss}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
