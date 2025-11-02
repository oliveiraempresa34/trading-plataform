import React from 'react'

interface PatternCardProps {
  symbol: string
  patternType: string
  confidence: number
  successRate: number
  targetPrice: number
  stopLoss: number
  currentPrice?: number
}

const patternIcons: { [key: string]: string } = {
  'Head and Shoulders': '👤',
  'Double Top': '⛰️',
  'Double Bottom': '🏔️',
  'Triangle': '🔺',
  'Flag': '🚩',
  'Wedge': '📐',
  'Channel': '📊',
  'Cup and Handle': '☕',
}

export default function PatternCard({
  symbol,
  patternType,
  confidence,
  successRate,
  targetPrice,
  stopLoss,
  currentPrice,
}: PatternCardProps) {
  const getConfidenceColor = (conf: number) => {
    if (conf >= 70) return 'text-green-400 bg-green-500/20'
    if (conf >= 40) return 'text-yellow-400 bg-yellow-500/20'
    return 'text-gray-400 bg-gray-500/20'
  }

  const icon = patternIcons[patternType] || '📈'

  return (
    <div className="bg-gray-800 rounded-lg p-4 hover:bg-gray-750 transition-colors border border-gray-700">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{icon}</span>
          <div>
            <h3 className="text-white font-semibold">{symbol}</h3>
            <p className="text-sm text-gray-400">{patternType}</p>
          </div>
        </div>
        <div className={`px-2 py-1 rounded text-xs font-semibold ${getConfidenceColor(confidence)}`}>
          {confidence}% Confidence
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs text-gray-400 mb-1">Success Rate</p>
          <p className="text-sm font-semibold text-white">{successRate}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Target Price</p>
          <p className="text-sm font-semibold text-green-400">${targetPrice.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 mb-1">Stop Loss</p>
          <p className="text-sm font-semibold text-red-400">${stopLoss.toLocaleString()}</p>
        </div>
        {currentPrice && (
          <div>
            <p className="text-xs text-gray-400 mb-1">Current Price</p>
            <p className="text-sm font-semibold text-blue-400">${currentPrice.toLocaleString()}</p>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-gray-700">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">Potential Gain</span>
          <span className="text-green-400 font-semibold">
            {currentPrice ? `+${(((targetPrice - currentPrice) / currentPrice) * 100).toFixed(2)}%` : 'N/A'}
          </span>
        </div>
      </div>
    </div>
  )
}
