import React from 'react'

interface EventCardProps {
  title: string
  dateTime: string
  eventType: string
  importance: 'high' | 'medium' | 'low'
  relatedSymbols?: string[]
  location?: string
  url?: string
}

export default function EventCard({
  title,
  dateTime,
  eventType,
  importance,
  relatedSymbols,
  location,
  url,
}: EventCardProps) {
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    }
  }

  const getImportanceIndicator = (level: string) => {
    switch (level) {
      case 'high':
        return { color: 'text-red-500', symbol: '🔴' }
      case 'medium':
        return { color: 'text-yellow-500', symbol: '🟡' }
      case 'low':
        return { color: 'text-green-500', symbol: '🟢' }
      default:
        return { color: 'text-gray-500', symbol: '⚪' }
    }
  }

  const getEventTypeBadge = (type: string) => {
    const types: { [key: string]: string } = {
      'conference': 'bg-purple-600/20 text-purple-400',
      'release': 'bg-blue-600/20 text-blue-400',
      'update': 'bg-cyan-600/20 text-cyan-400',
      'listing': 'bg-green-600/20 text-green-400',
      'ama': 'bg-orange-600/20 text-orange-400',
      'airdrop': 'bg-pink-600/20 text-pink-400',
    }
    return types[type.toLowerCase()] || 'bg-gray-600/20 text-gray-400'
  }

  const formatted = formatDateTime(dateTime)
  const importance_indicator = getImportanceIndicator(importance)

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:bg-gray-750 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span className={importance_indicator.color}>{importance_indicator.symbol}</span>
            <span className={`px-2 py-1 rounded text-xs font-semibold ${getEventTypeBadge(eventType)}`}>
              {eventType}
            </span>
          </div>
          <h3 className="text-white font-semibold text-lg mb-1">{title}</h3>
        </div>
        <div className="text-right ml-4">
          <div className="text-white font-semibold">{formatted.date}</div>
          <div className="text-gray-400 text-sm">{formatted.time}</div>
        </div>
      </div>

      {relatedSymbols && relatedSymbols.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {relatedSymbols.map((symbol) => (
            <span
              key={symbol}
              className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded font-medium"
            >
              {symbol}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-sm">
        {location && (
          <div className="flex items-center text-gray-400">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {location}
          </div>
        )}
        {url && (
          <button
            onClick={() => window.open(url, '_blank')}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-xs font-medium"
          >
            Add to Calendar
          </button>
        )}
      </div>
    </div>
  )
}
