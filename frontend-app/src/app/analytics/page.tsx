'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import PageHeader from '@/components/PageHeader'
import Navigation from '@/components/Navigation'
import FilterModal from '@/components/FilterModal'
import PatternCard from '@/components/PatternCard'
import AlertForm from '@/components/AlertForm'
import PublishedChartViewer from '@/components/PublishedChartViewer'
import { cryptoApi } from '@/lib/api'

type Tab = 'screener' | 'patterns' | 'signals' | 'alerts'

const presetFilters = [
  { label: 'Top Gainers', value: 'top_gainers' },
  { label: 'Top Losers', value: 'top_losers' },
  { label: 'High Volume', value: 'high_volume' },
  { label: 'Large Cap', value: 'large_cap' },
  { label: 'Mid Cap', value: 'mid_cap' },
  { label: 'Small Cap Gems', value: 'small_cap' },
]

export default function AnalyticsPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState<Tab>('patterns')
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [showAlertForm, setShowAlertForm] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState('top_gainers')
  const [screenerData, setScreenerData] = useState<any[]>([])
  const [patterns, setPatterns] = useState<any[]>([])
  const [signals, setSignals] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState<string>('change24h')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [selectedPatternType, setSelectedPatternType] = useState('all')
  const [publishedCharts, setPublishedCharts] = useState<any[]>([])
  const [selectedPattern, setSelectedPattern] = useState<any | null>(null)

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
      if (activeTab === 'screener') {
        const response = await cryptoApi.screen({ preset: selectedPreset })
        setScreenerData(response.data.results || [])
      } else if (activeTab === 'patterns') {
        const response = await cryptoApi.getActivePatterns()
        setPatterns(response.data.patterns || [])
        // Also load published charts
        try {
          const chartsResponse = await cryptoApi.getAllPublishedCharts()
          setPublishedCharts(chartsResponse.data.items || [])
        } catch (err) {
          console.error('Error loading published charts:', err)
        }
      } else if (activeTab === 'signals') {
        const response = await cryptoApi.getAllSignals()
        setSignals(response.data.signals || [])
      } else if (activeTab === 'alerts') {
        const response = await cryptoApi.getAlerts()
        setAlerts(response.data.alerts || [])
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApplyFilters = async (filters: any) => {
    setLoading(true)
    try {
      const response = await cryptoApi.screen(filters)
      setScreenerData(response.data.results || [])
    } catch (error) {
      console.error('Error applying filters:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAlert = async (data: any) => {
    try {
      await cryptoApi.createAlert(data)
      loadData()
    } catch (error) {
      console.error('Error creating alert:', error)
    }
  }

  const handleDeleteAlert = async (id: string) => {
    try {
      await cryptoApi.deleteAlert(id)
      loadData()
    } catch (error) {
      console.error('Error deleting alert:', error)
    }
  }

  const sortData = (data: any[], key: string) => {
    return [...data].sort((a, b) => {
      const aVal = a[key] || 0
      const bVal = b[key] || 0
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal
    })
  }

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')
    } else {
      setSortBy(key)
      setSortOrder('desc')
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

  const filteredPatterns = selectedPatternType === 'all'
    ? patterns
    : patterns.filter(p => p.patternType === selectedPatternType)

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
          title="Crypto Analytics Hub"
          subtitle="Advanced screening, pattern detection, and signal analysis"
          breadcrumbs={[
            { label: 'Home', href: '/dashboard' },
            { label: 'Analytics' },
          ]}
        />

        {/* Tabs */}
        <div className="flex items-center space-x-2 mb-6 border-b border-gray-700">
          {[
            { key: 'screener', label: 'Screener' },
            { key: 'patterns', label: 'Patterns' },
            { key: 'signals', label: 'Signals' },
            { key: 'alerts', label: 'Alerts' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as Tab)}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Screener Tab */}
        {activeTab === 'screener' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <select
                  value={selectedPreset}
                  onChange={(e) => {
                    setSelectedPreset(e.target.value)
                    loadData()
                  }}
                  className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {presetFilters.map((filter) => (
                    <option key={filter.value} value={filter.value}>
                      {filter.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setShowFilterModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Custom Filters
                </button>
              </div>
              <button className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 transition-colors border border-gray-700">
                Save Filter
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-900">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('symbol')}>
                          Symbol
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('price')}>
                          Price
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('marketCap')}>
                          Market Cap
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('volume')}>
                          Volume (24h)
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('change24h')}>
                          Change (24h)
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('change7d')}>
                          Change (7d)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {sortData(screenerData, sortBy).map((item, index) => (
                        <tr key={index} className="hover:bg-gray-750">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                            {item.symbol}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            ${item.price?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            ${item.marketCap?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            ${item.volume?.toLocaleString()}
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                            item.change24h >= 0 ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {item.change24h >= 0 ? '+' : ''}{item.change24h?.toFixed(2)}%
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                            item.change7d >= 0 ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {item.change7d >= 0 ? '+' : ''}{item.change7d?.toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-gray-900 px-6 py-4 flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    Showing {screenerData.length} results
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700 disabled:opacity-50" disabled={currentPage === 1}>
                      Previous
                    </button>
                    <span className="text-white">{currentPage}</span>
                    <button className="px-3 py-1 bg-gray-800 text-white rounded hover:bg-gray-700">
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Patterns Tab */}
        {activeTab === 'patterns' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <select
                value={selectedPatternType}
                onChange={(e) => setSelectedPatternType(e.target.value)}
                className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Patterns</option>
                <option value="Head and Shoulders">Head and Shoulders</option>
                <option value="Double Top">Double Top</option>
                <option value="Double Bottom">Double Bottom</option>
                <option value="Triangle">Triangle</option>
                <option value="Flag">Flag</option>
              </select>

              {publishedCharts.length > 0 && (
                <div className="text-sm text-gray-400">
                  {publishedCharts.length} published chart{publishedCharts.length !== 1 ? 's' : ''} available
                </div>
              )}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Published Charts Section */}
                {publishedCharts.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                      </svg>
                      Published Pattern Analyses
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {publishedCharts
                        .filter(chart => selectedPatternType === 'all' || chart.pattern === selectedPatternType)
                        .map((chart) => (
                          <PublishedChartViewer key={chart.id} chartId={chart.id} height="450px" />
                        ))
                      }
                    </div>
                    {publishedCharts.filter(chart => selectedPatternType === 'all' || chart.pattern === selectedPatternType).length === 0 && (
                      <div className="bg-gray-800 rounded-lg p-8 text-center">
                        <p className="text-gray-400">No published charts for this pattern type</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Detected Patterns Section */}
                {filteredPatterns.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                      </svg>
                      Recently Detected Patterns
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredPatterns.map((pattern, index) => (
                        <div
                          key={index}
                          onClick={() => setSelectedPattern(pattern)}
                          className="cursor-pointer"
                        >
                          <PatternCard
                            symbol={pattern.symbol}
                            patternType={pattern.patternType}
                            confidence={pattern.confidence}
                            successRate={pattern.successRate}
                            targetPrice={pattern.targetPrice}
                            stopLoss={pattern.stopLoss}
                            currentPrice={pattern.currentPrice}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {publishedCharts.length === 0 && filteredPatterns.length === 0 && (
                  <div className="bg-gray-800 rounded-lg p-12 text-center">
                    <svg className="w-16 h-16 mx-auto mb-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <h3 className="text-xl font-semibold text-white mb-2">No Patterns Found</h3>
                    <p className="text-gray-400">No chart patterns have been detected or published yet.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Signals Tab */}
        {activeTab === 'signals' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="bg-gray-800 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-900">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Symbol</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Trend</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Momentum</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Volume</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Recommendation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {signals.map((signal, index) => (
                        <tr key={index} className="hover:bg-gray-750">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                            {signal.symbol}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {signal.trend === 'up' && <span className="text-2xl">🔼</span>}
                            {signal.trend === 'down' && <span className="text-2xl">🔽</span>}
                            {signal.trend === 'neutral' && <span className="text-2xl">➡️</span>}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            {signal.momentum}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                            {signal.volume}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              signal.recommendation === 'Strong Buy' ? 'bg-green-500/20 text-green-400' :
                              signal.recommendation === 'Buy' ? 'bg-green-500/10 text-green-400' :
                              signal.recommendation === 'Neutral' ? 'bg-gray-500/20 text-gray-400' :
                              signal.recommendation === 'Sell' ? 'bg-red-500/10 text-red-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {signal.recommendation}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div>
            <div className="mb-6">
              <button
                onClick={() => setShowAlertForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Create Alert
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {alerts.map((alert, index) => (
                  <div key={index} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="text-white font-semibold mb-1">
                          {alert.symbol} - {alert.alertType}
                        </h3>
                        <p className="text-gray-400 text-sm">
                          {alert.condition} {alert.value}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 text-sm">
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAlert(alert.id)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      <FilterModal
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={handleApplyFilters}
      />
      <AlertForm
        isOpen={showAlertForm}
        onClose={() => setShowAlertForm(false)}
        onSubmit={handleCreateAlert}
      />
    </div>
  )
}
