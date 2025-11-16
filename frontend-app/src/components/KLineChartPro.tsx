'use client'

import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { init, dispose, KLineData as ChartKLineData } from 'klinecharts'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'
import websocketService from '@/lib/websocket-service'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface KLineChartProProps {
  symbol: string
  interval?: string
  height?: string
  showSymbolName?: boolean // Control if symbol name shows above chart
}

interface KLineData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface IndicatorPane {
  id: string
  name: string
  paneId: string
  isMinimized: boolean
  order: number
}

// Indicators configuration - overlay determines if it appears on main chart or separate pane
const INDICATORS_CONFIG = [
  // Overlay indicators (appear on main candle chart)
  { name: 'MA', icon: '📊', label: 'Moving Average', overlay: true, category: 'trend' },
  { name: 'EMA', icon: '📈', label: 'Exponential MA', overlay: true, category: 'trend' },
  { name: 'BOLL', icon: '🎯', label: 'Bollinger Bands', overlay: true, category: 'volatility' },
  { name: 'SAR', icon: '🎯', label: 'Parabolic SAR', overlay: true, category: 'trend' },
  { name: 'SMA', icon: '📐', label: 'Simple MA', overlay: true, category: 'trend' },
  { name: 'BBI', icon: '🔷', label: 'BBI', overlay: true, category: 'trend' },

  // Non-overlay indicators (separate panes below main chart)
  { name: 'VOL', icon: '📦', label: 'Volume', overlay: false, category: 'volume' },
  { name: 'MACD', icon: '🔄', label: 'MACD', overlay: false, category: 'momentum' },
  { name: 'RSI', icon: '📉', label: 'RSI', overlay: false, category: 'momentum' },
  { name: 'KDJ', icon: '⚡', label: 'KDJ', overlay: false, category: 'momentum' },
  { name: 'BIAS', icon: '⚖️', label: 'BIAS', overlay: false, category: 'momentum' },
  { name: 'BRAR', icon: '🔥', label: 'BRAR', overlay: false, category: 'momentum' },
  { name: 'CCI', icon: '🌊', label: 'CCI', overlay: false, category: 'momentum' },
  { name: 'DMI', icon: '🎲', label: 'DMI', overlay: false, category: 'trend' },
  { name: 'CR', icon: '💎', label: 'CR', overlay: false, category: 'momentum' },
  { name: 'PSY', icon: '🧠', label: 'PSY', overlay: false, category: 'momentum' },
  { name: 'DMA', icon: '🔵', label: 'DMA', overlay: false, category: 'trend' },
  { name: 'TRIX', icon: '🔺', label: 'TRIX', overlay: false, category: 'trend' },
  { name: 'OBV', icon: '💹', label: 'OBV', overlay: false, category: 'volume' },
  { name: 'VR', icon: '📊', label: 'VR', overlay: false, category: 'volume' },
  { name: 'WR', icon: '⭐', label: 'Williams %R', overlay: false, category: 'momentum' },
  { name: 'MTM', icon: '🚀', label: 'Momentum', overlay: false, category: 'momentum' },
  { name: 'EMV', icon: '💫', label: 'EMV', overlay: false, category: 'volume' },
  { name: 'ROC', icon: '🔄', label: 'ROC', overlay: false, category: 'momentum' },
  { name: 'PVT', icon: '📍', label: 'PVT', overlay: false, category: 'volume' },
  { name: 'AO', icon: '🌟', label: 'Awesome Oscillator', overlay: false, category: 'momentum' },
]

export default function KLineChartPro({ symbol, interval = '1h', height = 'calc(100vh-200px)', showSymbolName = true }: KLineChartProProps) {
  const { t } = useLanguage()
  const chartRef = useRef<HTMLDivElement>(null)
  const unsubscribeRef = useRef<(() => void) | null>(null)
  const [chart, setChart] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPrice, setCurrentPrice] = useState<number | null>(null)
  const [priceChange24h, setPriceChange24h] = useState<number | null>(null)
  const [showIndicators, setShowIndicators] = useState(false)
  const [showDrawingTools, setShowDrawingTools] = useState(false)
  const [activeIndicators, setActiveIndicators] = useState<string[]>(['MA', 'VOL'])
  const [indicatorPanes, setIndicatorPanes] = useState<IndicatorPane[]>([])
  const [selectedDrawingTool, setSelectedDrawingTool] = useState<string | null>(null)
  const [panePositions, setPanePositions] = useState<{ [key: string]: { top: number; height: number } }>({})

  // Initialize chart
  useEffect(() => {
    const initChart = async () => {
      try {
        setIsLoading(true)

        if (!chartRef.current) return

        // Create chart instance with enhanced configuration and two separate panes
        const chartInstance = init(chartRef.current, {
          styles: {
            grid: {
              show: true,
              horizontal: {
                show: true,
                color: '#1f2937'
              },
              vertical: {
                show: true,
                color: '#1f2937'
              }
            },
            candle: {
              bar: {
                upColor: '#26a69a',
                downColor: '#ef5350',
                upBorderColor: '#26a69a',
                downBorderColor: '#ef5350',
                upWickColor: '#26a69a',
                downWickColor: '#ef5350'
              },
              priceMark: {
                show: true,
                high: {
                  show: true,
                  color: '#26a69a'
                },
                low: {
                  show: true,
                  color: '#ef5350'
                }
              }
            },
            indicator: {
              bars: [
                {
                  upColor: '#26a69a',
                  downColor: '#ef5350',
                  noChangeColor: '#888888'
                }
              ]
            },
            xAxis: {
              axisLine: {
                show: true,
                color: '#374151'
              },
              tickLine: {
                show: true,
                color: '#374151'
              },
              tickText: {
                show: true,
                color: '#D1D5DB',
                size: 12,
                weight: 'normal'
              }
            },
            yAxis: {
              axisLine: {
                show: true,
                color: '#374151'
              },
              tickLine: {
                show: true,
                color: '#374151'
              },
              tickText: {
                show: true,
                color: '#D1D5DB',
                size: 12,
                weight: 'normal'
              }
            },
            crosshair: {
              show: true,
              horizontal: {
                show: true,
                line: {
                  color: '#06b6d4'
                },
                text: {
                  show: true,
                  color: '#FFFFFF',
                  backgroundColor: '#06b6d4',
                  size: 12,
                  paddingLeft: 4,
                  paddingRight: 4,
                  paddingTop: 4,
                  paddingBottom: 4,
                  borderRadius: 4
                }
              },
              vertical: {
                show: true,
                line: {
                  color: '#06b6d4'
                },
                text: {
                  show: true,
                  color: '#FFFFFF',
                  backgroundColor: '#06b6d4',
                  size: 12,
                  paddingLeft: 4,
                  paddingRight: 4,
                  paddingTop: 4,
                  paddingBottom: 4,
                  borderRadius: 4
                }
              }
            }
          }
        })

        // Create MA indicator on main candle pane (overlay on candles)
        chartInstance?.createIndicator('MA', true, { id: 'candle_pane' })

        // Create volume indicator in a completely separate pane with independent navigation
        // By NOT specifying an id, KLineChart creates a new independent pane
        chartInstance?.createIndicator('VOL', false)

        // Prevent navigating to empty areas
        chartInstance?.setScrollEnabled(true)
        chartInstance?.setZoomEnabled(true)

        setChart(chartInstance)
        setIsLoading(false)

        return () => {
          dispose(chartRef.current!)
        }
      } catch (error) {
        console.error('Error initializing chart:', error)
        setError('Failed to initialize chart')
        setIsLoading(false)
      }
    }

    initChart()
  }, [])

  // Fetch historical data and setup WebSocket
  useEffect(() => {
    if (!chart) return

    const fetchData = async () => {
      try {
        // Fetch historical klines
        const response = await axios.get(`${API_URL}/binance/klines`, {
          params: {
            symbol,
            interval,
            limit: 500,
          },
        })

        const klineData: KLineData[] = response.data

        if (klineData && klineData.length > 0) {
          // Convert to chart format
          const chartData: ChartKLineData[] = klineData.map(k => ({
            timestamp: k.time,
            open: k.open,
            high: k.high,
            low: k.low,
            close: k.close,
            volume: k.volume,
          }))

          // Apply data to chart
          chart.applyNewData(chartData)

          // Set current price
          const lastCandle = klineData[klineData.length - 1]
          setCurrentPrice(lastCandle.close)

          // Focus on recent candles with proper proportions
          setTimeout(() => {
            // Set optimal bar spacing to ensure candles are at least 30px visible
            // This prevents "squeezed" candles and ensures proper proportions
            try {
              // Set bar space for proper candle width (18px provides good visibility)
              chart.setBarSpace(18)

              // Set right space to ensure latest candles are visible and not cut off
              if (typeof chart.setOffsetRightDistance === 'function') {
                chart.setOffsetRightDistance(150)
              }

              // Set left space to ensure first candles are not cut off
              if (typeof chart.setOffsetLeftDistance === 'function') {
                chart.setOffsetLeftDistance(50)
              }

              // Set price range to ensure candles don't touch top/bottom borders
              const styles = chart.getStyles()
              if (styles) {
                chart.setStyles({
                  candle: {
                    ...styles.candle,
                    margin: {
                      top: 0.15,    // 15% top margin
                      bottom: 0.1   // 10% bottom margin
                    }
                  }
                })
              }

              // Scroll to show most recent data
              chart.scrollToRealTime()
            } catch (e) {
              console.warn('Error setting chart properties:', e)
            }
          }, 150)
        }

        // Fetch 24h price change from aggregator
        try {
          const priceResponse = await axios.get(`${API_URL}/market/price`, {
            params: {
              symbol: symbol.replace('USDT', ''),
            },
          })

          if (priceResponse.data.sources) {
            const source = priceResponse.data.sources.find((s: any) => s.change24h)
            if (source) {
              setPriceChange24h(source.change24h)
            }
          }
        } catch (err) {
          console.error('Error fetching price change:', err)
        }
      } catch (error) {
        console.error('Error fetching historical data:', error)
        setError('Failed to load chart data')
      }
    }

    fetchData()

    // Setup WebSocket subscription using shared service
    unsubscribeRef.current = websocketService.subscribe(
      symbol,
      interval,
      (data: any) => {
        if (chart && data && data.symbol === symbol && data.interval === interval) {
          const chartData: ChartKLineData = {
            timestamp: data.time,
            open: data.open,
            high: data.high,
            low: data.low,
            close: data.close,
            volume: data.volume,
          }
          chart.updateData(chartData)
          setCurrentPrice(data.close)
        }
      }
    )

    return () => {
      // Unsubscribe when component unmounts or dependencies change
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
        unsubscribeRef.current = null
      }
    }
  }, [chart, symbol, interval])

  // Track pane positions for overlay controls
  useEffect(() => {
    if (!chart || !chartRef.current || indicatorPanes.length === 0) return

    const updatePanePositions = () => {
      const panes = chart.getPanes()
      const chartRect = chartRef.current?.getBoundingClientRect()
      if (!chartRect) return

      const newPositions: { [key: string]: { top: number; height: number } } = {}

      panes.forEach((pane: any, index: number) => {
        // Skip the main candle pane (index 0)
        if (index === 0) return

        // Find corresponding indicator pane
        const indicators = chart.getIndicators(pane.id)
        if (indicators.length > 0) {
          const indicatorName = indicators[0].name
          const matchingPane = indicatorPanes.find(p => p.name === indicatorName)

          if (matchingPane) {
            // Calculate position relative to chart container
            const paneElement = chartRef.current?.querySelector(`canvas[data-pane-id="${pane.id}"]`)
            if (paneElement) {
              const rect = paneElement.getBoundingClientRect()
              newPositions[matchingPane.id] = {
                top: rect.top - chartRect.top,
                height: rect.height
              }
            } else {
              // Fallback: estimate position based on pane index
              const estimatedTop = index * 150 // Approximate pane height
              newPositions[matchingPane.id] = {
                top: estimatedTop,
                height: 120
              }
            }
          }
        }
      })

      setPanePositions(newPositions)
    }

    // Update initially
    updatePanePositions()

    // Update on resize
    const handleResize = () => updatePanePositions()
    window.addEventListener('resize', handleResize)

    // Update periodically (in case panes are resized)
    const interval = setInterval(updatePanePositions, 1000)

    return () => {
      window.removeEventListener('resize', handleResize)
      clearInterval(interval)
    }
  }, [chart, indicatorPanes])

  const toggleIndicator = (indicatorName: string) => {
    if (!chart) return

    const indicatorConfig = INDICATORS_CONFIG.find(ind => ind.name === indicatorName)
    if (!indicatorConfig) return

    if (activeIndicators.includes(indicatorName)) {
      // Remove indicator
      removeIndicator(indicatorName)
    } else {
      // Add indicator
      if (indicatorConfig.overlay) {
        // Overlay indicators go on main candle pane
        chart.createIndicator(indicatorName, true, { id: 'candle_pane' })
      } else {
        // Non-overlay indicators get their own separate pane
        const paneId = chart.createIndicator(indicatorName, false)

        // Track the pane for management
        const newPane: IndicatorPane = {
          id: `pane_${indicatorName}_${Date.now()}`,
          name: indicatorName,
          paneId: paneId || indicatorName,
          isMinimized: false,
          order: indicatorPanes.length
        }
        setIndicatorPanes([...indicatorPanes, newPane])
      }
      setActiveIndicators([...activeIndicators, indicatorName])
    }
  }

  const removeIndicator = (indicatorName: string) => {
    if (!chart) return

    const indicatorConfig = INDICATORS_CONFIG.find(ind => ind.name === indicatorName)
    if (!indicatorConfig) return

    try {
      if (indicatorConfig.overlay) {
        // Remove from candle pane
        chart.removeIndicator('candle_pane', indicatorName)
      } else {
        // Find and remove the pane
        const pane = indicatorPanes.find(p => p.name === indicatorName)
        if (pane) {
          // Remove the indicator which will also remove the pane
          const panes = chart.getPanes()
          panes.forEach((chartPane: any) => {
            const indicators = chart.getIndicators(chartPane.id)
            indicators.forEach((ind: any) => {
              if (ind.name === indicatorName) {
                chart.removeIndicator(chartPane.id, ind.name)
              }
            })
          })

          // Update panes state
          setIndicatorPanes(indicatorPanes.filter(p => p.name !== indicatorName))
        }
      }
      setActiveIndicators(activeIndicators.filter(ind => ind !== indicatorName))
    } catch (e) {
      console.warn('Error removing indicator:', e)
    }
  }

  const minimizePane = (indicatorName: string) => {
    setIndicatorPanes(panes =>
      panes.map(p =>
        p.name === indicatorName ? { ...p, isMinimized: !p.isMinimized } : p
      )
    )

    // Adjust pane height in chart
    const pane = indicatorPanes.find(p => p.name === indicatorName)
    if (pane && chart) {
      try {
        const panes = chart.getPanes()
        const targetPane = panes.find((p: any) => {
          const indicators = chart.getIndicators(p.id)
          return indicators.some((ind: any) => ind.name === indicatorName)
        })

        if (targetPane) {
          // Set height: minimized = 50px, normal = auto
          const newHeight = !pane.isMinimized ? 50 : 'auto'
          chart.setPaneOptions({ id: targetPane.id, height: newHeight })
        }
      } catch (e) {
        console.warn('Error minimizing pane:', e)
      }
    }
  }

  const movePaneUp = (indicatorName: string) => {
    const index = indicatorPanes.findIndex(p => p.name === indicatorName)
    if (index > 0) {
      const newPanes = [...indicatorPanes]
      const temp = newPanes[index]
      newPanes[index] = newPanes[index - 1]
      newPanes[index - 1] = temp

      // Update orders
      newPanes.forEach((pane, idx) => {
        pane.order = idx
      })

      setIndicatorPanes(newPanes)

      // Reorder in chart (would need to recreate indicators in new order)
      // This is complex with KLineCharts, so we'll just update visual order
    }
  }

  const movePaneDown = (indicatorName: string) => {
    const index = indicatorPanes.findIndex(p => p.name === indicatorName)
    if (index < indicatorPanes.length - 1) {
      const newPanes = [...indicatorPanes]
      const temp = newPanes[index]
      newPanes[index] = newPanes[index + 1]
      newPanes[index + 1] = temp

      // Update orders
      newPanes.forEach((pane, idx) => {
        pane.order = idx
      })

      setIndicatorPanes(newPanes)
    }
  }

  const activateDrawingTool = (toolName: string) => {
    if (!chart) return
    setSelectedDrawingTool(toolName)
    chart.createOverlay(toolName)
    // Keep dropdown open for multiple tool usage
  }

  const clearAllDrawings = () => {
    if (!chart) return
    try {
      // Remove all overlays (call without parameters to remove all)
      chart.removeOverlay()
      setSelectedDrawingTool(null)
    } catch (e) {
      console.warn('Error clearing drawings:', e)
    }
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-800 rounded-lg">
        <div className="text-center">
          <div className="text-red-500 text-lg mb-2">⚠️ {error}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
          >
            {t('dashboard.reload')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full bg-gray-800 rounded-lg overflow-hidden flex flex-col">
      {/* Chart Header - Conditionally show symbol name */}
      {showSymbolName && (
        <div className="bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-6">
            <h2 className="text-xl font-bold text-white">{symbol}</h2>
            {currentPrice && (
              <div className="flex items-center space-x-4">
                <span className="text-2xl font-semibold text-white">
                  ${currentPrice.toFixed(2)}
                </span>
                {priceChange24h !== null && (
                  <span
                    className={`text-sm font-medium px-2 py-1 rounded ${
                      priceChange24h >= 0
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {priceChange24h >= 0 ? '+' : ''}
                    {priceChange24h.toFixed(2)}%
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <span className="px-2 py-1 bg-gray-700 rounded">{t('dashboard.interval')}: {interval}</span>
            <span className="px-2 py-1 bg-green-900/30 text-green-400 rounded">● {t('dashboard.live')}</span>
          </div>
        </div>
      )}

      {/* Chart Container */}
      <div className="relative flex-1 min-h-0">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800 z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <div className="text-gray-400">{t('dashboard.loading')}</div>
            </div>
          </div>
        )}
        <div ref={chartRef} className="w-full h-full" />

        {/* Windows-style Pane Controls Overlay */}
        {indicatorPanes.map((pane) => {
          const position = panePositions[pane.id]
          if (!position) return null

          const config = INDICATORS_CONFIG.find(ind => ind.name === pane.name)

          return (
            <div
              key={pane.id}
              className="absolute left-0 right-0 pointer-events-none z-30"
              style={{
                top: `${position.top}px`,
                height: '24px', // Title bar height
              }}
            >
              {/* Windows-style Title Bar */}
              <div className="flex items-center justify-between h-full px-2 pointer-events-auto backdrop-blur-md bg-gradient-to-r from-gray-800/90 to-gray-900/90 border-b border-cyan-500/30 shadow-lg">
                {/* Left: Icon and Title */}
                <div className="flex items-center gap-2">
                  <span className="text-sm">{config?.icon || '📊'}</span>
                  <span className="text-xs font-semibold text-cyan-300">{pane.name}</span>
                </div>

                {/* Right: Window Controls */}
                <div className="flex items-center gap-1">
                  {/* Minimize Button */}
                  <button
                    onClick={() => minimizePane(pane.name)}
                    className="group w-6 h-5 flex items-center justify-center hover:bg-cyan-500/20 transition-colors rounded"
                    title={pane.isMinimized ? 'Maximize' : 'Minimize'}
                  >
                    <span className="text-cyan-300 text-lg leading-none group-hover:text-cyan-200">
                      {pane.isMinimized ? '□' : '─'}
                    </span>
                  </button>

                  {/* Close Button */}
                  <button
                    onClick={() => removeIndicator(pane.name)}
                    className="group w-6 h-5 flex items-center justify-center hover:bg-red-500/30 transition-colors rounded"
                    title="Close"
                  >
                    <span className="text-gray-300 text-base leading-none group-hover:text-red-300">✕</span>
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {/* Floating Tool Bubbles */}
        {!isLoading && (
          <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
            {/* Indicators Bubble */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowIndicators(!showIndicators)
                  setShowDrawingTools(false)
                }}
                className="group relative backdrop-blur-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-400/40 rounded-xl p-3 hover:from-cyan-500/30 hover:to-purple-500/30 transition-all shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40"
                title="Indicators"
              >
                <svg className="w-5 h-5 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </button>

              {/* Indicators Dropdown */}
              <AnimatePresence>
                {showIndicators && (
                  <motion.div
                    initial={{ opacity: 0, x: -10, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-full ml-2 top-0 w-72 backdrop-blur-3xl bg-gray-900 border border-cyan-500/50 rounded-2xl shadow-2xl shadow-cyan-500/60 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20" />
                    <div className="relative p-3">
                      <div className="flex items-center justify-between mb-3 px-2">
                        <div className="text-xs font-bold text-cyan-300">{t('chart.indicators')}</div>
                        <button
                          onClick={() => setShowIndicators(false)}
                          className="text-gray-400 hover:text-cyan-300 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Active Indicators - Show X buttons to remove */}
                      {activeIndicators.length > 0 && (
                        <div className="mb-3 px-2">
                          <div className="text-[10px] font-semibold text-gray-400 mb-2 uppercase tracking-wider">{t('chart.active')}</div>
                          <div className="flex flex-wrap gap-1">
                            {activeIndicators.map((ind) => (
                              <button
                                key={`active-${ind}`}
                                onClick={() => removeIndicator(ind)}
                                className="group flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/40 rounded-md text-xs text-white hover:from-red-500/30 hover:to-red-600/30 hover:border-red-400/60 transition-all"
                              >
                                <span className="font-medium">{ind}</span>
                                <svg className="w-3 h-3 text-cyan-300 group-hover:text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-1 max-h-80 overflow-y-auto">
                        {INDICATORS_CONFIG.map((indicator) => (
                          <button
                            key={indicator.name}
                            onClick={() => toggleIndicator(indicator.name)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                              activeIndicators.includes(indicator.name)
                                ? 'bg-gradient-to-r from-cyan-500/40 to-purple-500/40 text-white border border-cyan-400/50'
                                : 'text-gray-300 hover:bg-white/5 hover:text-cyan-300'
                            }`}
                          >
                            <span className="text-base">{indicator.icon}</span>
                            <span className="flex-1">{indicator.name}</span>
                            <span className="text-[10px] text-gray-500">
                              {indicator.overlay ? '📌' : '📊'} {indicator.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Drawing Tools Bubble */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowDrawingTools(!showDrawingTools)
                  setShowIndicators(false)
                }}
                className="group relative backdrop-blur-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-400/40 rounded-xl p-3 hover:from-purple-500/30 hover:to-cyan-500/30 transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40"
                title="Drawing Tools"
              >
                <svg className="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>

              {/* Drawing Tools Dropdown */}
              <AnimatePresence>
                {showDrawingTools && (
                  <motion.div
                    initial={{ opacity: 0, x: -10, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-full ml-2 top-0 w-72 backdrop-blur-3xl bg-gray-900 border border-purple-500/50 rounded-2xl shadow-2xl shadow-purple-500/60 overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-cyan-500/20" />
                    <div className="relative p-3">
                      <div className="flex items-center justify-between mb-3 px-2">
                        <div className="text-xs font-bold text-purple-300">{t('chart.tools')}</div>
                        <button
                          onClick={() => setShowDrawingTools(false)}
                          className="text-gray-400 hover:text-purple-300 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Clear All Drawings Button - Always visible when tools menu is open */}
                      <div className="mb-3 px-2">
                        <button
                          onClick={clearAllDrawings}
                          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-400/40 rounded-lg text-xs text-red-300 hover:from-red-500/30 hover:to-red-600/30 hover:border-red-400/60 hover:text-red-200 transition-all font-medium shadow-lg"
                          title="Remove all drawings from chart"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          <span>{t('chart.clearDrawings')}</span>
                        </button>
                      </div>

                      <div className="max-h-96 overflow-y-auto custom-scrollbar px-2">
                        {/* Lines Category */}
                        <div className="mb-4">
                          <div className="text-[10px] font-bold text-cyan-400 mb-2.5 px-1 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="text-sm">📏</span>
                            <span>Lines & Channels</span>
                          </div>
                          <div className="space-y-0.5">
                            {[
                              { name: 'horizontalStraightLine', label: t('chart.tools.horizontal'), icon: '⎯' },
                              { name: 'verticalStraightLine', label: t('chart.tools.vertical'), icon: '⎸' },
                              { name: 'straightLine', label: t('chart.tools.trend'), icon: '⟋' },
                              { name: 'rayLine', label: t('chart.tools.ray'), icon: '→' },
                              { name: 'segment', label: t('chart.tools.segment'), icon: '—' },
                              { name: 'horizontalRayLine', label: 'Horizontal Ray', icon: '⇢' },
                              { name: 'horizontalSegment', label: 'Horizontal Segment', icon: '⊣' },
                              { name: 'verticalRayLine', label: 'Vertical Ray', icon: '⇣' },
                              { name: 'verticalSegment', label: 'Vertical Segment', icon: '⊥' },
                              { name: 'arrow', label: 'Arrow', icon: '➜' },
                              { name: 'priceLine', label: t('chart.tools.price'), icon: '💲' },
                              { name: 'priceChannelLine', label: t('chart.tools.channel'), icon: '║' },
                              { name: 'parallelStraightLine', label: t('chart.tools.parallel'), icon: '≡' },
                            ].map((tool) => (
                              <button
                                key={tool.name}
                                onClick={() => activateDrawingTool(tool.name)}
                                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-2.5 ${
                                  selectedDrawingTool === tool.name
                                    ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-white border border-cyan-400/50 shadow-md shadow-cyan-500/20'
                                    : 'text-gray-300 hover:bg-gray-700/40 hover:text-cyan-300 border border-transparent'
                                }`}
                                title={tool.label}
                              >
                                <span className="text-base w-5 text-center">{tool.icon}</span>
                                <span className="flex-1 truncate">{tool.label}</span>
                                {selectedDrawingTool === tool.name && (
                                  <span className="text-cyan-400 text-[10px]">●</span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Fibonacci Category */}
                        <div className="mb-4">
                          <div className="text-[10px] font-bold text-purple-400 mb-2.5 px-1 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="text-sm">🔱</span>
                            <span>Fibonacci & Gann</span>
                          </div>
                          <div className="space-y-0.5">
                            {[
                              { name: 'fibonacciLine', label: t('chart.tools.fibonacci'), icon: '🔱' },
                              { name: 'fibonacciSegment', label: 'Fib Segment', icon: '📊' },
                              { name: 'fibonacciCircle', label: 'Fib Circle', icon: '⭕' },
                              { name: 'fibonacciSpiral', label: 'Fib Spiral', icon: '🌀' },
                              { name: 'fibonacciSpeedResistanceFan', label: 'Fib Speed Fan', icon: '📐' },
                              { name: 'fibonacciExtension', label: 'Fib Extension', icon: '↗️' },
                              { name: 'gannBox', label: 'Gann Box', icon: '📦' },
                            ].map((tool) => (
                              <button
                                key={tool.name}
                                onClick={() => activateDrawingTool(tool.name)}
                                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-2.5 ${
                                  selectedDrawingTool === tool.name
                                    ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-white border border-cyan-400/50 shadow-md shadow-cyan-500/20'
                                    : 'text-gray-300 hover:bg-gray-700/40 hover:text-cyan-300 border border-transparent'
                                }`}
                                title={tool.label}
                              >
                                <span className="text-base w-5 text-center">{tool.icon}</span>
                                <span className="flex-1 truncate">{tool.label}</span>
                                {selectedDrawingTool === tool.name && (
                                  <span className="text-cyan-400 text-[10px]">●</span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Shapes Category */}
                        <div className="mb-4">
                          <div className="text-[10px] font-bold text-green-400 mb-2.5 px-1 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="text-sm">◼️</span>
                            <span>Shapes</span>
                          </div>
                          <div className="space-y-0.5">
                            {[
                              { name: 'rect', label: t('chart.tools.rectangle'), icon: '▭' },
                              { name: 'circle', label: t('chart.tools.circle'), icon: '○' },
                              { name: 'parallelogram', label: t('chart.tools.parallelogram'), icon: '▱' },
                              { name: 'triangle', label: t('chart.tools.triangle'), icon: '△' },
                            ].map((tool) => (
                              <button
                                key={tool.name}
                                onClick={() => activateDrawingTool(tool.name)}
                                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-2.5 ${
                                  selectedDrawingTool === tool.name
                                    ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-white border border-cyan-400/50 shadow-md shadow-cyan-500/20'
                                    : 'text-gray-300 hover:bg-gray-700/40 hover:text-cyan-300 border border-transparent'
                                }`}
                                title={tool.label}
                              >
                                <span className="text-base w-5 text-center">{tool.icon}</span>
                                <span className="flex-1 truncate">{tool.label}</span>
                                {selectedDrawingTool === tool.name && (
                                  <span className="text-cyan-400 text-[10px]">●</span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Elliott Waves Category */}
                        <div className="mb-4">
                          <div className="text-[10px] font-bold text-orange-400 mb-2.5 px-1 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="text-sm">〰️</span>
                            <span>Elliott Waves</span>
                          </div>
                          <div className="space-y-0.5">
                            {[
                              { name: 'xabcd', label: 'XABCD Pattern', icon: '🔷' },
                              { name: 'abcd', label: 'ABCD Pattern', icon: '🔶' },
                              { name: 'threeWaves', label: 'Elliott 3 Waves', icon: '〜' },
                              { name: 'fiveWaves', label: 'Elliott 5 Waves', icon: '≈' },
                              { name: 'eightWaves', label: 'Elliott 8 Waves', icon: '∿' },
                            ].map((tool) => (
                              <button
                                key={tool.name}
                                onClick={() => activateDrawingTool(tool.name)}
                                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 flex items-center gap-2.5 ${
                                  selectedDrawingTool === tool.name
                                    ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-white border border-cyan-400/50 shadow-md shadow-cyan-500/20'
                                    : 'text-gray-300 hover:bg-gray-700/40 hover:text-cyan-300 border border-transparent'
                                }`}
                                title={tool.label}
                              >
                                <span className="text-base w-5 text-center">{tool.icon}</span>
                                <span className="flex-1 truncate">{tool.label}</span>
                                {selectedDrawingTool === tool.name && (
                                  <span className="text-cyan-400 text-[10px]">●</span>
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
