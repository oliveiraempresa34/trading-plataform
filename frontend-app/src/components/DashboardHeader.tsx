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
      <div className="relative backdrop-blur-2xl bg-gradient-to-r from-gray-900/98 via-gray-800/98 to-gray-900/98 border-b border-cyan-500/20 shadow-2xl shadow-black/20">
        {/* Animated gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-cyan-500/5 animate-gradient-x pointer-events-none" />

        {/* Top brand bar */}
        <div className="relative px-6 py-4 border-b border-cyan-500/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3 group">
                <div className="relative">
                  {/* Animated glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl blur-lg opacity-40 group-hover:opacity-70 transition-opacity duration-300 animate-pulse-slow"></div>
                  <div className="relative w-12 h-12 bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent leading-tight">
                    {t('header.brand')}
                  </span>
                  <span className="text-xs text-gray-500 font-medium">Professional Trading</span>
                </div>
              </div>

              {/* PRO Badge with animation */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full blur-md opacity-40 animate-pulse"></div>
                <span className="relative px-4 py-1.5 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2 border-cyan-400/50 text-cyan-300 text-xs font-black rounded-full backdrop-blur-xl shadow-lg flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping absolute"></span>
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>
                  {t('header.pro')}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {user && (
                <>
                  {/* User info card with hover effect */}
                  <div className="group flex items-center space-x-3 px-5 py-2.5 rounded-xl backdrop-blur-xl bg-gradient-to-r from-gray-800/60 to-gray-700/60 border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-cyan-500/20">
                    <div className="relative">
                      <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-lg shadow-cyan-500/50"></div>
                      <div className="absolute inset-0 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping"></div>
                    </div>
                    <span className="text-gray-100 text-sm font-semibold group-hover:text-white transition-colors">
                      {user.username || user.email}
                    </span>
                  </div>

                  {/* Logout button with enhanced design */}
                  <button
                    onClick={logout}
                    className="group relative px-5 py-2.5 rounded-xl overflow-hidden transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-red-500/40"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-500 opacity-90 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity blur-xl" />
                    <span className="relative text-white text-sm font-bold flex items-center space-x-2">
                      <svg className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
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

        {/* Bottom animated glow */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent animate-pulse-slow" />
      </div>
    </header>
  )
}
