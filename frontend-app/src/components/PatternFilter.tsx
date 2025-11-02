'use client'

import { useState } from 'react'
import { ChartPattern, PATTERN_LABELS, PATTERN_CATEGORIES, getPatternsByCategory } from '@/lib/chart-patterns'

interface PatternFilterProps {
  onPatternSelect: (pattern: ChartPattern | null) => void
  selectedPattern: ChartPattern | null
}

export default function PatternFilter({ onPatternSelect, selectedPattern }: PatternFilterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const handlePatternClick = (pattern: ChartPattern) => {
    if (selectedPattern === pattern) {
      onPatternSelect(null)
    } else {
      onPatternSelect(pattern)
    }
    setIsOpen(false)
  }

  return (
    <div className="relative">
      {/* Filter Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        <span>
          {selectedPattern
            ? `Filtro: ${PATTERN_LABELS[selectedPattern].pt}`
            : 'Filtrar por Padrão'}
        </span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-gray-800 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
          {/* Clear Filter */}
          {selectedPattern && (
            <button
              onClick={() => {
                onPatternSelect(null)
                setIsOpen(false)
              }}
              className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 border-b border-gray-700"
            >
              ✕ Limpar Filtro
            </button>
          )}

          {/* Categories */}
          <div className="p-2">
            {PATTERN_CATEGORIES.map((category) => (
              <div key={category} className="mb-2">
                <button
                  onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
                  className="w-full text-left px-3 py-2 text-sm font-semibold text-gray-300 hover:bg-gray-700 rounded-md flex items-center justify-between"
                >
                  <span>{category}</span>
                  <span className="text-xs">
                    {selectedCategory === category ? '▼' : '▶'}
                  </span>
                </button>

                {/* Patterns in Category */}
                {selectedCategory === category && (
                  <div className="ml-3 mt-1 space-y-1">
                    {getPatternsByCategory(category).map((pattern) => {
                      const info = PATTERN_LABELS[pattern]
                      const isSelected = selectedPattern === pattern

                      return (
                        <button
                          key={pattern}
                          onClick={() => handlePatternClick(pattern)}
                          className={`w-full text-left px-3 py-2 text-sm rounded-md flex items-center justify-between transition-colors ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-300 hover:bg-gray-700'
                          }`}
                        >
                          <span className="flex items-center space-x-2">
                            <span>{info.icon}</span>
                            <span>{info.pt}</span>
                          </span>
                          {info.bullish !== null && (
                            <span className={`text-xs ${info.bullish ? 'text-green-400' : 'text-red-400'}`}>
                              {info.bullish ? '↗ Alta' : '↘ Baixa'}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
