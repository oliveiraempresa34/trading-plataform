'use client'

import { useEffect, useRef, useState } from 'react'
import { init, dispose } from 'klinecharts'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface ChartEditorFullscreenProps {
  onSave: (chartData: any) => void
  token: string
}

const topSymbols = [
  'BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'ADAUSDT',
  'DOTUSDT', 'MATICUSDT', 'AVAXUSDT', 'LINKUSDT', 'UNIUSDT',
  'XRPUSDT', 'DOGEUSDT', 'SHIBUSDT', 'LTCUSDT', 'TRXUSDT'
]

const intervals = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '30m', label: '30m' },
  { value: '1h', label: '1H' },
  { value: '4h', label: '4H' },
  { value: '1d', label: '1D' },
  { value: '1w', label: '1W' },
]

const drawingTools = [
  { name: 'simpleAnnotation', label: 'Text', icon: 'T' },
  { name: 'simpleTag', label: 'Tag', icon: '🏷️' },
  { name: 'horizontalStraightLine', label: 'H-Line', icon: '━' },
  { name: 'verticalStraightLine', label: 'V-Line', icon: '┃' },
  { name: 'straightLine', label: 'Trend', icon: '/' },
  { name: 'rayLine', label: 'Ray', icon: '→' },
  { name: 'segment', label: 'Segment', icon: '—' },
  { name: 'priceLine', label: 'Price', icon: '📏' },
  { name: 'priceChannelLine', label: 'Channel', icon: '📐' },
  { name: 'parallelStraightLine', label: 'Parallel', icon: '‖' },
  { name: 'fibonacciLine', label: 'Fibonacci', icon: '𝛗' },
]

const patterns = [
  'DOUBLE_TOP', 'DOUBLE_BOTTOM', 'HEAD_AND_SHOULDERS', 'INVERSE_HEAD_SHOULDERS',
  'RISING_WEDGE', 'FALLING_WEDGE', 'SYMMETRIC_TRIANGLE', 'ASCENDING_TRIANGLE',
  'DESCENDING_TRIANGLE', 'SUPPORT_LEVEL', 'RESISTANCE_LEVEL', 'BREAKOUT',
  'CUP_AND_HANDLE', 'FLAG', 'PENNANT', 'ASCENDING_CHANNEL', 'DESCENDING_CHANNEL'
]

export default function ChartEditorFullscreen({ onSave, token }: ChartEditorFullscreenProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const [chart, setChart] = useState<any>(null)
  const [symbol, setSymbol] = useState('BTCUSDT')
  const [timeframe, setTimeframe] = useState('1h')
  const [currentTool, setCurrentTool] = useState<string>('straightLine')
  const [isLoading, setIsLoading] = useState(false)
  const [showPublishForm, setShowPublishForm] = useState(false)
  const [drawingCount, setDrawingCount] = useState(0)

  // Store drawings per symbol
  const drawingsPerSymbol = useRef<Map<string, any[]>>(new Map())

  // Track overlays manually since getOverlayById() doesn't work reliably
  const currentOverlays = useRef<any[]>([])

  // Form fields
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [pattern, setPattern] = useState('')
  const [signalType, setSignalType] = useState('BULLISH')
  const [analysis, setAnalysis] = useState('')
  const [targetPrice, setTargetPrice] = useState('')
  const [stopLoss, setStopLoss] = useState('')
  const [showOnDashboard, setShowOnDashboard] = useState(true)
  const [isPinned, setIsPinned] = useState(false)

  // Load saved overlays when switching symbols
  useEffect(() => {
    if (!chart) return

    // Clear current overlays
    currentOverlays.current = []

    // Load saved overlays for this symbol
    const savedOverlays = drawingsPerSymbol.current.get(symbol) || []
    if (savedOverlays.length > 0) {
      console.log('🔄 Loading', savedOverlays.length, 'saved overlays for', symbol)
      currentOverlays.current = savedOverlays
      setDrawingCount(savedOverlays.length)
    } else {
      setDrawingCount(0)
    }
  }, [chart, symbol])

  // Initialize chart with proper configuration
  useEffect(() => {
    if (!chartRef.current) return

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
              color: '#26a69a',
              textSize: 10
            },
            low: {
              show: true,
              color: '#ef5350',
              textSize: 10
            },
            last: {
              show: true,
              upColor: '#26a69a',
              downColor: '#ef5350',
              noChangeColor: '#888888',
              line: {
                show: true,
                size: 1
              },
              text: {
                show: true,
                size: 12,
                paddingLeft: 4,
                paddingTop: 4,
                paddingRight: 4,
                paddingBottom: 4,
                color: '#FFFFFF',
                borderRadius: 2
              }
            }
          },
          tooltip: {
            text: {
              size: 12,
              family: 'Helvetica Neue',
              weight: 'normal',
              color: '#D1D5DB',
              marginLeft: 8,
              marginTop: 6,
              marginRight: 8,
              marginBottom: 0
            }
          }
        },
        indicator: {
          lastValueMark: {
            show: true,
            text: {
              show: true,
              size: 12,
              paddingLeft: 4,
              paddingTop: 4,
              paddingRight: 4,
              paddingBottom: 4,
              color: '#FFFFFF',
              borderRadius: 2
            }
          },
          tooltip: {
            text: {
              size: 12,
              family: 'Helvetica Neue',
              weight: 'normal',
              color: '#D1D5DB',
              marginTop: 6,
              marginRight: 8,
              marginBottom: 0,
              marginLeft: 8
            }
          }
        },
        xAxis: {
          show: true,
          size: 'auto',
          axisLine: {
            show: true,
            color: '#374151',
            size: 1
          },
          tickLine: {
            show: true,
            length: 3,
            color: '#374151',
            size: 1
          },
          tickText: {
            show: true,
            color: '#D1D5DB',
            size: 12,
            weight: 'bold',
            family: 'Helvetica Neue',
            marginStart: 4,
            marginEnd: 4
          }
        },
        yAxis: {
          axisLine: {
            show: true,
            color: '#374151'
          },
          tickText: {
            show: true,
            color: '#D1D5DB',
            size: 12
          }
        },
        crosshair: {
          show: true,
          horizontal: {
            show: true,
            line: {
              show: true,
              dashedValue: [4, 2],
              size: 1,
              color: '#06b6d4'
            },
            text: {
              show: true,
              color: '#FFFFFF',
              size: 12,
              family: 'Helvetica Neue',
              weight: 'bold',
              paddingLeft: 6,
              paddingRight: 6,
              paddingTop: 4,
              paddingBottom: 4,
              borderSize: 1,
              borderColor: '#06b6d4',
              borderRadius: 4,
              backgroundColor: '#06b6d4'
            }
          },
          vertical: {
            show: true,
            line: {
              show: true,
              dashedValue: [4, 2],
              size: 1,
              color: '#06b6d4'
            },
            text: {
              show: true,
              color: '#FFFFFF',
              size: 12,
              family: 'Helvetica Neue',
              weight: 'bold',
              paddingLeft: 6,
              paddingRight: 6,
              paddingTop: 4,
              paddingBottom: 4,
              borderSize: 1,
              borderColor: '#06b6d4',
              borderRadius: 4,
              backgroundColor: '#06b6d4'
            }
          }
        },
        separator: {
          size: 2,
          color: '#1f2937',
          fill: true,
          activeBackgroundColor: 'rgba(31, 41, 55, 0.6)'
        }
      }
    })

    if (!chartInstance) return

    // Create MA indicator on main candle pane (overlay)
    chartInstance.createIndicator('MA', true, { id: 'candle_pane' })

    // Create volume indicator in separate bottom pane
    chartInstance.createIndicator('VOL', false, { id: 'volume_pane', height: 120 })

    chartInstance.setScrollEnabled(true)
    chartInstance.setZoomEnabled(true)

    setChart(chartInstance)

    return () => {
      dispose(chartRef.current!)
    }
  }, [])

  // Save current symbol's drawings before switching
  const saveCurrentSymbolDrawings = () => {
    if (!chart) return

    console.log('💾 saveCurrentSymbolDrawings called for symbol:', symbol)
    const overlays = chart.getOverlayById()
    console.log('💾 getOverlayById() returned:', overlays)
    console.log('💾 overlays type:', typeof overlays)
    console.log('💾 overlays is object:', overlays && typeof overlays === 'object')

    if (overlays) {
      const overlayData = Object.values(overlays).map((overlay: any) => ({
        id: overlay.id,
        name: overlay.name,
        points: overlay.points,
        styles: overlay.styles,
        lock: overlay.lock,
        visible: overlay.visible,
        zLevel: overlay.zLevel,
        extendData: overlay.extendData
      }))

      console.log('💾 Saving', overlayData.length, 'overlays for symbol', symbol)
      console.log('💾 Overlay data:', overlayData)
      drawingsPerSymbol.current.set(symbol, overlayData)
      console.log('💾 drawingsPerSymbol now has', drawingsPerSymbol.current.size, 'symbols')
    } else {
      console.log('⚠️ No overlays to save!')
    }
  }

  // Load saved drawings for current symbol
  const loadCurrentSymbolDrawings = () => {
    if (!chart) return

    // Clear all current drawings first
    chart.removeOverlay()

    // Load drawings for this symbol if they exist
    const savedDrawings = drawingsPerSymbol.current.get(symbol)
    if (savedDrawings && savedDrawings.length > 0) {
      savedDrawings.forEach((overlay: any) => {
        try {
          chart.createOverlay({
            name: overlay.name,
            id: overlay.id,
            points: overlay.points,
            styles: overlay.styles,
            ...overlay
          })
        } catch (e) {
          console.warn('Could not restore overlay:', e)
        }
      })
    }

    updateDrawingCount()
  }

  // Load market data when symbol/timeframe changes
  useEffect(() => {
    if (!chart) return

    // Save current symbol's drawings before switching
    saveCurrentSymbolDrawings()

    loadMarketData()
  }, [chart, symbol, timeframe])

  const loadMarketData = async () => {
    if (!chart) return

    setIsLoading(true)
    try {
      const response = await axios.get(`${API_URL}/binance/klines`, {
        params: { symbol, interval: timeframe, limit: 500 }
      })

      const klineData = response.data.map((k: any) => ({
        timestamp: k.time,
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
        volume: k.volume
      }))

      chart.applyNewData(klineData)

      // Load drawings for this symbol
      setTimeout(() => {
        loadCurrentSymbolDrawings()

        // Auto-zoom to fit all candles nicely
        chart.scrollToRealTime()

        // Zoom to show approximately 80 candles for better pattern visibility
        const dataList = chart.getDataList()
        if (dataList && dataList.length > 0) {
          const visibleCount = Math.min(80, dataList.length)
          chart.zoomAtDataIndex(visibleCount, dataList.length - 1)
        }
      }, 100)

    } catch (error) {
      console.error('Error loading market data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateDrawingCount = () => {
    if (!chart) return
    const overlays = chart.getOverlayById()
    const count = overlays ? Object.keys(overlays).length : 0
    setDrawingCount(count)
  }

  const setDrawingMode = (toolName: string) => {
    if (!chart) return
    console.log('🎨 Activating drawing tool:', toolName)
    setCurrentTool(toolName)

    // Create overlay with explicit callbacks to track when drawing completes
    const overlayId = chart.createOverlay({
      name: toolName,
      onDrawEnd: ({ overlay, figureKey, figureIndex }: any) => {
        console.log('✅ Drawing completed!', overlay)

        // Manually track this overlay
        if (overlay) {
          const overlayData = {
            id: overlay.id,
            name: overlay.name || toolName,
            points: overlay.points || [],
            styles: overlay.styles || {},
            lock: false,
            visible: true,
            zLevel: overlay.zLevel || 0,
            extendData: overlay.extendData || {}
          }

          console.log('💾 Manually tracking overlay:', overlayData)
          currentOverlays.current.push(overlayData)

          // Update count
          const newCount = currentOverlays.current.length
          console.log('📊 New overlay count:', newCount)
          setDrawingCount(newCount)

          // Save to symbol storage
          drawingsPerSymbol.current.set(symbol, [...currentOverlays.current])
          console.log('💾 Saved', newCount, 'overlays for', symbol)
        }
      }
    })

    console.log('🎨 Created overlay with ID:', overlayId)
  }

  const removeLastDrawing = () => {
    if (!chart) return

    if (currentOverlays.current.length === 0) {
      alert('⚠️ No drawings to remove')
      return
    }

    // Remove last overlay from our tracking
    const lastOverlay = currentOverlays.current.pop()
    if (lastOverlay && lastOverlay.id) {
      chart.removeOverlay(lastOverlay.id)
      console.log('🗑️ Removed overlay:', lastOverlay.id)
    }

    // Update count
    const newCount = currentOverlays.current.length
    setDrawingCount(newCount)

    // Save to symbol storage
    drawingsPerSymbol.current.set(symbol, [...currentOverlays.current])
    console.log('💾 Updated count to:', newCount)
  }

  const clearAllDrawings = () => {
    if (!chart) return
    if (confirm('Remove all drawings from this chart?')) {
      chart.removeOverlay()
      currentOverlays.current = []
      setDrawingCount(0)
      drawingsPerSymbol.current.delete(symbol)
      console.log('🗑️ Cleared all drawings')
    }
  }

  const captureChartData = () => {
    if (!chart) return null

    console.log('📸 captureChartData called')

    // Use manually tracked overlays
    const currentDrawings = currentOverlays.current
    console.log('📊 Using manually tracked overlays:', currentDrawings.length)
    console.log('📊 Overlay data:', currentDrawings)

    // Get indicators
    const indicators: any[] = [
      { name: 'MA', paneId: 'candle_pane', isMain: true },
      { name: 'VOL', paneId: 'volume_pane', isMain: false }
    ]

    const klineData = chart.getDataList()

    const result = {
      symbol,
      timeframe,
      overlays: currentDrawings,
      indicators,
      settings: chart.getStyles(),
      klineData: klineData.slice(-200)
    }

    console.log('📦 Capture result:', {
      symbol: result.symbol,
      timeframe: result.timeframe,
      overlaysCount: result.overlays.length,
      indicatorsCount: result.indicators.length,
      klineCount: result.klineData.length
    })

    return result
  }

  const handlePublishClick = () => {
    // Force save current drawings before checking
    saveCurrentSymbolDrawings()

    const chartData = captureChartData()

    // Optional: warn if no drawings, but still allow publishing
    if (!chartData || !chartData.overlays || chartData.overlays.length === 0) {
      const proceed = confirm('⚠️ You have not drawn any patterns or lines on this chart.\n\nDo you want to publish anyway?')
      if (!proceed) return
    }

    setShowPublishForm(true)
  }

  const handleSaveChart = () => {
    if (!title.trim()) {
      alert('⚠️ Please enter a title for the chart')
      return
    }

    const chartData = captureChartData()
    if (!chartData) {
      alert('❌ Failed to capture chart data')
      return
    }

    const publishedChart = {
      title,
      description: description || undefined,
      symbol,
      timeframe,
      overlays: chartData.overlays || [],
      indicators: chartData.indicators || [],
      settings: chartData.settings || {},
      klineData: chartData.klineData || [],
      pattern: pattern || undefined,
      signalType: signalType || undefined,
      analysis: analysis || undefined,
      targetPrice: targetPrice ? parseFloat(targetPrice) : undefined,
      stopLoss: stopLoss ? parseFloat(stopLoss) : undefined,
      showOnDashboard,
      isPinned,
      isPublished: true // Set to true so it shows immediately
      // isActive is set by backend, don't send it
    }

    console.log('📤 Publishing chart:', {
      title,
      symbol,
      timeframe,
      overlaysCount: chartData.overlays?.length || 0,
      indicatorsCount: chartData.indicators?.length || 0,
      hasSettings: !!chartData.settings,
      klineDataCount: chartData.klineData?.length || 0
    })

    onSave(publishedChart)
  }

  if (showPublishForm) {
    return (
      <div className="fixed inset-0 bg-gray-900 z-50 overflow-y-auto">
        <div className="min-h-screen p-6">
          <div className="backdrop-blur-xl bg-gradient-to-r from-gray-800/90 to-gray-900/90 border border-cyan-500/20 rounded-2xl p-6 mb-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                  📝 Publish Chart Analysis
                </h2>
                <p className="text-gray-400 mt-1">{symbol.replace('USDT', '/USDT')} • {timeframe} • {drawingCount} drawings</p>
              </div>
              <button
                onClick={() => setShowPublishForm(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-all"
              >
                ← Back to Chart
              </button>
            </div>
          </div>

          <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/90 to-gray-900/90 border border-cyan-500/20 rounded-2xl p-8 shadow-xl">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-cyan-400 mb-2">Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/80 border border-cyan-500/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
                  placeholder="BTC Breaking Resistance - Bullish Setup"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-cyan-400 mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800/80 border border-cyan-500/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
                  placeholder="Brief description of the pattern and setup..."
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-cyan-400 mb-2">Pattern Type</label>
                  <select
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/80 border border-cyan-500/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
                  >
                    <option value="">Select Pattern</option>
                    {patterns.map(p => (
                      <option key={p} value={p}>{p.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-cyan-400 mb-2">Signal Type</label>
                  <select
                    value={signalType}
                    onChange={(e) => setSignalType(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/80 border border-cyan-500/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
                  >
                    <option value="BULLISH">🟢 Bullish</option>
                    <option value="BEARISH">🔴 Bearish</option>
                    <option value="NEUTRAL">🟡 Neutral</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-cyan-400 mb-2">Technical Analysis</label>
                <textarea
                  value={analysis}
                  onChange={(e) => setAnalysis(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-800/80 border border-cyan-500/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all"
                  placeholder="Detailed analysis of the pattern, entry/exit points, market conditions..."
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-green-400 mb-2">Target Price 🎯</label>
                  <input
                    type="number"
                    step="0.01"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/80 border border-green-500/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50 transition-all"
                    placeholder="45000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-red-400 mb-2">Stop Loss 🛑</label>
                  <input
                    type="number"
                    step="0.01"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800/80 border border-red-500/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 transition-all"
                    placeholder="42000"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-8 p-4 bg-gray-800/50 rounded-xl border border-cyan-500/20">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnDashboard}
                    onChange={(e) => setShowOnDashboard(e.target.checked)}
                    className="w-5 h-5 text-cyan-600 rounded focus:ring-cyan-500 focus:ring-2 cursor-pointer"
                  />
                  <span className="text-white font-medium">📊 Show on User Dashboard</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                    className="w-5 h-5 text-yellow-600 rounded focus:ring-yellow-500 focus:ring-2 cursor-pointer"
                  />
                  <span className="text-white font-medium">📌 Pin to Top</span>
                </label>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <button
                  onClick={() => setShowPublishForm(false)}
                  className="px-6 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-all font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveChart}
                  className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-xl hover:from-cyan-600 hover:to-purple-600 transition-all font-bold shadow-lg shadow-cyan-500/30"
                >
                  💾 Save & Publish Chart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col">
      <div className="backdrop-blur-xl bg-gradient-to-r from-gray-800/95 to-gray-900/95 border-b border-cyan-500/20 shadow-xl">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="backdrop-blur-xl bg-gray-800/80 border border-cyan-500/30 text-white px-5 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer hover:border-cyan-500/50 transition-all font-bold text-lg shadow-lg"
              >
                {topSymbols.map((sym) => (
                  <option key={sym} value={sym} className="bg-gray-800">
                    {sym.replace('USDT', '/USDT')}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 backdrop-blur-xl bg-gray-800/60 border border-cyan-500/20 rounded-xl p-1 shadow-lg">
                {intervals.map((interval) => (
                  <button
                    key={interval.value}
                    onClick={() => setTimeframe(interval.value)}
                    className={`px-4 py-2.5 text-sm font-bold rounded-lg transition-all ${
                      timeframe === interval.value
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-cyan-500/40 scale-105'
                        : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                    }`}
                  >
                    {interval.label}
                  </button>
                ))}
              </div>

              <div className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
                <span className="text-cyan-400 font-bold text-sm">{drawingCount} drawings</span>
              </div>
            </div>

            <button
              onClick={handlePublishClick}
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-white rounded-xl hover:from-cyan-600 hover:to-purple-600 transition-all font-bold shadow-xl shadow-cyan-500/30 hover:scale-105 transform"
            >
              📝 Publish Chart
            </button>
          </div>
        </div>

        <div className="px-6 pb-4">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <div className="flex items-center gap-2 mr-4">
              <button
                onClick={removeLastDrawing}
                disabled={drawingCount === 0}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  drawingCount === 0
                    ? 'bg-gray-800/40 text-gray-600 cursor-not-allowed'
                    : 'bg-orange-600/80 text-white hover:bg-orange-600 border border-orange-500/30'
                }`}
                title="Remove Last Drawing"
              >
                ⌫ Remove Last
              </button>
              <button
                onClick={clearAllDrawings}
                disabled={drawingCount === 0}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  drawingCount === 0
                    ? 'bg-gray-800/40 text-gray-600 cursor-not-allowed'
                    : 'bg-red-600/80 text-white hover:bg-red-600 border border-red-500/30'
                }`}
              >
                🗑️ Clear All ({drawingCount})
              </button>
            </div>

            <span className="text-cyan-400 font-bold mr-2">Drawing Tools:</span>
            {drawingTools.map(tool => (
              <button
                key={tool.name}
                onClick={() => setDrawingMode(tool.name)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentTool === tool.name
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-cyan-500/30'
                    : 'bg-gray-800/60 text-gray-300 hover:bg-gray-700 border border-cyan-500/20'
                }`}
                title={tool.label}
              >
                <span className="mr-1">{tool.icon}</span>
                {tool.label}
              </button>
            ))}
          </div>
          <div className="text-xs text-cyan-400/70">
            Selected tool: <span className="font-bold text-cyan-400">{drawingTools.find(t => t.name === currentTool)?.label}</span>
            • Click on the chart to draw • Drawings are saved per symbol
          </div>
        </div>
      </div>

      <div className="flex-1 relative min-h-0">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-500 mx-auto mb-4"></div>
              <p className="text-cyan-400 text-lg font-bold">Loading {symbol.replace('USDT', '/USDT')} chart...</p>
            </div>
          </div>
        )}
        <div ref={chartRef} className="w-full h-full" />
      </div>
    </div>
  )
}
