import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, AuthTokens } from '@/types'

interface AuthStore {
  user: User | null
  tokens: AuthTokens | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setTokens: (tokens: AuthTokens | null) => void
  setLoading: (loading: boolean) => void
  logout: () => void
  isAuthenticated: () => boolean
  isAdmin: () => boolean
  isVendor: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isLoading: false,

      setUser: (user) => set({ user }),
      setTokens: (tokens) => set({ tokens }),
      setLoading: (isLoading) => set({ isLoading }),

      logout: () => {
        set({ user: null, tokens: null })
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_tokens')
          localStorage.removeItem('auth_user')
        }
      },

      isAuthenticated: () => {
        const { user, tokens } = get()
        return !!(user && tokens?.access)
      },

      isAdmin: () => {
        const { user } = get()
        return user?.role === 'admin'
      },

      isVendor: () => {
        const { user } = get()
        return user?.role === 'vendor' || user?.role === 'admin'
      },
    }),
    {
      name: 'auth_store',
      partialize: (state) => ({ user: state.user, tokens: state.tokens }),
    }
  )
)
