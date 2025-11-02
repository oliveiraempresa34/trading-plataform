'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import PageHeader from '@/components/PageHeader'
import Navigation from '@/components/Navigation'
import NewsCard from '@/components/NewsCard'
import EventCard from '@/components/EventCard'
import { cryptoApi } from '@/lib/api'

type View = 'news' | 'events'

export default function NewsPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, user, logout } = useAuthStore()
  const [view, setView] = useState<View>('news')
  const [news, setNews] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [newsFilter, setNewsFilter] = useState('all')
  const [newsCategory, setNewsCategory] = useState('all')
  const [selectedArticle, setSelectedArticle] = useState<any>(null)
  const [eventImportance, setEventImportance] = useState('all')
  const [eventType, setEventType] = useState('all')

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

  useEffect(() => {
    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated])

  const loadData = async () => {
    setLoading(true)
    try {
      const [newsResponse, eventsResponse] = await Promise.all([
        cryptoApi.getNews(),
        cryptoApi.getEvents(),
      ])
      setNews(newsResponse.data.articles || [])
      setEvents(eventsResponse.data.events || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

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

  const filteredNews = news.filter(article => {
    if (newsFilter === 'featured' && !article.isFeatured) return false
    if (newsFilter === 'editors-picks' && !article.editorsPick) return false
    if (newsCategory !== 'all' && article.category !== newsCategory) return false
    return true
  })

  const filteredEvents = events.filter(event => {
    if (eventImportance !== 'all' && event.importance !== eventImportance) return false
    if (eventType !== 'all' && event.eventType !== eventType) return false
    return true
  })

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-white">Terminal Pricing</h1>
              <span className="px-2 py-1 bg-blue-600 text-white text-xs font-semibold rounded">PRO</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-300 text-sm">Welcome, <span className="font-semibold">{user?.username}</span></span>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
        <Navigation />
      </header>

      {/* Main Content */}
      <main className="p-6">
        <PageHeader
          title="News & Events"
          subtitle="Stay updated with the latest crypto news and upcoming events"
          breadcrumbs={[
            { label: 'Home', href: '/dashboard' },
            { label: 'News & Events' },
          ]}
        />

        {/* Mobile View Selector */}
        <div className="lg:hidden mb-6">
          <div className="flex items-center space-x-2 bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setView('news')}
              className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
                view === 'news'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              News
            </button>
            <button
              onClick={() => setView('events')}
              className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
                view === 'events'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              Events
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* News Section */}
          <div className={`${view === 'events' ? 'hidden lg:block' : ''}`}>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">News</h2>
              </div>

              <div className="flex flex-wrap gap-3 mb-4">
                <select
                  value={newsFilter}
                  onChange={(e) => setNewsFilter(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All News</option>
                  <option value="featured">Featured</option>
                  <option value="editors-picks">Editor's Picks</option>
                </select>

                <select
                  value={newsCategory}
                  onChange={(e) => setNewsCategory(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="bitcoin">Bitcoin</option>
                  <option value="ethereum">Ethereum</option>
                  <option value="defi">DeFi</option>
                  <option value="nft">NFT</option>
                  <option value="regulation">Regulation</option>
                  <option value="technology">Technology</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredNews.map((article, index) => (
                  <NewsCard
                    key={index}
                    title={article.title}
                    summary={article.summary}
                    source={article.source}
                    publishedAt={article.publishedAt}
                    imageUrl={article.imageUrl}
                    relatedSymbols={article.relatedSymbols}
                    viewCount={article.viewCount}
                    isFeatured={article.isFeatured}
                    onClick={() => setSelectedArticle(article)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Events Section */}
          <div className={`${view === 'news' ? 'hidden lg:block' : ''}`}>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">Upcoming Events</h2>
              </div>

              <div className="flex flex-wrap gap-3 mb-4">
                <select
                  value={eventImportance}
                  onChange={(e) => setEventImportance(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Importance</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-2 rounded-md border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Types</option>
                  <option value="conference">Conference</option>
                  <option value="release">Release</option>
                  <option value="update">Update</option>
                  <option value="listing">Listing</option>
                  <option value="ama">AMA</option>
                  <option value="airdrop">Airdrop</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEvents.map((event, index) => (
                  <EventCard
                    key={index}
                    title={event.title}
                    dateTime={event.dateTime}
                    eventType={event.eventType}
                    importance={event.importance}
                    relatedSymbols={event.relatedSymbols}
                    location={event.location}
                    url={event.url}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Article Detail Modal */}
        {selectedArticle && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              {selectedArticle.imageUrl && (
                <div className="h-64 bg-gray-700">
                  <img
                    src={selectedArticle.imageUrl}
                    alt={selectedArticle.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs font-semibold rounded">
                      {selectedArticle.source}
                    </span>
                    {selectedArticle.isFeatured && (
                      <span className="px-2 py-1 bg-yellow-600/20 text-yellow-400 text-xs font-semibold rounded">
                        Featured
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedArticle(null)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <h1 className="text-3xl font-bold text-white mb-4">{selectedArticle.title}</h1>

                <div className="flex items-center space-x-4 mb-6 text-sm text-gray-400">
                  <span>{new Date(selectedArticle.publishedAt).toLocaleDateString()}</span>
                  {selectedArticle.author && <span>By {selectedArticle.author}</span>}
                  {selectedArticle.viewCount && (
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      {selectedArticle.viewCount.toLocaleString()}
                    </span>
                  )}
                </div>

                {selectedArticle.relatedSymbols && selectedArticle.relatedSymbols.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {selectedArticle.relatedSymbols.map((symbol: string) => (
                      <span
                        key={symbol}
                        className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded"
                      >
                        {symbol}
                      </span>
                    ))}
                  </div>
                )}

                <div className="prose prose-invert max-w-none">
                  <p className="text-gray-300 text-lg mb-4">{selectedArticle.summary}</p>
                  <div className="text-gray-400 leading-relaxed">
                    {selectedArticle.content || (
                      <p>Full article content would appear here. This is a UI demonstration.</p>
                    )}
                  </div>
                </div>

                {selectedArticle.url && (
                  <div className="mt-6 pt-6 border-t border-gray-700">
                    <a
                      href={selectedArticle.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Read Full Article
                      <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
