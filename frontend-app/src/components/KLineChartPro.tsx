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
}

interface KLineData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export default function KLineChartPro({ symbol, interval = '1h', height = 'calc(100vh-200px)' }: KLineChartProProps) {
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
  const [selectedDrawingTool, setSelectedDrawingTool] = useState<string | null>(null)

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

  const toggleIndicator = (indicatorName: string) => {
    if (!chart) return

    if (activeIndicators.includes(indicatorName)) {
      // Remove indicator - need to remove by pane id
      try {
        // For VOL, it's in a separate pane
        if (indicatorName === 'VOL') {
          const panes = chart.getPanes()
          panes.forEach((pane: any) => {
            const indicators = chart.getIndicators(pane.id)
            indicators.forEach((ind: any) => {
              if (ind.name === indicatorName) {
                chart.removeIndicator(pane.id, ind.name)
              }
            })
          })
        } else {
          // For other indicators, they're on the candle pane
          chart.removeIndicator('candle_pane', indicatorName)
        }
        setActiveIndicators(activeIndicators.filter(ind => ind !== indicatorName))
      } catch (e) {
        console.warn('Error removing indicator:', e)
      }
    } else {
      // Add indicator
      if (indicatorName === 'VOL') {
        chart.createIndicator(indicatorName, false)
      } else {
        chart.createIndicator(indicatorName, true, { id: 'candle_pane' })
      }
      setActiveIndicators([...activeIndicators, indicatorName])
    }
  }

  const removeIndicator = (indicatorName: string) => {
    if (!chart) return

    try {
      if (indicatorName === 'VOL') {
        const panes = chart.getPanes()
        panes.forEach((pane: any) => {
          const indicators = chart.getIndicators(pane.id)
          indicators.forEach((ind: any) => {
            if (ind.name === indicatorName) {
              chart.removeIndicator(pane.id, ind.name)
            }
          })
        })
      } else {
        chart.removeIndicator('candle_pane', indicatorName)
      }
      setActiveIndicators(activeIndicators.filter(ind => ind !== indicatorName))
    } catch (e) {
      console.warn('Error removing indicator:', e)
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
      // Remove all overlays from all panes
      const panes = chart.getPanes()
      panes.forEach((pane: any) => {
        chart.removeOverlay(pane.id)
      })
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
      {/* Chart Header */}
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
                        {[
                          { name: 'MA', icon: '📊', label: t('chart.indicators.ma') },
                          { name: 'EMA', icon: '📈', label: t('chart.indicators.ema') },
                          { name: 'VOL', icon: '📦', label: t('chart.indicators.vol') },
                          { name: 'MACD', icon: '🔄', label: t('chart.indicators.macd') },
                          { name: 'BOLL', icon: '🎯', label: t('chart.indicators.boll') },
                          { name: 'KDJ', icon: '⚡', label: t('chart.indicators.kdj') },
                          { name: 'RSI', icon: '📉', label: t('chart.indicators.rsi') },
                          { name: 'BIAS', icon: '⚖️', label: 'BIAS' },
                          { name: 'BRAR', icon: '🔥', label: 'BRAR' },
                          { name: 'CCI', icon: '🌊', label: 'CCI' },
                          { name: 'DMI', icon: '🎲', label: 'DMI' },
                          { name: 'CR', icon: '💎', label: 'CR' },
                          { name: 'PSY', icon: '🧠', label: 'PSY' },
                          { name: 'DMA', icon: '🔵', label: 'DMA' },
                          { name: 'TRIX', icon: '🔺', label: 'TRIX' },
                          { name: 'OBV', icon: '💹', label: 'OBV' },
                          { name: 'VR', icon: '📊', label: 'VR' },
                          { name: 'WR', icon: '⭐', label: 'Williams %R' },
                          { name: 'MTM', icon: '🚀', label: 'Momentum' },
                          { name: 'EMV', icon: '💫', label: 'EMV' },
                          { name: 'SAR', icon: '🎯', label: 'Parabolic SAR' },
                          { name: 'SMA', icon: '📐', label: 'Simple MA' },
                          { name: 'ROC', icon: '🔄', label: 'ROC' },
                          { name: 'PVT', icon: '📍', label: 'PVT' },
                          { name: 'BBI', icon: '🔷', label: 'BBI' },
                          { name: 'AO', icon: '🌟', label: 'Awesome Oscillator' },
                        ].map((indicator) => (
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
                            <span className="text-xs text-gray-500">{indicator.label}</span>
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

                      {/* Clear All Drawings Button */}
                      {selectedDrawingTool && (
                        <div className="mb-3 px-2">
                          <button
                            onClick={clearAllDrawings}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-red-500/30 to-red-600/30 border border-red-400/60 rounded-lg text-xs text-white hover:from-red-500/40 hover:to-red-600/40 transition-all font-medium"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            <span>{t('chart.clearDrawings')}</span>
                          </button>
                        </div>
                      )}

                      <div className="space-y-1 max-h-80 overflow-y-auto">
                        {[
                          { name: 'horizontalStraightLine', label: t('chart.tools.horizontal'), icon: '⎯' },
                          { name: 'verticalStraightLine', label: t('chart.tools.vertical'), icon: '⎸' },
                          { name: 'straightLine', label: t('chart.tools.trend'), icon: '⟋' },
                          { name: 'rayLine', label: t('chart.tools.ray'), icon: '→' },
                          { name: 'segment', label: t('chart.tools.segment'), icon: '—' },
                          { name: 'priceLine', label: t('chart.tools.price'), icon: '💲' },
                          { name: 'priceChannelLine', label: t('chart.tools.channel'), icon: '║' },
                          { name: 'parallelStraightLine', label: t('chart.tools.parallel'), icon: '≡' },
                          { name: 'fibonacciLine', label: t('chart.tools.fibonacci'), icon: '🔱' },
                          { name: 'rect', label: t('chart.tools.rectangle'), icon: '▭' },
                          { name: 'circle', label: t('chart.tools.circle'), icon: '○' },
                          { name: 'parallelogram', label: t('chart.tools.parallelogram'), icon: '▱' },
                          { name: 'triangle', label: t('chart.tools.triangle'), icon: '△' },
                        ].map((tool) => (
                          <button
                            key={tool.name}
                            onClick={() => activateDrawingTool(tool.name)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                              selectedDrawingTool === tool.name
                                ? 'bg-gradient-to-r from-purple-500/40 to-cyan-500/40 text-white border border-purple-400/50'
                                : 'text-gray-300 hover:bg-white/5 hover:text-purple-300'
                            }`}
                          >
                            <span className="text-base">{tool.icon}</span>
                            <span className="flex-1">{tool.label}</span>
                          </button>
                        ))}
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
