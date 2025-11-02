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

export const PATTERN_LABELS: Record<ChartPattern, { pt: string; en: string; category: string; bullish: boolean | null }> = {
  // Wedges
  [ChartPattern.RISING_WEDGE]: {
    pt: 'Cunha Ascendente',
    en: 'Rising Wedge',
    category: 'Cunhas',
    bullish: false,
  },
  [ChartPattern.FALLING_WEDGE]: {
    pt: 'Cunha Descendente',
    en: 'Falling Wedge',
    category: 'Cunhas',
    bullish: true,
  },

  // Trends
  [ChartPattern.UPTREND]: {
    pt: 'Tendência de Alta',
    en: 'Uptrend',
    category: 'Tendências',
    bullish: true,
  },
  [ChartPattern.DOWNTREND]: {
    pt: 'Tendência de Baixa',
    en: 'Downtrend',
    category: 'Tendências',
    bullish: false,
  },
  [ChartPattern.SIDEWAYS]: {
    pt: 'Lateral',
    en: 'Sideways',
    category: 'Tendências',
    bullish: null,
  },

  // Triangles
  [ChartPattern.SYMMETRIC_TRIANGLE]: {
    pt: 'Triângulo Simétrico',
    en: 'Symmetric Triangle',
    category: 'Triângulos',
    bullish: null,
  },
  [ChartPattern.ASCENDING_TRIANGLE]: {
    pt: 'Triângulo Ascendente',
    en: 'Ascending Triangle',
    category: 'Triângulos',
    bullish: true,
  },
  [ChartPattern.DESCENDING_TRIANGLE]: {
    pt: 'Triângulo Descendente',
    en: 'Descending Triangle',
    category: 'Triângulos',
    bullish: false,
  },

  // Reversal Patterns
  [ChartPattern.HEAD_AND_SHOULDERS]: {
    pt: 'Ombro-Cabeça-Ombro',
    en: 'Head and Shoulders',
    category: 'Reversão',
    bullish: false,
  },
  [ChartPattern.INVERSE_HEAD_SHOULDERS]: {
    pt: 'OCO Invertido',
    en: 'Inverse Head and Shoulders',
    category: 'Reversão',
    bullish: true,
  },
  [ChartPattern.DOUBLE_TOP]: {
    pt: 'Topo Duplo',
    en: 'Double Top',
    category: 'Reversão',
    bullish: false,
  },
  [ChartPattern.DOUBLE_BOTTOM]: {
    pt: 'Fundo Duplo',
    en: 'Double Bottom',
    category: 'Reversão',
    bullish: true,
  },
  [ChartPattern.TRIPLE_TOP]: {
    pt: 'Topo Triplo',
    en: 'Triple Top',
    category: 'Reversão',
    bullish: false,
  },
  [ChartPattern.TRIPLE_BOTTOM]: {
    pt: 'Fundo Triplo',
    en: 'Triple Bottom',
    category: 'Reversão',
    bullish: true,
  },

  // Continuation Patterns
  [ChartPattern.FLAG]: {
    pt: 'Bandeira',
    en: 'Flag',
    category: 'Continuação',
    bullish: null,
  },
  [ChartPattern.PENNANT]: {
    pt: 'Flâmula',
    en: 'Pennant',
    category: 'Continuação',
    bullish: null,
  },
  [ChartPattern.RECTANGLE]: {
    pt: 'Retângulo',
    en: 'Rectangle',
    category: 'Continuação',
    bullish: null,
  },

  // Channels
  [ChartPattern.ASCENDING_CHANNEL]: {
    pt: 'Canal Ascendente',
    en: 'Ascending Channel',
    category: 'Canais',
    bullish: true,
  },
  [ChartPattern.DESCENDING_CHANNEL]: {
    pt: 'Canal Descendente',
    en: 'Descending Channel',
    category: 'Canais',
    bullish: false,
  },
  [ChartPattern.HORIZONTAL_CHANNEL]: {
    pt: 'Canal Horizontal',
    en: 'Horizontal Channel',
    category: 'Canais',
    bullish: null,
  },

  // Harmonic Patterns
  [ChartPattern.GARTLEY]: {
    pt: 'Padrão Gartley',
    en: 'Gartley Pattern',
    category: 'Harmônicos',
    bullish: null,
  },
  [ChartPattern.BUTTERFLY]: {
    pt: 'Borboleta',
    en: 'Butterfly',
    category: 'Harmônicos',
    bullish: null,
  },
  [ChartPattern.BAT]: {
    pt: 'Morcego',
    en: 'Bat',
    category: 'Harmônicos',
    bullish: null,
  },
  [ChartPattern.CRAB]: {
    pt: 'Caranguejo',
    en: 'Crab',
    category: 'Harmônicos',
    bullish: null,
  },

  // Candlestick Patterns
  [ChartPattern.DOJI]: {
    pt: 'Doji',
    en: 'Doji',
    category: 'Candlestick',
    bullish: null,
  },
  [ChartPattern.HAMMER]: {
    pt: 'Martelo',
    en: 'Hammer',
    category: 'Candlestick',
    bullish: true,
  },
  [ChartPattern.SHOOTING_STAR]: {
    pt: 'Estrela Cadente',
    en: 'Shooting Star',
    category: 'Candlestick',
    bullish: false,
  },
  [ChartPattern.ENGULFING]: {
    pt: 'Engolfo',
    en: 'Engulfing',
    category: 'Candlestick',
    bullish: null,
  },

  // Support/Resistance
  [ChartPattern.SUPPORT_LEVEL]: {
    pt: 'Nível de Suporte',
    en: 'Support Level',
    category: 'Suporte/Resistência',
    bullish: true,
  },
  [ChartPattern.RESISTANCE_LEVEL]: {
    pt: 'Nível de Resistência',
    en: 'Resistance Level',
    category: 'Suporte/Resistência',
    bullish: false,
  },
  [ChartPattern.BREAKOUT]: {
    pt: 'Rompimento',
    en: 'Breakout',
    category: 'Suporte/Resistência',
    bullish: true,
  },
  [ChartPattern.BREAKDOWN]: {
    pt: 'Quebra',
    en: 'Breakdown',
    category: 'Suporte/Resistência',
    bullish: false,
  },

  // Other
  [ChartPattern.CUP_AND_HANDLE]: {
    pt: 'Xícara com Alça',
    en: 'Cup and Handle',
    category: 'Outros',
    bullish: true,
  },
  [ChartPattern.ROUNDING_BOTTOM]: {
    pt: 'Fundo Arredondado',
    en: 'Rounding Bottom',
    category: 'Outros',
    bullish: true,
  },
  [ChartPattern.FIBONACCI_RETRACEMENT]: {
    pt: 'Retração de Fibonacci',
    en: 'Fibonacci Retracement',
    category: 'Outros',
    bullish: null,
  },
  [ChartPattern.ELLIOTT_WAVE]: {
    pt: 'Ondas de Elliott',
    en: 'Elliott Wave',
    category: 'Outros',
    bullish: null,
  },
  [ChartPattern.CUSTOM]: {
    pt: 'Personalizado',
    en: 'Custom',
    category: 'Outros',
    bullish: null,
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
