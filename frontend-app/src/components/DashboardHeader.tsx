'use client'

import React from 'react'
import { useAuthStore } from '@/stores/auth-store'
import { useLanguage } from '@/contexts/LanguageContext'
import Navigation from './Navigation'

export default function DashboardHeader() {
  const { user, logout } = useAuthStore()
  const { t } = useLanguage()

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="relative backdrop-blur-2xl bg-gradient-to-r from-gray-900/95 via-gray-800/95 to-gray-900/95 dark:from-gray-900/95 dark:via-gray-800/95 dark:to-gray-900/95 bg-white/95 border-b border-cyan-500/20 shadow-xl shadow-cyan-500/10">
        {/* Top brand bar */}
        <div className="px-6 py-4 border-b border-cyan-500/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl blur-lg opacity-50"></div>
                  <div className="relative w-12 h-12 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold text-cyan-400 leading-tight">
                    {t('header.brand')}
                  </span>
                </div>
              </div>
              <span className="px-4 py-1.5 bg-gradient-to-r from-cyan-500/30 to-purple-500/30 border border-cyan-400/40 text-cyan-300 text-xs font-bold rounded-full backdrop-blur-xl shadow-lg shadow-cyan-500/30 animate-pulse">
                {t('header.pro')}
              </span>
            </div>

            <div className="flex items-center space-x-4">
              {user && (
                <>
                  <div className="flex items-center space-x-3 px-4 py-2 rounded-xl backdrop-blur-xl bg-white/5 border border-cyan-500/30">
                    <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse shadow-lg shadow-cyan-500/50" />
                    <span className="text-gray-200 text-sm font-medium">
                      {user.username || user.email}
                    </span>
                  </div>
                  <button
                    onClick={logout}
                    className="group relative px-5 py-2.5 rounded-xl overflow-hidden transition-all duration-300 hover:scale-105"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-500 opacity-90 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="relative text-white text-sm font-medium flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>{t('header.logout')}</span>
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <Navigation />

        {/* Bottom glow */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      </div>
    </header>
  )
}
