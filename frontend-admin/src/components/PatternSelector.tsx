'use client'

import { useState } from 'react'
import { ChartPattern, PATTERN_LABELS, PATTERN_CATEGORIES, getPatternsByCategory } from '../lib/chart-patterns'

interface PatternSelectorProps {
  selectedPattern: ChartPattern | null
  selectedTags: string[]
  onPatternChange: (pattern: ChartPattern | null) => void
  onTagsChange: (tags: string[]) => void
}

export default function PatternSelector({
  selectedPattern,
  selectedTags,
  onPatternChange,
  onTagsChange,
}: PatternSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)

  const handleTagToggle = (pattern: ChartPattern) => {
    const patternKey = pattern as string
    if (selectedTags.includes(patternKey)) {
      onTagsChange(selectedTags.filter((t) => t !== patternKey))
    } else {
      onTagsChange([...selectedTags, patternKey])
    }
  }

  const filteredCategories = PATTERN_CATEGORIES.map((category) => {
    const patterns = getPatternsByCategory(category).filter((pattern) => {
      const info = PATTERN_LABELS[pattern]
      return (
        info.pt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        info.en.toLowerCase().includes(searchTerm.toLowerCase())
      )
    })
    return { category, patterns }
  }).filter((c) => c.patterns.length > 0)

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Padrão Principal
        </label>
        <select
          value={selectedPattern || ''}
          onChange={(e) => onPatternChange(e.target.value ? (e.target.value as ChartPattern) : null)}
          className="w-full px-4 py-2 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Selecione um padrão...</option>
          {Object.entries(PATTERN_LABELS).map(([key, value]) => (
            <option key={key} value={key}>
              {value.icon} {value.pt} - {value.category}
            </option>
          ))}
        </select>
        {selectedPattern && (
          <div className="mt-2 p-3 bg-gray-700 rounded-md">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">
                <span className="text-2xl mr-2">{PATTERN_LABELS[selectedPattern].icon}</span>
                <strong>{PATTERN_LABELS[selectedPattern].pt}</strong>
                <span className="text-gray-400 ml-2">({PATTERN_LABELS[selectedPattern].en})</span>
              </span>
              {PATTERN_LABELS[selectedPattern].bullish !== null && (
                <span
                  className={`px-2 py-1 text-xs rounded ${
                    PATTERN_LABELS[selectedPattern].bullish
                      ? 'bg-green-600 text-white'
                      : 'bg-red-600 text-white'
                  }`}
                >
                  {PATTERN_LABELS[selectedPattern].bullish ? 'Bullish ↗' : 'Bearish ↘'}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Tags Adicionais (Múltiplos Padrões)
        </label>

        {/* Search */}
        <input
          type="text"
          placeholder="Buscar padrões..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 mb-3 bg-gray-700 text-white rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Selected Tags */}
        {selectedTags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {selectedTags.map((tag) => {
              const pattern = tag as ChartPattern
              const info = PATTERN_LABELS[pattern]
              return (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-full"
                >
                  <span className="mr-1">{info.icon}</span>
                  {info.pt}
                  <button
                    type="button"
                    onClick={() => handleTagToggle(pattern)}
                    className="ml-2 text-white hover:text-red-300"
                  >
                    ×
                  </button>
                </span>
              )
            })}
          </div>
        )}

        {/* Pattern Selection by Category */}
        <div className="max-h-96 overflow-y-auto bg-gray-700 rounded-md p-3 space-y-2">
          {filteredCategories.map(({ category, patterns }) => (
            <div key={category}>
              <button
                type="button"
                onClick={() => setExpandedCategory(expandedCategory === category ? null : category)}
                className="w-full text-left px-3 py-2 bg-gray-600 hover:bg-gray-500 rounded-md flex items-center justify-between text-white font-medium"
              >
                <span>{category}</span>
                <span>{expandedCategory === category ? '▼' : '▶'}</span>
              </button>

              {expandedCategory === category && (
                <div className="mt-2 space-y-1 pl-4">
                  {patterns.map((pattern) => {
                    const info = PATTERN_LABELS[pattern]
                    const isSelected = selectedTags.includes(pattern as string)

                    return (
                      <label
                        key={pattern}
                        className="flex items-center space-x-2 p-2 hover:bg-gray-600 rounded-md cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleTagToggle(pattern)}
                          className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-lg">{info.icon}</span>
                        <span className="text-sm text-white flex-1">{info.pt}</span>
                        {info.bullish !== null && (
                          <span className={`text-xs ${info.bullish ? 'text-green-400' : 'text-red-400'}`}>
                            {info.bullish ? '↗' : '↘'}
                          </span>
                        )}
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
