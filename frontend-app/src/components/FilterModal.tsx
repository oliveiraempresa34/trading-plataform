'use client'

import React, { useState } from 'react'

interface FilterModalProps {
  isOpen: boolean
  onClose: () => void
  onApply: (filters: any) => void
}

export default function FilterModal({ isOpen, onClose, onApply }: FilterModalProps) {
  const [filters, setFilters] = useState({
    marketCapMin: '',
    marketCapMax: '',
    volumeMin: '',
    volumeMax: '',
    priceChange24hMin: '',
    priceChange24hMax: '',
  })

  const handleApply = () => {
    const cleanedFilters: any = {}
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '') {
        cleanedFilters[key] = parseFloat(value)
      }
    })
    onApply(cleanedFilters)
    onClose()
  }

  const handleReset = () => {
    setFilters({
      marketCapMin: '',
      marketCapMax: '',
      volumeMin: '',
      volumeMax: '',
      priceChange24hMin: '',
      priceChange24hMax: '',
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Custom Filters</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Market Cap */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Market Cap (USD)
            </label>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                placeholder="Min"
                value={filters.marketCapMin}
                onChange={(e) => setFilters({ ...filters, marketCapMin: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.marketCapMax}
                onChange={(e) => setFilters({ ...filters, marketCapMax: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Volume */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              24h Volume (USD)
            </label>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                placeholder="Min"
                value={filters.volumeMin}
                onChange={(e) => setFilters({ ...filters, volumeMin: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.volumeMax}
                onChange={(e) => setFilters({ ...filters, volumeMax: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Price Change */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              24h Price Change (%)
            </label>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                placeholder="Min"
                value={filters.priceChange24hMin}
                onChange={(e) => setFilters({ ...filters, priceChange24hMin: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.priceChange24hMax}
                onChange={(e) => setFilters({ ...filters, priceChange24hMax: e.target.value })}
                className="bg-gray-700 text-white px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-4 mt-6 pt-6 border-t border-gray-700">
          <button
            onClick={handleReset}
            className="px-6 py-2 text-gray-300 hover:text-white transition-colors"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  )
}
