'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/stores/auth-store'
import dynamic from 'next/dynamic'
import axios from 'axios'
import toast from 'react-hot-toast'

const ChartEditorFullscreen = dynamic(() => import('@/components/ChartEditorFullscreen'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-500 mx-auto mb-4"></div>
        <p className="text-cyan-400 text-lg font-bold">Loading Chart Editor...</p>
      </div>
    </div>
  )
})

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function PublishChartPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading, user, logout, token } = useAuthStore()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    } else if (!isLoading && isAuthenticated && user?.role !== 'ADMIN' && user?.role !== 'SUPER_ADMIN') {
      toast.error('Access denied. Admin privileges required.')
      router.push('/')
    }
  }, [isAuthenticated, isLoading, user, router])

  const handleSave = async (chartData: any) => {
    setSaving(true)
    try {
      console.log('🚀 Sending chart data to backend:', chartData)

      const response = await axios.post(`${API_URL}/published-charts`, chartData, {
        headers: { Authorization: `Bearer ${token}` }
      })

      console.log('✅ Chart published successfully:', response.data)

      toast.success('🎉 Chart published successfully!')
      setTimeout(() => {
        router.push('/dashboard')
      }, 1500)
    } catch (error: any) {
      console.error('❌ Error publishing chart:', error)
      console.error('Error response:', error.response?.data)
      console.error('Error status:', error.response?.status)

      const errorMessage = error.response?.data?.message ||
                          (Array.isArray(error.response?.data?.message) ? error.response.data.message.join(', ') : null) ||
                          error.message ||
                          'Failed to publish chart'

      toast.error(`Failed: ${errorMessage}`)
      setSaving(false)
    }
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-cyan-400 text-lg font-bold">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {saving && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[9999]">
          <div className="backdrop-blur-xl bg-gradient-to-br from-gray-800/90 to-gray-900/90 border border-cyan-500/30 p-12 rounded-2xl text-center shadow-2xl shadow-cyan-500/20">
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-cyan-500 mx-auto mb-6"></div>
            <p className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 text-2xl font-bold mb-2">
              Publishing Chart...
            </p>
            <p className="text-gray-400">Please wait while we save your analysis</p>
          </div>
        </div>
      )}

      <ChartEditorFullscreen onSave={handleSave} token={token!} />
    </>
  )
}
