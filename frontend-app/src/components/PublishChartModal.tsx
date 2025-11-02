'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { captureChartSnapshot, generateChartThumbnail, ChartSnapshot } from '@/utils/chartSnapshot'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

interface PublishChartModalProps {
  chart: any
  symbol: string
  timeframe: string
  onClose: () => void
  onSuccess?: () => void
}

const CHART_PATTERNS = [
  { value: 'RISING_WEDGE', label: 'Cunha Ascendente' },
  { value: 'FALLING_WEDGE', label: 'Cunha Descendente' },
  { value: 'UPTREND', label: 'Tendência de Alta' },
  { value: 'DOWNTREND', label: 'Tendência de Baixa' },
  { value: 'SIDEWAYS', label: 'Lateral' },
  { value: 'SYMMETRIC_TRIANGLE', label: 'Triângulo Simétrico' },
  { value: 'ASCENDING_TRIANGLE', label: 'Triângulo Ascendente' },
  { value: 'DESCENDING_TRIANGLE', label: 'Triângulo Descendente' },
  { value: 'HEAD_AND_SHOULDERS', label: 'Ombro-Cabeça-Ombro' },
  { value: 'INVERSE_HEAD_SHOULDERS', label: 'OCO Invertido' },
  { value: 'DOUBLE_TOP', label: 'Topo Duplo' },
  { value: 'DOUBLE_BOTTOM', label: 'Fundo Duplo' },
  { value: 'TRIPLE_TOP', label: 'Topo Triplo' },
  { value: 'TRIPLE_BOTTOM', label: 'Fundo Triplo' },
  { value: 'FLAG', label: 'Bandeira' },
  { value: 'PENNANT', label: 'Flâmula' },
  { value: 'RECTANGLE', label: 'Retângulo' },
  { value: 'ASCENDING_CHANNEL', label: 'Canal Ascendente' },
  { value: 'DESCENDING_CHANNEL', label: 'Canal Descendente' },
  { value: 'HORIZONTAL_CHANNEL', label: 'Canal Horizontal' },
  { value: 'SUPPORT_LEVEL', label: 'Nível de Suporte' },
  { value: 'RESISTANCE_LEVEL', label: 'Nível de Resistência' },
  { value: 'BREAKOUT', label: 'Rompimento' },
  { value: 'BREAKDOWN', label: 'Quebra' },
  { value: 'CUP_AND_HANDLE', label: 'Xícara com Alça' },
  { value: 'FIBONACCI_RETRACEMENT', label: 'Retração de Fibonacci' },
  { value: 'CUSTOM', label: 'Personalizado' },
]

export default function PublishChartModal({ chart, symbol, timeframe, onClose, onSuccess }: PublishChartModalProps) {
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1) // 1: Basic Info, 2: Analysis, 3: Confirmation

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    pattern: '',
    patternTags: [] as string[],
    signalType: 'NEUTRAL',
    analysis: '',
    keyPoints: [''],
    targetPrice: '',
    stopLoss: '',
    isPinned: false,
    showOnDashboard: true,
    showOnLogin: false,
    showInFeed: true,
    priority: '0',
  })

  const [snapshot, setSnapshot] = useState<ChartSnapshot | null>(null)
  const [thumbnail, setThumbnail] = useState<string | null>(null)

  const captureChart = async () => {
    try {
      setLoading(true)
      const chartSnapshot = captureChartSnapshot(chart, symbol, timeframe, true)
      setSnapshot(chartSnapshot)

      const thumbDataUrl = await generateChartThumbnail(chart)
      setThumbnail(thumbDataUrl)

      setLoading(false)
      return true
    } catch (error) {
      console.error('Error capturing chart:', error)
      alert('Erro ao capturar gráfico. Tente novamente.')
      setLoading(false)
      return false
    }
  }

  const handleNext = async () => {
    if (step === 1) {
      if (!formData.title.trim()) {
        alert('Título é obrigatório')
        return
      }
      const success = await captureChart()
      if (success) setStep(2)
    } else if (step === 2) {
      setStep(3)
    }
  }

  const handlePublish = async () => {
    if (!snapshot) {
      alert('Erro: Snapshot do gráfico não encontrado')
      return
    }

    try {
      setLoading(true)

      const token = localStorage.getItem('token')
      if (!token) {
        alert('Você precisa estar autenticado')
        return
      }

      const publishData = {
        title: formData.title,
        description: formData.description || undefined,
        symbol,
        timeframe,
        overlays: snapshot.overlays,
        indicators: snapshot.indicators,
        settings: snapshot.settings,
        klineData: snapshot.klineData,
        pattern: formData.pattern || undefined,
        patternTags: formData.patternTags.filter(t => t.trim().length > 0),
        signalType: formData.signalType,
        analysis: formData.analysis || undefined,
        keyPoints: formData.keyPoints.filter(p => p.trim().length > 0),
        targetPrice: formData.targetPrice ? parseFloat(formData.targetPrice) : undefined,
        stopLoss: formData.stopLoss ? parseFloat(formData.stopLoss) : undefined,
        thumbnail: thumbnail || undefined,
        isPinned: formData.isPinned,
        showOnDashboard: formData.showOnDashboard,
        showOnLogin: formData.showOnLogin,
        showInFeed: formData.showInFeed,
        priority: parseInt(formData.priority),
        isPublished: true,
      }

      await axios.post(`${API_URL}/published-charts`, publishData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      alert('Análise publicada com sucesso!')
      onSuccess?.()
      onClose()
    } catch (error: any) {
      console.error('Error publishing chart:', error)
      alert(`Erro ao publicar análise: ${error.response?.data?.message || error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const addKeyPoint = () => {
    setFormData(prev => ({
      ...prev,
      keyPoints: [...prev.keyPoints, ''],
    }))
  }

  const updateKeyPoint = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      keyPoints: prev.keyPoints.map((p, i) => (i === index ? value : p)),
    }))
  }

  const removeKeyPoint = (index: number) => {
    setFormData(prev => ({
      ...prev,
      keyPoints: prev.keyPoints.filter((_, i) => i !== index),
    }))
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-gray-900 border border-cyan-500/30 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-b border-gray-700 p-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Publicar Análise de Gráfico</h2>
              <p className="text-sm text-gray-400 mt-1">
                {symbol} • {timeframe} • Passo {step} de 3
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-cyan-300 mb-4">Informações Básicas</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Título da Análise *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                    placeholder="Ex: BTC formando Cunha Ascendente - Rompimento iminente"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Descrição Resumida
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                    rows={3}
                    placeholder="Breve descrição do setup..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Padrão Principal
                    </label>
                    <select
                      value={formData.pattern}
                      onChange={(e) => setFormData({ ...formData, pattern: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">Selecione...</option>
                      {CHART_PATTERNS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Sinal
                    </label>
                    <select
                      value={formData.signalType}
                      onChange={(e) => setFormData({ ...formData, signalType: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="BULLISH">🟢 Alta (Bullish)</option>
                      <option value="BEARISH">🔴 Baixa (Bearish)</option>
                      <option value="NEUTRAL">⚪ Neutro</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Target Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.targetPrice}
                      onChange={(e) => setFormData({ ...formData, targetPrice: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Stop Loss
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.stopLoss}
                      onChange={(e) => setFormData({ ...formData, stopLoss: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Prioridade
                    </label>
                    <input
                      type="number"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-cyan-300 mb-4">Análise Detalhada</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Análise Completa
                  </label>
                  <textarea
                    value={formData.analysis}
                    onChange={(e) => setFormData({ ...formData, analysis: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                    rows={6}
                    placeholder="Descreva em detalhes sua análise técnica, incluindo fundamentos do padrão, contexto de mercado, níveis importantes, etc..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Pontos-Chave
                  </label>
                  {formData.keyPoints.map((point, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={point}
                        onChange={(e) => updateKeyPoint(index, e.target.value)}
                        className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                        placeholder={`Ponto ${index + 1}`}
                      />
                      {formData.keyPoints.length > 1 && (
                        <button
                          onClick={() => removeKeyPoint(index)}
                          className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={addKeyPoint}
                    className="mt-2 px-4 py-2 bg-cyan-500/20 text-cyan-300 rounded-lg hover:bg-cyan-500/30 transition-colors text-sm"
                  >
                    + Adicionar Ponto
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-cyan-300 mb-4">Confirmação e Visibilidade</h3>

                {thumbnail && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Preview do Gráfico
                    </label>
                    <img
                      src={thumbnail}
                      alt="Chart thumbnail"
                      className="w-full rounded-lg border border-gray-700"
                    />
                  </div>
                )}

                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.showOnDashboard}
                      onChange={(e) => setFormData({ ...formData, showOnDashboard: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span className="text-white">Mostrar no Dashboard</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.showOnLogin}
                      onChange={(e) => setFormData({ ...formData, showOnLogin: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span className="text-white">Mostrar no Login</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.showInFeed}
                      onChange={(e) => setFormData({ ...formData, showInFeed: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span className="text-white">Mostrar no Feed de Análises</span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isPinned}
                      onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-700 bg-gray-800 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span className="text-white font-semibold">📌 Fixar no Topo</span>
                  </label>
                </div>

                <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4 mt-6">
                  <h4 className="font-semibold text-white mb-2">Resumo:</h4>
                  <ul className="text-sm text-gray-300 space-y-1">
                    <li>• Título: {formData.title}</li>
                    <li>• Símbolo: {symbol}</li>
                    <li>• Timeframe: {timeframe}</li>
                    <li>• Padrão: {formData.pattern || 'Não definido'}</li>
                    <li>• Sinal: {formData.signalType}</li>
                    <li>• Desenhos capturados: {snapshot?.overlays.length || 0}</li>
                    <li>• Indicadores capturados: {snapshot?.indicators.length || 0}</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-700 p-4 flex items-center justify-between bg-gray-800/50">
            <div>
              {step > 1 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  disabled={loading}
                >
                  Voltar
                </button>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                disabled={loading}
              >
                Cancelar
              </button>

              {step < 3 ? (
                <button
                  onClick={handleNext}
                  className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-lg hover:from-cyan-500 hover:to-purple-500 transition-all flex items-center gap-2"
                  disabled={loading}
                >
                  {loading ? 'Capturando...' : 'Próximo'}
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={handlePublish}
                  className="px-6 py-2 bg-gradient-to-r from-green-600 to-cyan-600 text-white rounded-lg hover:from-green-500 hover:to-cyan-500 transition-all flex items-center gap-2"
                  disabled={loading}
                >
                  {loading ? 'Publicando...' : 'Publicar Análise'}
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
