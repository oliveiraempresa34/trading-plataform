import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import Cookies from 'js-cookie'

interface User {
  id: string
  email: string
  username: string
  role: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (token: string, user: User) => void
  logout: () => void
  setLoading: (loading: boolean) => void
  initializeAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      login: (token, user) => {
        Cookies.set('auth_token', token, { expires: 7 })
        set({ token, user, isAuthenticated: true, isLoading: false })
      },
      logout: () => {
        Cookies.remove('auth_token')
        set({ token: null, user: null, isAuthenticated: false })
      },
      setLoading: (loading) => set({ isLoading: loading }),
      initializeAuth: () => {
        const token = Cookies.get('auth_token')
        if (token) {
          // Token exists, verify and restore session
          fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          })
            .then((res) => res.json())
            .then((user) => {
              set({ token, user, isAuthenticated: true, isLoading: false })
            })
            .catch(() => {
              Cookies.remove('auth_token')
              set({ token: null, user: null, isAuthenticated: false, isLoading: false })
            })
        } else {
          set({ isLoading: false })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
)
