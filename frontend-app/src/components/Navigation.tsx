'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { useLanguage } from '@/contexts/LanguageContext'

interface NavTabProps {
  title: string
  href?: string
  icon: React.ReactNode
  isActive: boolean
  onClick?: () => void
  hasDropdown?: boolean
  isOpen?: boolean
}

interface DropdownMenuProps {
  title: string
  icon: React.ReactNode
  links: { href: string; label: string; description?: string }[]
  isActive: boolean
}

const spanVariants = {
  initial: { width: 0, opacity: 0 },
  animate: {
    width: 'auto',
    opacity: 1,
    transition: { delay: 0.05, duration: 0.2, ease: 'easeOut' as const },
  },
  exit: {
    width: 0,
    opacity: 0,
    transition: { duration: 0.1, ease: 'easeIn' as const },
  },
}

function NavTab({ title, href, icon, isActive, onClick, hasDropdown, isOpen }: NavTabProps) {
  const content = (
    <>
      {isActive && (
        <motion.div
          layoutId="pill"
          className="absolute inset-0 z-0 rounded-full bg-white dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-purple-500/20 backdrop-blur-sm border border-cyan-400/40 shadow-lg shadow-cyan-500/20"
          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
        />
      )}

      <span className="relative z-10 flex items-center gap-2">
        <span className="h-5 w-5 flex-shrink-0">{icon}</span>
        <AnimatePresence initial={false}>
          {isActive && (
            <motion.span
              variants={spanVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="overflow-hidden whitespace-nowrap"
            >
              {title}
            </motion.span>
          )}
        </AnimatePresence>
        {hasDropdown && (
          <svg
            className={`w-3 h-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </span>
    </>
  )

  const className = `relative z-10 flex items-center rounded-full px-4 py-2 text-sm font-medium transition-colors focus:outline-none ${
    isActive
      ? 'text-gray-900 dark:text-gray-900'
      : 'text-gray-700 dark:text-gray-700 hover:text-gray-900 dark:hover:text-gray-900'
  }`

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    )
  }

  return (
    <button onClick={onClick} className={className}>
      {content}
    </button>
  )
}

function DropdownMenu({ title, icon, links, isActive }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={dropdownRef}>
      <div ref={buttonRef}>
        <NavTab
          title={title}
          icon={icon}
          isActive={isActive || isOpen}
          onClick={() => setIsOpen(!isOpen)}
          hasDropdown
          isOpen={isOpen}
        />
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute left-0 mt-2 w-80 backdrop-blur-3xl bg-gray-900 border border-cyan-500/50 rounded-2xl shadow-2xl shadow-cyan-500/60 overflow-hidden"
          style={{ zIndex: 99999, position: 'absolute' }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20" />
          {links.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative block px-5 py-4 hover:bg-white/5 transition-all duration-300 border-b border-white/5 last:border-b-0 group"
              onClick={() => {
                setIsOpen(false)
                setSelected(index)
              }}
            >
              <div className="flex items-center justify-between">
                <div className="font-medium text-gray-100 group-hover:text-cyan-400 transition-colors">
                  {link.label}
                </div>
                <svg
                  className="w-4 h-4 text-gray-500 group-hover:text-cyan-400 opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              {link.description && (
                <div className="text-xs text-gray-400 mt-1 group-hover:text-gray-300 transition-colors">
                  {link.description}
                </div>
              )}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500 to-purple-500 transform scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
            </Link>
          ))}
        </motion.div>
      )}
    </div>
  )
}

export default function Navigation() {
  const pathname = usePathname()
  const { t } = useLanguage()
  const [selected, setSelected] = useState<string | null>('/dashboard')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setSelected(pathname)
  }, [pathname])

  const analyticsLinks = [
    { href: '/analytics', label: t('nav.analytics.published'), description: t('nav.analytics.published.desc') },
    { href: '/analytics/screener', label: t('nav.analytics.screener'), description: t('nav.analytics.screener.desc') },
    { href: '/analytics/patterns', label: t('nav.analytics.patterns'), description: t('nav.analytics.patterns.desc') },
    { href: '/analytics/signals', label: t('nav.analytics.signals'), description: t('nav.analytics.signals.desc') },
  ]

  const researchLinks = [
    { href: '/research/coin-picks', label: t('nav.research.coinpicks'), description: t('nav.research.coinpicks.desc') },
    { href: '/research/whale-tracker', label: t('nav.research.whale'), description: t('nav.research.whale.desc') },
    { href: '/research/reports', label: t('nav.research.reports'), description: t('nav.research.reports.desc') },
  ]

  const isAnalyticsActive = analyticsLinks.some(link => pathname === link.href)
  const isResearchActive = researchLinks.some(link => pathname === link.href)

  return (
    <nav className="relative backdrop-blur-xl bg-gradient-to-r from-gray-900/80 via-gray-800/80 to-gray-900/80">
      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-cyan-500/5 animate-gradient-x" />

      <div className="relative px-6 py-4">
        <div className="flex items-center justify-center">
          <div
            ref={containerRef}
            className="flex items-center gap-1 rounded-full border border-slate-200 bg-white/70 dark:bg-black dark:border-slate-700 p-1 shadow-md backdrop-blur-sm"
          >
            <NavTab
              title={t('nav.dashboard')}
              href="/dashboard"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              }
              isActive={selected === '/dashboard'}
            />

            <DropdownMenu
              title={t('nav.analytics')}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
              links={analyticsLinks}
              isActive={isAnalyticsActive}
            />

            <NavTab
              title={t('nav.trade')}
              href="/trade"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              }
              isActive={selected === '/trade'}
            />

            <DropdownMenu
              title={t('nav.research')}
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              }
              links={researchLinks}
              isActive={isResearchActive}
            />

            <NavTab
              title={t('nav.news')}
              href="/news"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              }
              isActive={selected === '/news'}
            />

            <NavTab
              title="Settings"
              href="/settings"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
              isActive={selected === '/settings'}
            />
          </div>
        </div>
      </div>
    </nav>
  )
}
