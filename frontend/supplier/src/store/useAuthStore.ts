import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, Supplier, LoginRequest, LoginResponse } from '@/types'
import { login as apiLogin, logout as apiLogout, getCurrentUser, getSupplierInfo } from '@/api/auth'

interface AuthState {
  token: string | null
  user: User | null
  supplier: Supplier | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (data: LoginRequest) => Promise<LoginResponse>
  logout: () => Promise<void>
  fetchUserInfo: () => Promise<void>
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      supplier: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (data: LoginRequest) => {
        set({ isLoading: true })
        try {
          const response = await apiLogin(data)
          set({
            token: response.token,
            user: response.user,
            supplier: response.supplier,
            isAuthenticated: true,
            isLoading: false
          })
          localStorage.setItem('supplier_token', response.token)
          localStorage.setItem('supplier_user', JSON.stringify(response.user))
          return response
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: async () => {
        set({ isLoading: true })
        try {
          await apiLogout()
        } catch (error) {
          console.error('Logout error:', error)
        } finally {
          get().clearAuth()
        }
      },

      fetchUserInfo: async () => {
        set({ isLoading: true })
        try {
          const [user, supplier] = await Promise.all([
            getCurrentUser(),
            getSupplierInfo()
          ])
          set({ user, supplier, isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      clearAuth: () => {
        set({
          token: null,
          user: null,
          supplier: null,
          isAuthenticated: false,
          isLoading: false
        })
        localStorage.removeItem('supplier_token')
        localStorage.removeItem('supplier_user')
      }
    }),
    {
      name: 'supplier-auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        supplier: state.supplier,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
)
