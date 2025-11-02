'use client'

import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { init, dispose, KLineData as ChartKLineData } from 'klinecharts'
import { cryptoApi } from '@/lib/api'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface PublishedChartViewerProps {
  chartId: string
  height?: string
}

interface PublishedChart {
  id: string
  title: string
  description: string | null
  symbol: string
  timeframe: string
  overlays: any
  indicators: any
  settings: any
  klineData?: any
  pattern: string | null
  patternTags: string[]
  viewCount: number
  createdAt: string
  updatedAt: string
}

interface KLineData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export default function PublishedChartViewer({ chartId, height = '600px' }: PublishedChartViewerProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [chart, setChart] = useState<any>(null)
  const [publishedChart, setPublishedChart] = useState<PublishedChart | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Fetch published chart data
  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const response = await cryptoApi.getChartById(chartId)
        setPublishedChart(response.data)

        // Increment view count
        await cryptoApi.incrementChartView(chartId).catch(() => {})
      } catch (error) {
        console.error('Error fetching published chart:', error)
        setError('Failed to load chart data')
      }
    }

    fetchChartData()
  }, [chartId])

  // Initialize chart
  useEffect(() => {
    if (!publishedChart || !chartRef.current) return

    const initChart = async () => {
      try {
        setIsLoading(true)

        // Create chart instance with read-only mode
        const chartInstance = init(chartRef.current!)

        if (!chartInstance) {
          throw new Error('Failed to create chart instance')
        }

        // Apply chart settings
        if (publishedChart.settings) {
          try {
            chartInstance.setStyles(publishedChart.settings)
          } catch (e) {
            console.warn('Could not apply chart settings:', e)
          }
        }

        // Create indicators
        if (publishedChart.indicators && Array.isArray(publishedChart.indicators)) {
          publishedChart.indicators.forEach((indicator: any) => {
            try {
              chartInstance.createIndicator(
                indicator.name,
                indicator.isMain || false,
                { id: indicator.paneId || 'candle_pane' }
              )
            } catch (e) {
              console.warn(`Could not create indicator ${indicator.name}:`, e)
            }
          })
        } else {
          // Default indicators
          chartInstance.createIndicator('VOL', false, { id: 'candle_pane' })
          chartInstance.createIndicator('MA', true, { id: 'candle_pane' })
        }

        setChart(chartInstance)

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
  }, [publishedChart])

  // Load historical data and apply overlays
  useEffect(() => {
    if (!chart || !publishedChart) return

    const loadData = async () => {
      try {
        let chartData: ChartKLineData[] = []

        // Use saved klineData if available (exact snapshot from when chart was published)
        if (publishedChart.klineData && Array.isArray(publishedChart.klineData) && publishedChart.klineData.length > 0) {
          console.log('📊 Using saved klineData from published chart')
          chartData = publishedChart.klineData.map((k: any) => ({
            timestamp: k.time || k.timestamp,
            open: k.open,
            high: k.high,
            low: k.low,
            close: k.close,
            volume: k.volume,
          }))
        } else {
          // Fallback: fetch historical klines if no saved data
          console.log('📊 Fetching fresh kline data from Binance')
          const response = await axios.get(`${API_URL}/binance/klines`, {
            params: {
              symbol: publishedChart.symbol,
              interval: publishedChart.timeframe,
              limit: 500,
            },
          })

          const klineData: KLineData[] = response.data

          if (klineData && klineData.length > 0) {
            chartData = klineData.map(k => ({
              timestamp: k.time,
              open: k.open,
              high: k.high,
              low: k.low,
              close: k.close,
              volume: k.volume,
            }))
          }
        }

        if (chartData.length > 0) {
          // Apply data to chart
          chart.applyNewData(chartData)

          // Apply overlays (drawings, Fibonacci, lines, etc.)
          if (publishedChart.overlays && Array.isArray(publishedChart.overlays)) {
            console.log(`📊 Applying ${publishedChart.overlays.length} overlays`)
            publishedChart.overlays.forEach((overlay: any, index: number) => {
              try {
                const overlayId = chart.createOverlay({
                  name: overlay.name,
                  points: overlay.points,
                  styles: overlay.styles,
                  lock: true, // Lock overlays so users can't edit them
                  mode: 'normal', // Prevent interaction
                  ...overlay
                })

                // Make overlay completely read-only
                if (overlayId) {
                  chart.overrideOverlay({
                    id: overlayId,
                    lock: true,
                    mode: 'normal'
                  })
                }

                console.log(`✅ Created locked overlay ${index + 1}:`, overlay.name)
              } catch (e) {
                console.warn(`❌ Could not create overlay ${overlay.name}:`, e)
              }
            })

            // Focus on the overlays: calculate visible range based on overlay points
            if (publishedChart.overlays.length > 0) {
              try {
                // Find min/max timestamps from overlay points
                let minTimestamp = Infinity
                let maxTimestamp = -Infinity

                publishedChart.overlays.forEach((overlay: any) => {
                  if (overlay.points && Array.isArray(overlay.points)) {
                    overlay.points.forEach((point: any) => {
                      if (point.timestamp) {
                        minTimestamp = Math.min(minTimestamp, point.timestamp)
                        maxTimestamp = Math.max(maxTimestamp, point.timestamp)
                      }
                    })
                  }
                })

                // Add padding (20% on each side)
                if (minTimestamp !== Infinity && maxTimestamp !== -Infinity) {
                  const range = maxTimestamp - minTimestamp
                  const padding = range * 0.2
                  const from = minTimestamp - padding
                  const to = maxTimestamp + padding

                  // Set visible range to focus on drawings
                  chart.setVisibleRange({ from, to })
                  console.log('📍 Focused chart on overlay range:', { from, to })
                }
              } catch (e) {
                console.warn('Could not focus on overlays:', e)
              }
            }
          }

          setIsLoading(false)
        }
      } catch (error) {
        console.error('Error loading chart data:', error)
        setError('Failed to load market data')
        setIsLoading(false)
      }
    }

    loadData()
  }, [chart, publishedChart])

  if (error) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 flex items-center justify-center" style={{ height }}>
        <div className="text-center">
          <svg
            className="w-12 h-12 mx-auto mb-4 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    )
  }

  const toggleFullscreen = () => {
    if (!containerRef.current) return

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen()
      }
      setIsFullscreen(true)
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
      setIsFullscreen(false)
    }
  }

  // Listen for fullscreen changes and resize chart
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isNowFullscreen = !!document.fullscreenElement
      setIsFullscreen(isNowFullscreen)

      // Resize chart when entering/exiting fullscreen
      if (chart) {
        setTimeout(() => {
          try {
            chart.resize()
            console.log('📐 Chart resized for fullscreen:', isNowFullscreen)
          } catch (e) {
            console.warn('Could not resize chart:', e)
          }
        }, 100)
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [chart])

  return (
    <div
      ref={containerRef}
      className={`bg-gray-800 rounded-lg overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 h-screen w-screen' : ''}`}
      style={isFullscreen ? { margin: 0, borderRadius: 0 } : {}}
    >
      {/* Chart Header */}
      {publishedChart && (
        <div className={`px-4 py-3 bg-gray-750 border-b border-gray-700 ${isFullscreen ? 'sticky top-0 z-10' : ''}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold text-lg">{publishedChart.title}</h3>
              {publishedChart.description && (
                <p className="text-gray-400 text-sm mt-1">{publishedChart.description}</p>
              )}
            </div>
            <div className="flex items-center space-x-4 text-sm">
              <div className="text-gray-400">
                <span className="font-semibold text-white">{publishedChart.symbol}</span>
                <span className="ml-2">{publishedChart.timeframe}</span>
              </div>
              {publishedChart.pattern && (
                <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold">
                  {publishedChart.pattern}
                </span>
              )}
              <div className="flex items-center text-gray-400">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
                {publishedChart.viewCount} views
              </div>
              <button
                onClick={toggleFullscreen}
                className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded text-xs font-semibold transition-colors flex items-center gap-2"
                title="Toggle Fullscreen"
              >
                {isFullscreen ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Exit Fullscreen
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                    Fullscreen
                  </>
                )}
              </button>
            </div>
          </div>
          {publishedChart.patternTags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {publishedChart.patternTags.map((tag, index) => (
                <span key={index} className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chart Container */}
      <div
        className="relative"
        style={{
          height: isFullscreen ? 'calc(100vh - 160px)' : height,
          width: '100%'
        }}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800 z-10">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading chart...</p>
            </div>
          </div>
        )}
        <div ref={chartRef} style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Pattern Info Footer */}
      {publishedChart?.pattern && (
        <div className={`px-4 py-2 bg-gray-750 border-t border-gray-700 text-xs text-gray-400 ${isFullscreen ? 'sticky bottom-0' : ''}`}>
          <div className="flex items-center justify-between">
            <span>
              Published chart showing <span className="text-white font-semibold">{publishedChart.pattern}</span> pattern analysis
            </span>
            <span className="text-gray-500 italic">Read-only view - Overlays are locked</span>
          </div>
        </div>
      )}
    </div>
  )
}
