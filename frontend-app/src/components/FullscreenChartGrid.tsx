'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { XMarkIcon, Squares2X2Icon, Square2StackIcon } from '@heroicons/react/24/outline'
import { useLanguage } from '@/contexts/LanguageContext'

const KLineChartPro = dynamic(() => import('./KLineChartPro'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full bg-gray-800 rounded-lg">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  )
})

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

const intervals = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '1h', label: '1H' },
  { value: '4h', label: '4H' },
  { value: '1d', label: '1D' },
  { value: '1w', label: '1W' },
]

interface ChartConfig {
  symbol: string
  interval: string
}

interface FullscreenChartGridProps {
  onClose: () => void
  initialSymbol?: string
  initialInterval?: string
}

export default function FullscreenChartGrid({
  onClose,
  initialSymbol = 'BTCUSDT',
  initialInterval = '1h'
}: FullscreenChartGridProps) {
  const { t } = useLanguage()
  const [gridMode, setGridMode] = useState<1 | 2 | 4>(1)
  const [charts, setCharts] = useState<ChartConfig[]>([
    { symbol: initialSymbol, interval: initialInterval },
    { symbol: 'ETHUSDT', interval: initialInterval },
    { symbol: 'BNBUSDT', interval: initialInterval },
    { symbol: 'SOLUSDT', interval: initialInterval },
  ])

  // ESC key to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [onClose])

  const updateChart = (index: number, updates: Partial<ChartConfig>) => {
    setCharts(prev => {
      const newCharts = [...prev]
      newCharts[index] = { ...newCharts[index], ...updates }
      return newCharts
    })
  }

  const getChartCount = () => {
    switch(gridMode) {
      case 1: return 1
      case 2: return 2
      case 4: return 4
    }
  }

  const getGridClass = () => {
    switch(gridMode) {
      case 1: return 'grid-cols-1 grid-rows-1'
      case 2: return 'grid-cols-2 grid-rows-1'
      case 4: return 'grid-cols-2 grid-rows-2'
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col">
      {/* Top Control Bar - Reorganized Layout */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          {/* Left side: Grid controls and text */}
          <div className="flex items-center space-x-3">
            {/* Grid Mode Selector - Moved to left */}
            <div className="flex items-center space-x-2 bg-gray-700 rounded-md p-1">
              <button
                onClick={() => setGridMode(1)}
                className={`p-2 rounded transition-colors ${
                  gridMode === 1 ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-600'
                }`}
                title={t('dashboard.singleChartBtn')}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <rect x="2" y="2" width="16" height="16" rx="2" />
                </svg>
              </button>
              <button
                onClick={() => setGridMode(2)}
                className={`p-2 rounded transition-colors ${
                  gridMode === 2 ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-600'
                }`}
                title={t('dashboard.twoCharts')}
              >
                <Square2StackIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => setGridMode(4)}
                className={`p-2 rounded transition-colors ${
                  gridMode === 4 ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-gray-600'
                }`}
                title={t('dashboard.fourCharts')}
              >
                <Squares2X2Icon className="w-5 h-5" />
              </button>
            </div>

            {/* Title - Moved to left after grids */}
            <h2 className="text-lg font-bold text-white">{t('dashboard.fullscreenTitle') || 'Full Screen Charts'}</h2>
          </div>

          {/* Center: Symbol and Interval selectors side by side */}
          <div className="flex items-center space-x-3">
            {/* Symbol Selector */}
            <div className="flex items-center gap-2 backdrop-blur-xl bg-gray-700 border border-cyan-500/30 rounded-lg px-3 py-2 hover:border-cyan-400/50 transition-all">
              <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <select
                value={charts[0].symbol}
                onChange={(e) => updateChart(0, { symbol: e.target.value })}
                className="bg-transparent text-white focus:outline-none cursor-pointer font-medium text-sm"
              >
                {topSymbols.map((symbol) => (
                  <option key={symbol} value={symbol} className="bg-gray-800">
                    {symbol.replace('USDT', '/USDT')}
                  </option>
                ))}
              </select>
            </div>

            {/* Interval Selector Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400 font-medium">Interval:</span>
              <select
                value={charts[0].interval}
                onChange={(e) => {
                  const newInterval = e.target.value
                  // Apply to all charts
                  setCharts(prev => prev.map(chart => ({ ...chart, interval: newInterval })))
                }}
                className="bg-gray-700 text-white px-3 py-2 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-500 border border-gray-600 hover:border-cyan-500/50 transition-all cursor-pointer"
              >
                {intervals.map((interval) => (
                  <option key={interval.value} value={interval.value} className="bg-gray-800">
                    {interval.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right side: Close button */}
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors"
          title={t('dashboard.exitFullscreen')}
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Charts Grid */}
      <div className={`flex-1 grid ${getGridClass()} gap-3 p-3 overflow-auto`}>
        {Array.from({ length: getChartCount() }).map((_, index) => (
          <div key={index} className="bg-gray-800 rounded-lg overflow-hidden flex flex-col min-h-0 relative">
            {/* Subtle chart indicator badge in top-right corner */}
            <div className="absolute top-2 right-2 z-10 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-md px-2 py-1">
              <span className="text-xs text-gray-400 font-medium">
                {charts[index].symbol.replace('USDT', '/USDT')} • {charts[index].interval.toUpperCase()}
              </span>
            </div>

            {/* Chart Component - No header, symbol name hidden */}
            <div className="flex-1 min-h-0 overflow-hidden">
              <KLineChartPro
                symbol={charts[index].symbol}
                interval={charts[index].interval}
                height="100%"
                showSymbolName={false}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Info Bar */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-2">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center space-x-4">
            <span>● {t('dashboard.realtimeBinance')}</span>
            <span>{t('dashboard.pressEsc')}</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>{getChartCount()} {t('dashboard.chartsActive')}</span>
            <span>{t('dashboard.copyright')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
