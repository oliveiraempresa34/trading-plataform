import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// API endpoints
export const cryptoApi = {
  // Screener
  screen: (params: any) => api.get('/crypto-screener/screen', { params }),

  // Patterns
  getActivePatterns: () => api.get('/patterns/active'),
  getPatternsBySymbol: (symbol: string) => api.get(`/patterns/symbol/${symbol}`),

  // Signals
  getAllSignals: () => api.get('/signals/summary/all'),
  getSignalsBySymbol: (symbol: string) => api.get(`/signals/summary/${symbol}`),

  // Alerts
  getAlerts: () => api.get('/alerts'),
  createAlert: (data: any) => api.post('/alerts', data),
  updateAlert: (id: string, data: any) => api.put(`/alerts/${id}`, data),
  deleteAlert: (id: string) => api.delete(`/alerts/${id}`),

  // DEX
  getQuote: (data: any) => api.post('/dex/quote', data),
  getRoutes: (data: any) => api.post('/dex/routes', data),

  // Research
  getCoinPicks: () => api.get('/research/coin-picks'),
  getWhaleTransactions: (params?: any) => api.get('/research/whale-tracker', { params }),
  getReports: () => api.get('/research/reports'),
  getValuations: () => api.get('/research/valuations'),
  getFeaturedProjects: () => api.get('/research/featured-projects'),

  // News & Events
  getNews: (params?: any) => api.get('/news', { params }),
  getEvents: (params?: any) => api.get('/events', { params }),

  // Published Charts
  getLoginCharts: () => api.get('/published-charts/login'),
  getAllPublishedCharts: () => api.get('/published-charts/public'),
  getChartById: (id: string) => api.get(`/published-charts/public/${id}`),
  incrementChartView: (id: string) => api.post(`/published-charts/public/${id}/view`),
}
