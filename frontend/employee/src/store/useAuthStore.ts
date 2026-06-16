import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, EmployeeQuota } from '../types'

interface AuthState {
  token: string | null
  user: User | null
  quota: EmployeeQuota | null
  setAuth: (token: string, user: User, quota: EmployeeQuota) => void
  setUser: (user: Partial<User>) => void
  setQuota: (quota: EmployeeQuota) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      quota: null,
      setAuth: (token, user, quota) => set({ token, user, quota }),
      setUser: (user) => set((state) => ({ user: state.user ? { ...state.user, ...user } : null })),
      setQuota: (quota) => set({ quota }),
      logout: () => set({ token: null, user: null, quota: null }),
      isAuthenticated: () => !!get().token
    }),
    {
      name: 'employee-auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        quota: state.quota
      })
    }
  )
)
