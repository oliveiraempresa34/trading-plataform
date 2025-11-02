'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import { useLanguage } from '@/contexts/LanguageContext'
import DashboardHeader from '@/components/DashboardHeader'
import MarketOverviewCards from '@/components/MarketOverviewCards'
import MiniChartGrid from '@/components/MiniChartGrid'
import TrendingWidget from '@/components/TrendingWidget'
import NewsWidget from '@/components/NewsWidget'
import WatchlistWidget from '@/components/WatchlistWidget'
import dynamic from 'next/dynamic'

const KLineChartPro = dynamic(() => import('@/components/KLineChartPro'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-800 rounded-lg">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  )
})

const FullscreenChartGrid = dynamic(() => import('@/components/FullscreenChartGrid'), {
  ssr: false,
})

const intervals = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '1h', label: '1H' },
  { value: '4h', label: '4H' },
  { value: '1d', label: '1D' },
  { value: '1w', label: '1W' },
]

const topSymbols = [
  'BTCUSDT',
  'ETHUSDT',
  'BNBUSDT',
  'SOLUSDT',
  'ADAUSDT',
  'DOTUSDT',
  'MATICUSDT',
  'AVAXUSDT',
  'LINKUSDT',
  'UNIUSDT',
]

export default function DashboardPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, user, logout } = useAuthStore()
  const { t } = useLanguage()
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT')
  const [selectedInterval, setSelectedInterval] = useState('1h')
  const [viewMode, setViewMode] = useState<'single' | 'multi'>('single')
  const [showFullscreen, setShowFullscreen] = useState(false)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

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
    <div className="min-h-screen bg-gray-900 dark:bg-gray-900 bg-gray-50">
      {/* Modern Header with Glassmorphism */}
      <DashboardHeader />

      {/* Main Content with padding to account for fixed header */}
      <main className="pt-[180px] p-6 space-y-6">
        {/* Market Overview - Always Visible */}
        <MarketOverviewCards />

        {/* Two Column Layout for Mini Charts and Trending */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <MiniChartGrid />
          </div>
          <div className="lg:col-span-1 space-y-4">
            <WatchlistWidget />
            <TrendingWidget />
            <NewsWidget />
          </div>
        </div>

        {/* Chart Controls Bar */}
        <div className="backdrop-blur-xl bg-gradient-to-r from-gray-800/90 to-gray-900/90 border border-cyan-500/20 rounded-2xl p-4 shadow-xl shadow-cyan-500/10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Symbol Selector */}
              <select
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                className="backdrop-blur-xl bg-gray-800/80 border border-cyan-500/30 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer hover:border-cyan-500/50 transition-all font-medium shadow-lg"
              >
                {topSymbols.map((symbol) => (
                  <option key={symbol} value={symbol} className="bg-gray-800">
                    {symbol.replace('USDT', '/USDT')}
                  </option>
                ))}
              </select>

              {/* Interval Selector */}
              <div className="flex items-center gap-1 backdrop-blur-xl bg-gray-800/60 border border-cyan-500/20 rounded-xl p-1 shadow-lg">
                {intervals.map((interval) => (
                  <button
                    key={interval.value}
                    onClick={() => setSelectedInterval(interval.value)}
                    className={`px-3 py-2 text-sm font-bold rounded-lg transition-all ${
                      selectedInterval === interval.value
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-cyan-500/40 scale-105'
                        : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                    }`}
                  >
                    {interval.label}
                  </button>
                ))}
              </div>
            </div>

            {/* View Mode & Fullscreen */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 backdrop-blur-xl bg-gray-800/60 border border-cyan-500/20 rounded-xl p-1 shadow-lg">
                <button
                  onClick={() => setViewMode('single')}
                  className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                    viewMode === 'single'
                      ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-cyan-500/40'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  }`}
                >
                  {t('dashboard.single')}
                </button>
                <button
                  onClick={() => setViewMode('multi')}
                  className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                    viewMode === 'multi'
                      ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-cyan-500/40'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  }`}
                >
                  {t('dashboard.multi')}
                </button>
              </div>
              <button
                onClick={() => setShowFullscreen(true)}
                className="group relative px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 text-white text-sm font-bold rounded-xl hover:from-cyan-500 hover:to-purple-500 transition-all flex items-center gap-2 shadow-xl shadow-cyan-500/40 hover:shadow-cyan-500/60 hover:scale-105"
                title={t('dashboard.fullscreen')}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity rounded-xl" />
                <svg className="w-5 h-5 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
                <span className="relative z-10">{t('dashboard.fullscreen')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Chart Views */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/40 to-gray-900/40 border border-cyan-500/20 rounded-2xl p-4 shadow-2xl shadow-cyan-500/10">
          {viewMode === 'single' ? (
            /* Single Chart View */
            <div className="w-full h-[650px]">
              <KLineChartPro
                symbol={selectedSymbol}
                interval={selectedInterval}
                height="650px"
              />
            </div>
          ) : (
            /* Multi Chart View - 2x2 Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[800px]">
              <div className="h-[400px]">
                <KLineChartPro
                  symbol="BTCUSDT"
                  interval={selectedInterval}
                  height="400px"
                />
              </div>
              <div className="h-[400px]">
                <KLineChartPro
                  symbol="ETHUSDT"
                  interval={selectedInterval}
                  height="400px"
                />
              </div>
              <div className="h-[400px]">
                <KLineChartPro
                  symbol="BNBUSDT"
                  interval={selectedInterval}
                  height="400px"
                />
              </div>
              <div className="h-[400px]">
                <KLineChartPro
                  symbol="SOLUSDT"
                  interval={selectedInterval}
                  height="400px"
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer Info */}
      <footer className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 px-4 py-2">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center space-x-4">
            <span>● {t('dashboard.connected')}</span>
            <span>● {t('dashboard.realtime')}</span>
            <span>● {t('dashboard.klinechart')}</span>
          </div>
          <div>
            <span>{t('dashboard.copyright')}</span>
          </div>
        </div>
      </footer>

      {/* Fullscreen Chart Grid Modal */}
      {showFullscreen && (
        <FullscreenChartGrid
          onClose={() => setShowFullscreen(false)}
          initialSymbol={selectedSymbol}
          initialInterval={selectedInterval}
        />
      )}
    </div>
  )
}
