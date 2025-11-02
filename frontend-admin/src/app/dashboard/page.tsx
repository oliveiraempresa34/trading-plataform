'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function AdminDashboard() {
  const router = useRouter()
  const { isAuthenticated, isLoading, user, logout, token } = useAuthStore()
  const [users, setUsers] = useState<any[]>([])
  const [publishedCharts, setPublishedCharts] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [coinPicks, setCoinPicks] = useState<any[]>([])
  const [newsSources, setNewsSources] = useState<any[]>([])
  const [newsArticles, setNewsArticles] = useState<any[]>([])
  const [publishedNews, setPublishedNews] = useState<any[]>([])
  const [showNewsForm, setShowNewsForm] = useState(false)
  const [newsForm, setNewsForm] = useState({
    title: '',
    subtitle: '',
    contentType: 'URL',
    sourceUrl: '',
    htmlContent: '',
    thumbnail: '',
    excerpt: '',
    category: '',
    tags: '',
    relatedSymbols: '',
    isPinned: false,
    showInDashboard: true,
    showInNewsPage: true
  })
  const [activeTab, setActiveTab] = useState<'users' | 'charts' | 'alerts' | 'research' | 'news' | 'settings'>('users')

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    } else if (!isLoading && isAuthenticated && user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN') {
      toast.error('Access denied. Admin privileges required.')
      router.push('/')
    }
  }, [isAuthenticated, isLoading, user, router])

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchUsers()
      fetchPublishedCharts()
      fetchAlerts()
      fetchCoinPicks()
      fetchNewsSources()
      fetchNewsArticles()
      fetchPublishedNews()
    }
  }, [isAuthenticated, token])

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUsers(response.data.users || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchPublishedCharts = async () => {
    try {
      const response = await axios.get(`${API_URL}/published-charts`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setPublishedCharts(response.data.items || [])
    } catch (error) {
      console.error('Error fetching charts:', error)
    }
  }

  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return

    try {
      await axios.delete(`${API_URL}/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('User deleted successfully')
      fetchUsers()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete user')
    }
  }

  const deleteChart = async (chartId: string) => {
    if (!confirm('Are you sure you want to delete this chart?')) return

    try {
      await axios.delete(`${API_URL}/published-charts/${chartId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Chart deleted successfully')
      fetchPublishedCharts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete chart')
    }
  }

  const togglePublishChart = async (chartId: string, currentStatus: boolean) => {
    try {
      const endpoint = currentStatus ? 'unpublish' : 'publish'
      await axios.post(`${API_URL}/published-charts/${chartId}/${endpoint}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success(`Chart ${currentStatus ? 'unpublished' : 'published'} successfully`)
      fetchPublishedCharts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update chart')
    }
  }

  const toggleActiveChart = async (chartId: string) => {
    try {
      await axios.post(`${API_URL}/published-charts/${chartId}/toggle-active`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Chart status updated')
      fetchPublishedCharts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update chart')
    }
  }

  const fetchAlerts = async () => {
    try {
      const response = await axios.get(`${API_URL}/alerts`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setAlerts(response.data || [])
    } catch (error) {
      console.error('Error fetching alerts:', error)
    }
  }

  const deleteAlert = async (alertId: string) => {
    if (!confirm('Are you sure you want to delete this alert?')) return

    try {
      await axios.delete(`${API_URL}/alerts/${alertId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Alert deleted successfully')
      fetchAlerts()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete alert')
    }
  }

  const fetchCoinPicks = async () => {
    try {
      const response = await axios.get(`${API_URL}/research/coin-picks`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCoinPicks(response.data || [])
    } catch (error) {
      console.error('Error fetching coin picks:', error)
    }
  }

  const deleteCoinPick = async (pickId: string) => {
    if (!confirm('Are you sure you want to delete this coin pick?')) return

    try {
      await axios.delete(`${API_URL}/research/coin-picks/${pickId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Coin pick deleted successfully')
      fetchCoinPicks()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete coin pick')
    }
  }

  const fetchNewsSources = async () => {
    try {
      const response = await axios.get(`${API_URL}/news/sources`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNewsSources(response.data || [])
    } catch (error) {
      console.error('Error fetching news sources:', error)
    }
  }

  const deleteNewsSource = async (sourceId: string) => {
    if (!confirm('Are you sure you want to delete this news source?')) return

    try {
      await axios.delete(`${API_URL}/news/sources/${sourceId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('News source deleted successfully')
      fetchNewsSources()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete news source')
    }
  }

  const fetchNewsArticles = async () => {
    try {
      const response = await axios.get(`${API_URL}/news`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setNewsArticles(response.data || [])
    } catch (error) {
      console.error('Error fetching news articles:', error)
    }
  }

  const deleteNewsArticle = async (articleId: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return

    try {
      await axios.delete(`${API_URL}/news/${articleId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('Article deleted successfully')
      fetchNewsArticles()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete article')
    }
  }

  const fetchPublishedNews = async () => {
    try {
      const response = await axios.get(`${API_URL}/published-news`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setPublishedNews(response.data.items || [])
    } catch (error) {
      console.error('Error fetching published news:', error)
    }
  }

  const createPublishedNews = async () => {
    try {
      const data = {
        ...newsForm,
        tags: newsForm.tags ? newsForm.tags.split(',').map(t => t.trim()) : [],
        relatedSymbols: newsForm.relatedSymbols ? newsForm.relatedSymbols.split(',').map(s => s.trim()) : [],
        isPublished: true
      }

      await axios.post(`${API_URL}/published-news`, data, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('News published successfully!')
      setShowNewsForm(false)
      setNewsForm({
        title: '',
        subtitle: '',
        contentType: 'URL',
        sourceUrl: '',
        htmlContent: '',
        thumbnail: '',
        excerpt: '',
        category: '',
        tags: '',
        relatedSymbols: '',
        isPinned: false,
        showInDashboard: true,
        showInNewsPage: true
      })
      fetchPublishedNews()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to publish news')
    }
  }

  const deletePublishedNews = async (newsId: string) => {
    if (!confirm('Are you sure you want to delete this news?')) return

    try {
      await axios.delete(`${API_URL}/published-news/${newsId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success('News deleted successfully')
      fetchPublishedNews()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete news')
    }
  }

  const togglePublish = async (newsId: string, currentStatus: boolean) => {
    try {
      const endpoint = currentStatus ? 'unpublish' : 'publish'
      await axios.post(`${API_URL}/published-news/${newsId}/${endpoint}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      toast.success(`News ${currentStatus ? 'unpublished' : 'published'} successfully`)
      fetchPublishedNews()
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update news')
    }
  }

  if (isLoading || !isAuthenticated) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-xl font-bold text-white">Admin Panel</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-300">Admin: {user?.username}</span>
            <button onClick={logout} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-gray-700 bg-gray-800 overflow-x-auto">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-6 py-3 font-medium whitespace-nowrap ${
            activeTab === 'users'
              ? 'text-blue-500 border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Users Management
        </button>
        <button
          onClick={() => setActiveTab('charts')}
          className={`px-6 py-3 font-medium whitespace-nowrap ${
            activeTab === 'charts'
              ? 'text-blue-500 border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Published Charts
        </button>
        <button
          onClick={() => setActiveTab('alerts')}
          className={`px-6 py-3 font-medium whitespace-nowrap ${
            activeTab === 'alerts'
              ? 'text-blue-500 border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Alerts Management
        </button>
        <button
          onClick={() => setActiveTab('research')}
          className={`px-6 py-3 font-medium whitespace-nowrap ${
            activeTab === 'research'
              ? 'text-blue-500 border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Research Hub
        </button>
        <button
          onClick={() => setActiveTab('news')}
          className={`px-6 py-3 font-medium whitespace-nowrap ${
            activeTab === 'news'
              ? 'text-blue-500 border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          News & Sources
        </button>
        <button
          onClick={() => router.push('/dashboard/smtp-settings')}
          className="px-6 py-3 font-medium whitespace-nowrap text-gray-400 hover:text-gray-300 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          SMTP Settings
        </button>
      </div>

      {/* Content */}
      <main className="p-6">
        {activeTab === 'users' && (
          <div className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-700">
              <h2 className="text-lg font-semibold text-white">All Users</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Username</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-700/50">
                      <td className="px-6 py-4 text-sm text-white">{u.username}</td>
                      <td className="px-6 py-4 text-sm text-gray-300">{u.email}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded text-xs ${
                          u.role === 'SUPER_ADMIN' ? 'bg-purple-600' :
                          u.role === 'ADMIN' ? 'bg-blue-600' : 'bg-gray-600'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded text-xs ${
                          u.isActive ? 'bg-green-600' : 'bg-red-600'
                        }`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {user?.role === 'SUPER_ADMIN' && u.id !== user.id && (
                          <button
                            onClick={() => deleteUser(u.id)}
                            className="text-red-500 hover:text-red-400"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'charts' && (
          <div>
            <div className="mb-4">
              <button
                onClick={() => router.push('/publish-chart')}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                + Publish New Chart
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publishedCharts.map((chart) => (
                <div key={chart.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-white">{chart.title}</h3>
                    {chart.isPinned && (
                      <span className="px-2 py-1 bg-yellow-600 text-white rounded text-xs">Pinned</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mb-2">{chart.description}</p>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-gray-500">{chart.symbol} - {chart.timeframe}</span>
                    {chart.pattern && (
                      <span className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded text-xs">
                        {chart.pattern.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs mb-3">
                    <span className={`px-2 py-1 rounded ${chart.isActive ? 'bg-green-600' : 'bg-gray-600'}`}>
                      {chart.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className={`px-2 py-1 rounded ${chart.isPublished ? 'bg-blue-600' : 'bg-gray-600'}`}>
                      {chart.isPublished ? 'Published' : 'Draft'}
                    </span>
                    {chart.showOnDashboard && (
                      <span className="px-2 py-1 bg-purple-600 rounded text-xs">Dashboard</span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 mb-3">
                    <div>Views: {chart.viewCount || 0} | Likes: {chart.likeCount || 0}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => router.push(`/publish-chart?edit=${chart.id}`)}
                      className="px-3 py-1 bg-cyan-600 text-white rounded hover:bg-cyan-700 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => togglePublishChart(chart.id, chart.isPublished)}
                      className={`px-3 py-1 rounded hover:opacity-80 text-sm ${
                        chart.isPublished ? 'bg-orange-600 text-white' : 'bg-green-600 text-white'
                      }`}
                    >
                      {chart.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      onClick={() => toggleActiveChart(chart.id)}
                      className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-500 text-sm"
                    >
                      Toggle Active
                    </button>
                    <button
                      onClick={() => deleteChart(chart.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {publishedCharts.length === 0 && (
              <div className="bg-gray-800 rounded-lg p-12 text-center">
                <p className="text-gray-400">No charts published yet. Click "Publish New Chart" to create one.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="bg-gray-800 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-700">
              <h2 className="text-lg font-semibold text-white">User Alerts</h2>
              <p className="text-sm text-gray-400 mt-1">Manage all user price and pattern alerts</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Symbol</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Condition</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {alerts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                        No alerts found
                      </td>
                    </tr>
                  ) : (
                    alerts.map((alert) => (
                      <tr key={alert.id} className="hover:bg-gray-700/50">
                        <td className="px-6 py-4 text-sm text-white">{alert.user?.email || 'Unknown'}</td>
                        <td className="px-6 py-4 text-sm text-gray-300">{alert.type}</td>
                        <td className="px-6 py-4 text-sm text-gray-300">{alert.symbol}</td>
                        <td className="px-6 py-4 text-sm text-gray-300">
                          {alert.targetPrice && `Price: ${alert.targetPrice}`}
                          {alert.pattern && `Pattern: ${alert.pattern}`}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded text-xs ${
                            alert.triggered ? 'bg-green-600' : alert.isActive ? 'bg-blue-600' : 'bg-gray-600'
                          }`}>
                            {alert.triggered ? 'Triggered' : alert.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <button
                            onClick={() => deleteAlert(alert.id)}
                            className="text-red-500 hover:text-red-400"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'research' && (
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">Coin Picks</h2>
                  <p className="text-sm text-gray-400 mt-1">Curated cryptocurrency analysis and recommendations</p>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">
                  + Add Coin Pick
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                {coinPicks.length === 0 ? (
                  <div className="col-span-full text-center py-8 text-gray-400">
                    No coin picks found
                  </div>
                ) : (
                  coinPicks.map((pick) => (
                    <div key={pick.id} className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{pick.symbol}</h3>
                          <p className="text-sm text-gray-400">{pick.coinName}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs ${
                          pick.sentiment === 'BULLISH' ? 'bg-green-600' :
                          pick.sentiment === 'BEARISH' ? 'bg-red-600' : 'bg-gray-600'
                        }`}>
                          {pick.sentiment}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300 mb-3 line-clamp-2">{pick.analysis}</p>
                      <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                        <div>
                          <span className="text-gray-400">Entry:</span>
                          <span className="text-white ml-1">${pick.entryPrice}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Target:</span>
                          <span className="text-green-400 ml-1">${pick.targetPrice}</span>
                        </div>
                        <div>
                          <span className="text-gray-400">Stop:</span>
                          <span className="text-red-400 ml-1">${pick.stopLoss}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button className="flex-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
                          Edit
                        </button>
                        <button
                          onClick={() => deleteCoinPick(pick.id)}
                          className="flex-1 px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'news' && (
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">News Sources</h2>
                  <p className="text-sm text-gray-400 mt-1">Manage RSS feeds and news sources</p>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">
                  + Add News Source
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">URL</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {newsSources.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                          No news sources configured
                        </td>
                      </tr>
                    ) : (
                      newsSources.map((source) => (
                        <tr key={source.id} className="hover:bg-gray-700/50">
                          <td className="px-6 py-4 text-sm text-white">{source.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">{source.url}</td>
                          <td className="px-6 py-4 text-sm text-gray-300">{source.category}</td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-2 py-1 rounded text-xs ${
                              source.isActive ? 'bg-green-600' : 'bg-gray-600'
                            }`}>
                              {source.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <button
                              onClick={() => deleteNewsSource(source.id)}
                              className="text-red-500 hover:text-red-400"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-700">
                <h2 className="text-lg font-semibold text-white">Recent News Articles</h2>
                <p className="text-sm text-gray-400 mt-1">Latest cryptocurrency news from configured sources</p>
              </div>
              <div className="divide-y divide-gray-700">
                {newsArticles.length === 0 ? (
                  <div className="px-6 py-8 text-center text-gray-400">
                    No news articles found
                  </div>
                ) : (
                  newsArticles.slice(0, 10).map((article) => (
                    <div key={article.id} className="px-6 py-4 hover:bg-gray-700/30">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-white font-medium mb-1">{article.title}</h3>
                          <p className="text-sm text-gray-400 mb-2 line-clamp-2">{article.description}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{article.source}</span>
                            <span>{article.category}</span>
                            <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteNewsArticle(article.id)}
                          className="ml-4 text-red-500 hover:text-red-400 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Published News for Dashboard */}
            <div className="bg-gray-800 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">Published News for Dashboard</h2>
                  <p className="text-sm text-gray-400 mt-1">Create news items with URL iframe or HTML content to display on user dashboard</p>
                </div>
                <button
                  onClick={() => setShowNewsForm(!showNewsForm)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                >
                  {showNewsForm ? 'Cancel' : '+ Publish News'}
                </button>
              </div>

              {/* News Creation Form */}
              {showNewsForm && (
                <div className="p-6 bg-gray-750 border-b border-gray-700">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-300 mb-2">Title *</label>
                      <input
                        type="text"
                        value={newsForm.title}
                        onChange={(e) => setNewsForm({...newsForm, title: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="News title"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-300 mb-2">Subtitle</label>
                      <input
                        type="text"
                        value={newsForm.subtitle}
                        onChange={(e) => setNewsForm({...newsForm, subtitle: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Optional subtitle"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Content Type *</label>
                      <select
                        value={newsForm.contentType}
                        onChange={(e) => setNewsForm({...newsForm, contentType: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="URL">URL (iframe)</option>
                        <option value="HTML">HTML Content</option>
                        <option value="HYBRID">Both URL & HTML</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                      <input
                        type="text"
                        value={newsForm.category}
                        onChange={(e) => setNewsForm({...newsForm, category: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Market, Tech, Regulation"
                      />
                    </div>

                    {(newsForm.contentType === 'URL' || newsForm.contentType === 'HYBRID') && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-300 mb-2">Source URL *</label>
                        <input
                          type="url"
                          value={newsForm.sourceUrl}
                          onChange={(e) => setNewsForm({...newsForm, sourceUrl: e.target.value})}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="https://example.com/article"
                        />
                        <p className="text-xs text-gray-500 mt-1">This URL will be displayed in an iframe</p>
                      </div>
                    )}

                    {(newsForm.contentType === 'HTML' || newsForm.contentType === 'HYBRID') && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-300 mb-2">HTML Content *</label>
                        <textarea
                          value={newsForm.htmlContent}
                          onChange={(e) => setNewsForm({...newsForm, htmlContent: e.target.value})}
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                          rows={8}
                          placeholder="<div>Your HTML content here...</div>"
                        />
                        <p className="text-xs text-gray-500 mt-1">Custom HTML will be rendered as-is</p>
                      </div>
                    )}

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-300 mb-2">Thumbnail URL</label>
                      <input
                        type="url"
                        value={newsForm.thumbnail}
                        onChange={(e) => setNewsForm({...newsForm, thumbnail: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-300 mb-2">Excerpt</label>
                      <textarea
                        value={newsForm.excerpt}
                        onChange={(e) => setNewsForm({...newsForm, excerpt: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="Short summary for cards..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Tags (comma-separated)</label>
                      <input
                        type="text"
                        value={newsForm.tags}
                        onChange={(e) => setNewsForm({...newsForm, tags: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="crypto, bitcoin, analysis"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Related Symbols (comma-separated)</label>
                      <input
                        type="text"
                        value={newsForm.relatedSymbols}
                        onChange={(e) => setNewsForm({...newsForm, relatedSymbols: e.target.value})}
                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="BTC, ETH, SOL"
                      />
                    </div>

                    <div className="md:col-span-2 flex items-center space-x-6">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={newsForm.isPinned}
                          onChange={(e) => setNewsForm({...newsForm, isPinned: e.target.checked})}
                          className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-300">Pin to top</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={newsForm.showInDashboard}
                          onChange={(e) => setNewsForm({...newsForm, showInDashboard: e.target.checked})}
                          className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-300">Show in Dashboard</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={newsForm.showInNewsPage}
                          onChange={(e) => setNewsForm({...newsForm, showInNewsPage: e.target.checked})}
                          className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-300">Show in News Page</span>
                      </label>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <button
                      onClick={createPublishedNews}
                      disabled={!newsForm.title || (newsForm.contentType === 'URL' && !newsForm.sourceUrl) || (newsForm.contentType === 'HTML' && !newsForm.htmlContent)}
                      className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                      Publish News
                    </button>
                    <button
                      onClick={() => setShowNewsForm(false)}
                      className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Published News List */}
              <div className="divide-y divide-gray-700">
                {publishedNews.length === 0 ? (
                  <div className="px-6 py-8 text-center text-gray-400">
                    No published news yet. Create your first one!
                  </div>
                ) : (
                  publishedNews.map((news) => (
                    <div key={news.id} className="px-6 py-4 hover:bg-gray-700/30">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-white font-medium">{news.title}</h3>
                            {news.isPinned && (
                              <span className="px-2 py-0.5 bg-yellow-600 text-xs rounded">Pinned</span>
                            )}
                            <span className={`px-2 py-0.5 text-xs rounded ${
                              news.isPublished ? 'bg-green-600' : 'bg-gray-600'
                            }`}>
                              {news.isPublished ? 'Published' : 'Draft'}
                            </span>
                            <span className="px-2 py-0.5 bg-blue-600 text-xs rounded">{news.contentType}</span>
                          </div>
                          {news.subtitle && <p className="text-sm text-gray-400 mb-2">{news.subtitle}</p>}
                          {news.excerpt && <p className="text-sm text-gray-500 mb-2 line-clamp-2">{news.excerpt}</p>}
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            {news.category && <span>📁 {news.category}</span>}
                            {news.tags && news.tags.length > 0 && (
                              <span>🏷️ {news.tags.join(', ')}</span>
                            )}
                            <span>👁️ {news.viewCount} views</span>
                            <span>{new Date(news.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="ml-4 flex flex-col gap-2">
                          <button
                            onClick={() => togglePublish(news.id, news.isPublished)}
                            className={`px-3 py-1 text-sm rounded ${
                              news.isPublished
                                ? 'bg-yellow-600 hover:bg-yellow-700'
                                : 'bg-green-600 hover:bg-green-700'
                            } text-white`}
                          >
                            {news.isPublished ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            onClick={() => deletePublishedNews(news.id)}
                            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
