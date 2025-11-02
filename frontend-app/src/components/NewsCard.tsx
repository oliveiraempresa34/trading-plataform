import React from 'react'

interface NewsCardProps {
  title: string
  summary: string
  source: string
  publishedAt: string
  imageUrl?: string
  relatedSymbols?: string[]
  onClick?: () => void
  viewCount?: number
  isFeatured?: boolean
}

export default function NewsCard({
  title,
  summary,
  source,
  publishedAt,
  imageUrl,
  relatedSymbols,
  onClick,
  viewCount,
  isFeatured,
}: NewsCardProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  return (
    <div
      onClick={onClick}
      className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-750 transition-colors cursor-pointer border border-gray-700"
    >
      {imageUrl && (
        <div className="relative h-48 bg-gray-700">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          {isFeatured && (
            <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-semibold">
              Featured
            </div>
          )}
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs font-semibold rounded">
            {source}
          </span>
          <span className="text-xs text-gray-500">{formatTime(publishedAt)}</span>
        </div>

        <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2">{title}</h3>
        <p className="text-gray-400 text-sm mb-3 line-clamp-3">{summary}</p>

        {relatedSymbols && relatedSymbols.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {relatedSymbols.map((symbol) => (
              <span
                key={symbol}
                className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded"
              >
                {symbol}
              </span>
            ))}
          </div>
        )}

        {viewCount !== undefined && (
          <div className="flex items-center text-xs text-gray-500">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {viewCount.toLocaleString()} views
          </div>
        )}
      </div>
    </div>
  )
}
