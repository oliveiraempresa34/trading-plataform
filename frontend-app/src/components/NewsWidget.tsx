'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface PublishedNews {
  id: string
  title: string
  subtitle?: string
  contentType: 'URL' | 'HTML' | 'HYBRID'
  sourceUrl?: string
  htmlContent?: string
  thumbnail?: string
  excerpt?: string
  category?: string
  tags: string[]
  isPinned: boolean
  publishedAt: string
}

export default function NewsWidget() {
  const [news, setNews] = useState<PublishedNews[]>([])
  const [selectedNews, setSelectedNews] = useState<PublishedNews | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    try {
      const response = await axios.get(`${API_URL}/published-news/dashboard?limit=5`)
      setNews(response.data || [])
    } catch (error) {
      console.error('Error fetching dashboard news:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleNewsClick = async (newsItem: PublishedNews) => {
    setSelectedNews(newsItem)

    // Increment view count
    try {
      await axios.post(`${API_URL}/published-news/${newsItem.id}/increment-view`)
    } catch (error) {
      console.error('Error incrementing view count:', error)
    }
  }

  if (loading) {
    return (
      <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/40 to-gray-900/40 border border-cyan-500/20 rounded-2xl p-4 shadow-2xl shadow-cyan-500/10">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">📰</span>
          Latest News
        </h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-500"></div>
        </div>
      </div>
    )
  }

  if (news.length === 0) {
    return null
  }

  return (
    <>
      <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/40 to-gray-900/40 border border-cyan-500/20 rounded-2xl p-4 shadow-2xl shadow-cyan-500/10">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span className="text-2xl">📰</span>
          Latest News
        </h3>
        <div className="space-y-3">
          {news.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ scale: 1.02 }}
              className="group cursor-pointer"
              onClick={() => handleNewsClick(item)}
            >
              <div className="bg-gradient-to-r from-gray-700/50 to-gray-800/50 hover:from-cyan-500/20 hover:to-purple-500/20 border border-gray-700/50 hover:border-cyan-500/50 rounded-xl p-3 transition-all">
                <div className="flex gap-3">
                  {item.thumbnail && (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2">
                      <h4 className="text-white font-medium text-sm group-hover:text-cyan-300 transition-colors line-clamp-2 flex-1">
                        {item.title}
                      </h4>
                      {item.isPinned && (
                        <span className="text-yellow-400 text-xs flex-shrink-0">📌</span>
                      )}
                    </div>
                    {item.excerpt && (
                      <p className="text-gray-400 text-xs mt-1 line-clamp-2">{item.excerpt}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      {item.category && (
                        <span className="text-xs px-2 py-0.5 bg-cyan-500/20 text-cyan-300 rounded">
                          {item.category}
                        </span>
                      )}
                      <span className="text-xs text-gray-500">
                        {new Date(item.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* News Modal */}
      <AnimatePresence>
        {selectedNews && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedNews(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 border border-cyan-500/30 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-b border-gray-700 p-4 flex items-start justify-between">
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white mb-1">{selectedNews.title}</h2>
                  {selectedNews.subtitle && (
                    <p className="text-gray-300 text-sm">{selectedNews.subtitle}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    {selectedNews.category && (
                      <span className="text-xs px-2 py-1 bg-cyan-500/30 text-cyan-300 rounded">
                        {selectedNews.category}
                      </span>
                    )}
                    {selectedNews.tags.map((tag) => (
                      <span key={tag} className="text-xs px-2 py-1 bg-gray-700 text-gray-300 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedNews(null)}
                  className="text-gray-400 hover:text-white transition-colors p-2"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {selectedNews.contentType === 'URL' && selectedNews.sourceUrl && (
                  <iframe
                    src={selectedNews.sourceUrl}
                    className="w-full h-[600px] border border-gray-700 rounded-lg"
                    title={selectedNews.title}
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                  />
                )}

                {selectedNews.contentType === 'HTML' && selectedNews.htmlContent && (
                  <div
                    className="prose prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: selectedNews.htmlContent }}
                  />
                )}

                {selectedNews.contentType === 'HYBRID' && (
                  <div className="space-y-6">
                    {selectedNews.htmlContent && (
                      <div
                        className="prose prose-invert max-w-none"
                        dangerouslySetInnerHTML={{ __html: selectedNews.htmlContent }}
                      />
                    )}
                    {selectedNews.sourceUrl && (
                      <div>
                        <h3 className="text-white font-bold mb-3">Source Article</h3>
                        <iframe
                          src={selectedNews.sourceUrl}
                          className="w-full h-[600px] border border-gray-700 rounded-lg"
                          title={selectedNews.title}
                          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
