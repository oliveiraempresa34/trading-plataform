'use client'

import Link from 'next/link'
import LetterGlitch from './ui/LetterGlitch'

interface ComingSoonProps {
  title: string
  description: string
  backLink?: string
}

export default function ComingSoon({ title, description, backLink = '/dashboard' }: ComingSoonProps) {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      <LetterGlitch opacity={0.1} glitchSpeed={80} />

      <div className="relative z-10 text-center px-4">
        <div className="backdrop-blur-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-3xl shadow-2xl shadow-black/50 p-12 max-w-2xl mx-auto">
          <div className="mb-8">
            <div className="inline-block mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-violet-500 rounded-2xl blur-xl opacity-75 animate-pulse"></div>
                <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-blue-500 via-violet-500 to-pink-600 rounded-2xl flex items-center justify-center">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-400 via-violet-400 to-pink-400 bg-clip-text text-transparent mb-4">
              {title}
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              {description}
            </p>
            <p className="text-sm text-gray-400">
              This feature is currently under development and will be available soon.
            </p>
          </div>

          <Link href={backLink} className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl text-white font-semibold hover:from-blue-500 hover:to-violet-500 transition-all duration-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
