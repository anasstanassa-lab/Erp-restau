import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { User } from '@/types/api.types'

const AUTH_KEY = 'auth-storage'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  hasHydrated: boolean
  login: (token: string, user: User) => void
  logout: () => void
  setHasHydrated: (v: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      login: (token, user) =>
        set({ token, user, isAuthenticated: true }),
      logout: () => {
        set({ token: null, user: null, isAuthenticated: false })
        try {
          localStorage.removeItem(AUTH_KEY)
        } catch {
          /* ignore */
        }
      },
      setHasHydrated: (v) => set({ hasHydrated: v }),
    }),
    {
      name: AUTH_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        user: s.user,
        token: s.token,
        isAuthenticated: s.isAuthenticated,
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          try {
            localStorage.removeItem(AUTH_KEY)
          } catch {
            /* ignore */
          }
        }
        useAuthStore.getState().setHasHydrated(true)
      },
    }
  )
)

/** Hydratation persist : fiabilise `hasHydrated` si `onRehydrateStorage` ne se déclenche pas. */
try {
  if (useAuthStore.persist.hasHydrated()) {
    useAuthStore.getState().setHasHydrated(true)
  } else {
    useAuthStore.persist.onFinishHydration(() => {
      useAuthStore.getState().setHasHydrated(true)
    })
  }
} catch {
  useAuthStore.getState().setHasHydrated(true)
}

export function isClientUser(user: User | null): boolean {
  return user?.role === 'CLIENT'
}
