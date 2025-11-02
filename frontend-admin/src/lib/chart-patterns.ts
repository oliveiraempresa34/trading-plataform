export enum ChartPattern {
  // Wedges
  RISING_WEDGE = 'RISING_WEDGE',
  FALLING_WEDGE = 'FALLING_WEDGE',

  // Trends
  UPTREND = 'UPTREND',
  DOWNTREND = 'DOWNTREND',
  SIDEWAYS = 'SIDEWAYS',

  // Triangles
  SYMMETRIC_TRIANGLE = 'SYMMETRIC_TRIANGLE',
  ASCENDING_TRIANGLE = 'ASCENDING_TRIANGLE',
  DESCENDING_TRIANGLE = 'DESCENDING_TRIANGLE',

  // Reversal Patterns
  HEAD_AND_SHOULDERS = 'HEAD_AND_SHOULDERS',
  INVERSE_HEAD_SHOULDERS = 'INVERSE_HEAD_SHOULDERS',
  DOUBLE_TOP = 'DOUBLE_TOP',
  DOUBLE_BOTTOM = 'DOUBLE_BOTTOM',
  TRIPLE_TOP = 'TRIPLE_TOP',
  TRIPLE_BOTTOM = 'TRIPLE_BOTTOM',

  // Continuation Patterns
  FLAG = 'FLAG',
  PENNANT = 'PENNANT',
  RECTANGLE = 'RECTANGLE',

  // Channels
  ASCENDING_CHANNEL = 'ASCENDING_CHANNEL',
  DESCENDING_CHANNEL = 'DESCENDING_CHANNEL',
  HORIZONTAL_CHANNEL = 'HORIZONTAL_CHANNEL',

  // Harmonic Patterns
  GARTLEY = 'GARTLEY',
  BUTTERFLY = 'BUTTERFLY',
  BAT = 'BAT',
  CRAB = 'CRAB',

  // Candlestick Patterns
  DOJI = 'DOJI',
  HAMMER = 'HAMMER',
  SHOOTING_STAR = 'SHOOTING_STAR',
  ENGULFING = 'ENGULFING',

  // Support/Resistance
  SUPPORT_LEVEL = 'SUPPORT_LEVEL',
  RESISTANCE_LEVEL = 'RESISTANCE_LEVEL',
  BREAKOUT = 'BREAKOUT',
  BREAKDOWN = 'BREAKDOWN',

  // Other
  CUP_AND_HANDLE = 'CUP_AND_HANDLE',
  ROUNDING_BOTTOM = 'ROUNDING_BOTTOM',
  FIBONACCI_RETRACEMENT = 'FIBONACCI_RETRACEMENT',
  ELLIOTT_WAVE = 'ELLIOTT_WAVE',
  CUSTOM = 'CUSTOM',
}

export const PATTERN_LABELS: Record<ChartPattern, { pt: string; en: string; category: string; bullish: boolean | null; icon: string }> = {
  // Wedges
  [ChartPattern.RISING_WEDGE]: {
    pt: 'Cunha Ascendente',
    en: 'Rising Wedge',
    category: 'Cunhas',
    bullish: false,
    icon: '📈',
  },
  [ChartPattern.FALLING_WEDGE]: {
    pt: 'Cunha Descendente',
    en: 'Falling Wedge',
    category: 'Cunhas',
    bullish: true,
    icon: '📉',
  },

  // Trends
  [ChartPattern.UPTREND]: {
    pt: 'Tendência de Alta',
    en: 'Uptrend',
    category: 'Tendências',
    bullish: true,
    icon: '⬆️',
  },
  [ChartPattern.DOWNTREND]: {
    pt: 'Tendência de Baixa',
    en: 'Downtrend',
    category: 'Tendências',
    bullish: false,
    icon: '⬇️',
  },
  [ChartPattern.SIDEWAYS]: {
    pt: 'Lateral',
    en: 'Sideways',
    category: 'Tendências',
    bullish: null,
    icon: '↔️',
  },

  // Triangles
  [ChartPattern.SYMMETRIC_TRIANGLE]: {
    pt: 'Triângulo Simétrico',
    en: 'Symmetric Triangle',
    category: 'Triângulos',
    bullish: null,
    icon: '🔺',
  },
  [ChartPattern.ASCENDING_TRIANGLE]: {
    pt: 'Triângulo Ascendente',
    en: 'Ascending Triangle',
    category: 'Triângulos',
    bullish: true,
    icon: '🔼',
  },
  [ChartPattern.DESCENDING_TRIANGLE]: {
    pt: 'Triângulo Descendente',
    en: 'Descending Triangle',
    category: 'Triângulos',
    bullish: false,
    icon: '🔽',
  },

  // Reversal Patterns
  [ChartPattern.HEAD_AND_SHOULDERS]: {
    pt: 'Ombro-Cabeça-Ombro',
    en: 'Head and Shoulders',
    category: 'Reversão',
    bullish: false,
    icon: '👤',
  },
  [ChartPattern.INVERSE_HEAD_SHOULDERS]: {
    pt: 'OCO Invertido',
    en: 'Inverse Head and Shoulders',
    category: 'Reversão',
    bullish: true,
    icon: '🙃',
  },
  [ChartPattern.DOUBLE_TOP]: {
    pt: 'Topo Duplo',
    en: 'Double Top',
    category: 'Reversão',
    bullish: false,
    icon: 'Ⓜ️',
  },
  [ChartPattern.DOUBLE_BOTTOM]: {
    pt: 'Fundo Duplo',
    en: 'Double Bottom',
    category: 'Reversão',
    bullish: true,
    icon: 'Ⓦ',
  },
  [ChartPattern.TRIPLE_TOP]: {
    pt: 'Topo Triplo',
    en: 'Triple Top',
    category: 'Reversão',
    bullish: false,
    icon: '🏔️',
  },
  [ChartPattern.TRIPLE_BOTTOM]: {
    pt: 'Fundo Triplo',
    en: 'Triple Bottom',
    category: 'Reversão',
    bullish: true,
    icon: '⛰️',
  },

  // Continuation Patterns
  [ChartPattern.FLAG]: {
    pt: 'Bandeira',
    en: 'Flag',
    category: 'Continuação',
    bullish: null,
    icon: '🚩',
  },
  [ChartPattern.PENNANT]: {
    pt: 'Flâmula',
    en: 'Pennant',
    category: 'Continuação',
    bullish: null,
    icon: '🎏',
  },
  [ChartPattern.RECTANGLE]: {
    pt: 'Retângulo',
    en: 'Rectangle',
    category: 'Continuação',
    bullish: null,
    icon: '▭',
  },

  // Channels
  [ChartPattern.ASCENDING_CHANNEL]: {
    pt: 'Canal Ascendente',
    en: 'Ascending Channel',
    category: 'Canais',
    bullish: true,
    icon: '📊',
  },
  [ChartPattern.DESCENDING_CHANNEL]: {
    pt: 'Canal Descendente',
    en: 'Descending Channel',
    category: 'Canais',
    bullish: false,
    icon: '📉',
  },
  [ChartPattern.HORIZONTAL_CHANNEL]: {
    pt: 'Canal Horizontal',
    en: 'Horizontal Channel',
    category: 'Canais',
    bullish: null,
    icon: '📏',
  },

  // Harmonic Patterns
  [ChartPattern.GARTLEY]: {
    pt: 'Padrão Gartley',
    en: 'Gartley Pattern',
    category: 'Harmônicos',
    bullish: null,
    icon: '🦋',
  },
  [ChartPattern.BUTTERFLY]: {
    pt: 'Borboleta',
    en: 'Butterfly',
    category: 'Harmônicos',
    bullish: null,
    icon: '🦋',
  },
  [ChartPattern.BAT]: {
    pt: 'Morcego',
    en: 'Bat',
    category: 'Harmônicos',
    bullish: null,
    icon: '🦇',
  },
  [ChartPattern.CRAB]: {
    pt: 'Caranguejo',
    en: 'Crab',
    category: 'Harmônicos',
    bullish: null,
    icon: '🦀',
  },

  // Candlestick Patterns
  [ChartPattern.DOJI]: {
    pt: 'Doji',
    en: 'Doji',
    category: 'Candlestick',
    bullish: null,
    icon: '🕯️',
  },
  [ChartPattern.HAMMER]: {
    pt: 'Martelo',
    en: 'Hammer',
    category: 'Candlestick',
    bullish: true,
    icon: '🔨',
  },
  [ChartPattern.SHOOTING_STAR]: {
    pt: 'Estrela Cadente',
    en: 'Shooting Star',
    category: 'Candlestick',
    bullish: false,
    icon: '⭐',
  },
  [ChartPattern.ENGULFING]: {
    pt: 'Engolfo',
    en: 'Engulfing',
    category: 'Candlestick',
    bullish: null,
    icon: '🌊',
  },

  // Support/Resistance
  [ChartPattern.SUPPORT_LEVEL]: {
    pt: 'Nível de Suporte',
    en: 'Support Level',
    category: 'Suporte/Resistência',
    bullish: true,
    icon: '🟢',
  },
  [ChartPattern.RESISTANCE_LEVEL]: {
    pt: 'Nível de Resistência',
    en: 'Resistance Level',
    category: 'Suporte/Resistência',
    bullish: false,
    icon: '🔴',
  },
  [ChartPattern.BREAKOUT]: {
    pt: 'Rompimento',
    en: 'Breakout',
    category: 'Suporte/Resistência',
    bullish: true,
    icon: '🚀',
  },
  [ChartPattern.BREAKDOWN]: {
    pt: 'Quebra',
    en: 'Breakdown',
    category: 'Suporte/Resistência',
    bullish: false,
    icon: '💥',
  },

  // Other
  [ChartPattern.CUP_AND_HANDLE]: {
    pt: 'Xícara com Alça',
    en: 'Cup and Handle',
    category: 'Outros',
    bullish: true,
    icon: '☕',
  },
  [ChartPattern.ROUNDING_BOTTOM]: {
    pt: 'Fundo Arredondado',
    en: 'Rounding Bottom',
    category: 'Outros',
    bullish: true,
    icon: '🌙',
  },
  [ChartPattern.FIBONACCI_RETRACEMENT]: {
    pt: 'Retração de Fibonacci',
    en: 'Fibonacci Retracement',
    category: 'Outros',
    bullish: null,
    icon: '📐',
  },
  [ChartPattern.ELLIOTT_WAVE]: {
    pt: 'Ondas de Elliott',
    en: 'Elliott Wave',
    category: 'Outros',
    bullish: null,
    icon: '🌊',
  },
  [ChartPattern.CUSTOM]: {
    pt: 'Personalizado',
    en: 'Custom',
    category: 'Outros',
    bullish: null,
    icon: '✨',
  },
};

export const PATTERN_CATEGORIES = [
  'Cunhas',
  'Tendências',
  'Triângulos',
  'Reversão',
  'Continuação',
  'Canais',
  'Harmônicos',
  'Candlestick',
  'Suporte/Resistência',
  'Outros',
];

export function getPatternLabel(pattern: ChartPattern, lang: 'pt' | 'en' = 'pt'): string {
  return PATTERN_LABELS[pattern]?.[lang] || pattern;
}

export function getPatternsByCategory(category: string): ChartPattern[] {
  return Object.entries(PATTERN_LABELS)
    .filter(([_, value]) => value.category === category)
    .map(([key, _]) => key as ChartPattern);
}
