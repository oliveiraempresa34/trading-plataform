'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import Cookies from 'js-cookie'

type Language = 'en' | 'pt'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const translations = {
  en: {
    // Header
    'header.brand': 'TERMINAL PRICING',
    'header.pro': 'PRO',
    'header.logout': 'Logout',

    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.analytics': 'Analytics',
    'nav.trade': 'DEX Trading',
    'nav.research': 'Research',
    'nav.news': 'News & Events',
    'nav.analytics.published': 'Published Charts',
    'nav.analytics.published.desc': 'View expert chart analysis with Fibonacci & patterns',
    'nav.analytics.screener': 'Crypto Screener',
    'nav.analytics.screener.desc': 'Filter cryptocurrencies by indicators',
    'nav.analytics.patterns': 'Pattern Detection',
    'nav.analytics.patterns.desc': 'Automated chart pattern recognition',
    'nav.analytics.signals': 'Technical Signals',
    'nav.analytics.signals.desc': 'Buy/sell signals with confidence scores',
    'nav.research.coinpicks': 'Coin Picks',
    'nav.research.coinpicks.desc': 'Curated cryptocurrency analysis',
    'nav.research.whale': 'Whale Tracker',
    'nav.research.whale.desc': 'Track large transactions',
    'nav.research.reports': 'Market Reports',
    'nav.research.reports.desc': 'Weekly & monthly analysis',

    // Dashboard
    'dashboard.interval': 'Interval',
    'dashboard.live': 'Live',
    'dashboard.loading': 'Loading chart...',
    'dashboard.error': 'Failed to load chart data',
    'dashboard.reload': 'Reload',
    'dashboard.connected': 'Connected to Binance WebSocket',
    'dashboard.realtime': 'Real-time data from CoinGecko & CryptoCompare',
    'dashboard.klinechart': 'KLineChart Pro v9.8+',
    'dashboard.copyright': 'Terminal Pricing © 2025',
    'dashboard.single': 'Single Chart',
    'dashboard.multi': 'Multi Chart',
    'dashboard.fullscreen': 'Fullscreen',
    'dashboard.fullscreenTitle': 'Fullscreen Charts',
    'dashboard.singleChartBtn': 'Single Chart',
    'dashboard.twoCharts': '2 Charts',
    'dashboard.fourCharts': '4 Charts Grid',
    'dashboard.exitFullscreen': 'Exit Fullscreen (ESC)',
    'dashboard.realtimeBinance': 'Real-time data from Binance',
    'dashboard.pressEsc': 'Press ESC to exit fullscreen',
    'dashboard.chartsActive': 'Charts Active',
    'dashboard.chart': 'Chart',

    // Chart Tools
    'chart.indicators': 'INDICATORS',
    'chart.tools': 'DRAWING TOOLS',
    'chart.active': 'Active',
    'chart.clearDrawings': 'Clear All Drawings',
    'chart.indicators.ma': 'Moving Average',
    'chart.indicators.ema': 'Exponential MA',
    'chart.indicators.vol': 'Volume',
    'chart.indicators.macd': 'MACD',
    'chart.indicators.boll': 'Bollinger Bands',
    'chart.indicators.kdj': 'KDJ Indicator',
    'chart.indicators.rsi': 'RSI',
    'chart.tools.horizontal': 'Horizontal Line',
    'chart.tools.vertical': 'Vertical Line',
    'chart.tools.trend': 'Trend Line',
    'chart.tools.ray': 'Ray Line',
    'chart.tools.segment': 'Segment',
    'chart.tools.price': 'Price Line',
    'chart.tools.channel': 'Price Channel',
    'chart.tools.parallel': 'Parallel Line',
    'chart.tools.fibonacci': 'Fibonacci',
    'chart.tools.rectangle': 'Rectangle',
    'chart.tools.circle': 'Circle',
    'chart.tools.parallelogram': 'Parallelogram',
    'chart.tools.triangle': 'Triangle',

    // Login/Register
    'auth.login': 'Sign In',
    'auth.register': 'Create Account',
    'auth.email': 'Email Address',
    'auth.password': 'Password',
    'auth.username': 'Username',
    'auth.firstName': 'First Name',
    'auth.lastName': 'Last Name',
    'auth.signingIn': 'Signing in...',
    'auth.creatingAccount': 'Creating account...',
    'auth.newTo': 'New to Terminal Pricing?',
    'auth.alreadyMember': 'Already a member?',
    'auth.createAccount': 'Create an account',
    'auth.signInAccount': 'Sign in to your account',
    'auth.joinToday': 'Join',
    'auth.today': 'Today',
    'auth.professionalPlatform': 'Professional Trading Platform',
    'auth.uptime': 'Uptime',
    'auth.support': 'Support',
    'auth.secure': 'Secure',
    'auth.platform': 'Platform',
    'auth.free': 'Free',
    'auth.toStart': 'To Start',
    'auth.proFeatures': 'Pro',
    'auth.features': 'Features',
    'auth.access': 'Access',

    // Settings
    'settings.title': 'Account Settings',
    'settings.profile': 'Profile',
    'settings.security': 'Security',
    'settings.appearance': 'Appearance',
    'settings.advanced': 'Advanced',
    'settings.profile.title': 'Profile Information',
    'settings.profile.firstName': 'First Name',
    'settings.profile.lastName': 'Last Name',
    'settings.profile.phone': 'Phone Number',
    'settings.profile.update': 'Update Profile',
    'settings.profile.updating': 'Updating...',
    'settings.password.title': 'Change Password',
    'settings.password.current': 'Current Password',
    'settings.password.new': 'New Password',
    'settings.password.confirm': 'Confirm New Password',
    'settings.password.change': 'Change Password',
    'settings.password.changing': 'Changing...',
    'settings.email.title': 'Change Email',
    'settings.email.new': 'New Email Address',
    'settings.email.change': 'Change Email',
    'settings.email.changing': 'Changing...',
    'settings.appearance.title': 'Appearance Settings',
    'settings.appearance.theme': 'Theme',
    'settings.appearance.theme.dark': 'Dark',
    'settings.appearance.theme.light': 'Light',
    'settings.appearance.language': 'Language',
    'settings.appearance.timezone': 'Timezone',
    'settings.appearance.update': 'Update Settings',
    'settings.appearance.updating': 'Updating...',
    'settings.2fa.title': 'Two-Factor Authentication',
    'settings.2fa.status': '2FA Status',
    'settings.2fa.enabled': 'Enabled',
    'settings.2fa.disabled': 'Disabled',
    'settings.2fa.enable': 'Enable 2FA',
    'settings.2fa.disable': 'Disable 2FA',
    'settings.2fa.scan': 'Scan this QR code with your authenticator app',
    'settings.2fa.enterCode': 'Enter the 6-digit code from your app',
    'settings.2fa.verify': 'Verify & Enable',
    'settings.2fa.cancel': 'Cancel',
    'settings.advanced.title': 'Advanced Settings',
    'settings.advanced.delete': 'Delete Account',
    'settings.advanced.deleteWarning': 'This action cannot be undone. This will permanently delete your account and remove all associated data.',
    'settings.advanced.deleteConfirm': 'Delete My Account',
  },
  pt: {
    // Header
    'header.brand': 'TERMINAL PRICING',
    'header.pro': 'PRO',
    'header.logout': 'Sair',

    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.analytics': 'Análises',
    'nav.trade': 'Trade DEX',
    'nav.research': 'Pesquisa',
    'nav.news': 'Notícias e Eventos',
    'nav.analytics.published': 'Gráficos Publicados',
    'nav.analytics.published.desc': 'Análise de gráficos com Fibonacci e padrões',
    'nav.analytics.screener': 'Screener Cripto',
    'nav.analytics.screener.desc': 'Filtre criptomoedas por indicadores',
    'nav.analytics.patterns': 'Detecção de Padrões',
    'nav.analytics.patterns.desc': 'Reconhecimento automático de padrões',
    'nav.analytics.signals': 'Sinais Técnicos',
    'nav.analytics.signals.desc': 'Sinais de compra/venda com scores de confiança',
    'nav.research.coinpicks': 'Análise de Moedas',
    'nav.research.coinpicks.desc': 'Análise curada de criptomoedas',
    'nav.research.whale': 'Rastreador de Baleias',
    'nav.research.whale.desc': 'Rastreie grandes transações',
    'nav.research.reports': 'Relatórios de Mercado',
    'nav.research.reports.desc': 'Análises semanais e mensais',

    // Dashboard
    'dashboard.interval': 'Intervalo',
    'dashboard.live': 'Ao Vivo',
    'dashboard.loading': 'Carregando gráfico...',
    'dashboard.error': 'Falha ao carregar dados do gráfico',
    'dashboard.reload': 'Recarregar',
    'dashboard.connected': 'Conectado ao WebSocket Binance',
    'dashboard.realtime': 'Dados em tempo real do CoinGecko & CryptoCompare',
    'dashboard.klinechart': 'KLineChart Pro v9.8+',
    'dashboard.copyright': 'Terminal Pricing © 2025',
    'dashboard.single': 'Gráfico Único',
    'dashboard.multi': 'Multi Gráfico',
    'dashboard.fullscreen': 'Tela Cheia',
    'dashboard.fullscreenTitle': 'Gráficos em Tela Cheia',
    'dashboard.singleChartBtn': 'Gráfico Único',
    'dashboard.twoCharts': '2 Gráficos',
    'dashboard.fourCharts': 'Grade de 4 Gráficos',
    'dashboard.exitFullscreen': 'Sair da Tela Cheia (ESC)',
    'dashboard.realtimeBinance': 'Dados em tempo real da Binance',
    'dashboard.pressEsc': 'Pressione ESC para sair da tela cheia',
    'dashboard.chartsActive': 'Gráficos Ativos',
    'dashboard.chart': 'Gráfico',

    // Chart Tools
    'chart.indicators': 'INDICADORES',
    'chart.tools': 'FERRAMENTAS DE DESENHO',
    'chart.active': 'Ativos',
    'chart.clearDrawings': 'Limpar Todos os Desenhos',
    'chart.indicators.ma': 'Média Móvel',
    'chart.indicators.ema': 'Média Móvel Exponencial',
    'chart.indicators.vol': 'Volume',
    'chart.indicators.macd': 'MACD',
    'chart.indicators.boll': 'Bandas de Bollinger',
    'chart.indicators.kdj': 'Indicador KDJ',
    'chart.indicators.rsi': 'RSI',
    'chart.tools.horizontal': 'Linha Horizontal',
    'chart.tools.vertical': 'Linha Vertical',
    'chart.tools.trend': 'Linha de Tendência',
    'chart.tools.ray': 'Linha Ray',
    'chart.tools.segment': 'Segmento',
    'chart.tools.price': 'Linha de Preço',
    'chart.tools.channel': 'Canal de Preço',
    'chart.tools.parallel': 'Linha Paralela',
    'chart.tools.fibonacci': 'Fibonacci',
    'chart.tools.rectangle': 'Retângulo',
    'chart.tools.circle': 'Círculo',
    'chart.tools.parallelogram': 'Paralelogramo',
    'chart.tools.triangle': 'Triângulo',

    // Login/Register
    'auth.login': 'Entrar',
    'auth.register': 'Criar Conta',
    'auth.email': 'Endereço de E-mail',
    'auth.password': 'Senha',
    'auth.username': 'Usuário',
    'auth.firstName': 'Primeiro Nome',
    'auth.lastName': 'Sobrenome',
    'auth.signingIn': 'Entrando...',
    'auth.creatingAccount': 'Criando conta...',
    'auth.newTo': 'Novo no Terminal Pricing?',
    'auth.alreadyMember': 'Já é membro?',
    'auth.createAccount': 'Criar uma conta',
    'auth.signInAccount': 'Entre na sua conta',
    'auth.joinToday': 'Junte-se',
    'auth.today': 'Hoje',
    'auth.professionalPlatform': 'Plataforma de Trading Profissional',
    'auth.uptime': 'Tempo Online',
    'auth.support': 'Suporte',
    'auth.secure': 'Segura',
    'auth.platform': 'Plataforma',
    'auth.free': 'Grátis',
    'auth.toStart': 'Para Começar',
    'auth.proFeatures': 'Pro',
    'auth.features': 'Recursos',
    'auth.access': 'Acesso',

    // Settings
    'settings.title': 'Configurações da Conta',
    'settings.profile': 'Perfil',
    'settings.security': 'Segurança',
    'settings.appearance': 'Aparência',
    'settings.advanced': 'Avançado',
    'settings.profile.title': 'Informações do Perfil',
    'settings.profile.firstName': 'Primeiro Nome',
    'settings.profile.lastName': 'Sobrenome',
    'settings.profile.phone': 'Número de Telefone',
    'settings.profile.update': 'Atualizar Perfil',
    'settings.profile.updating': 'Atualizando...',
    'settings.password.title': 'Alterar Senha',
    'settings.password.current': 'Senha Atual',
    'settings.password.new': 'Nova Senha',
    'settings.password.confirm': 'Confirmar Nova Senha',
    'settings.password.change': 'Alterar Senha',
    'settings.password.changing': 'Alterando...',
    'settings.email.title': 'Alterar E-mail',
    'settings.email.new': 'Novo Endereço de E-mail',
    'settings.email.change': 'Alterar E-mail',
    'settings.email.changing': 'Alterando...',
    'settings.appearance.title': 'Configurações de Aparência',
    'settings.appearance.theme': 'Tema',
    'settings.appearance.theme.dark': 'Escuro',
    'settings.appearance.theme.light': 'Claro',
    'settings.appearance.language': 'Idioma',
    'settings.appearance.timezone': 'Fuso Horário',
    'settings.appearance.update': 'Atualizar Configurações',
    'settings.appearance.updating': 'Atualizando...',
    'settings.2fa.title': 'Autenticação de Dois Fatores',
    'settings.2fa.status': 'Status 2FA',
    'settings.2fa.enabled': 'Ativado',
    'settings.2fa.disabled': 'Desativado',
    'settings.2fa.enable': 'Ativar 2FA',
    'settings.2fa.disable': 'Desativar 2FA',
    'settings.2fa.scan': 'Escaneie este código QR com seu aplicativo autenticador',
    'settings.2fa.enterCode': 'Digite o código de 6 dígitos do seu app',
    'settings.2fa.verify': 'Verificar e Ativar',
    'settings.2fa.cancel': 'Cancelar',
    'settings.advanced.title': 'Configurações Avançadas',
    'settings.advanced.delete': 'Excluir Conta',
    'settings.advanced.deleteWarning': 'Esta ação não pode ser desfeita. Isso excluirá permanentemente sua conta e removerá todos os dados associados.',
    'settings.advanced.deleteConfirm': 'Excluir Minha Conta',
  },
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('pt')

  useEffect(() => {
    // Load language from localStorage first, then cookie
    const localStorageLanguage = localStorage.getItem('language') as Language
    const savedLanguage = Cookies.get('language') as Language

    const preferredLanguage = localStorageLanguage || savedLanguage

    if (preferredLanguage && (preferredLanguage === 'en' || preferredLanguage === 'pt')) {
      setLanguageState(preferredLanguage)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    Cookies.set('language', lang, { expires: 365 })
    localStorage.setItem('language', lang)
  }

  const t = (key: string): string => {
    const translation = translations[language] as Record<string, string>
    return translation[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
