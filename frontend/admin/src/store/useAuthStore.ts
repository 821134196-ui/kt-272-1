import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { loginApi, logoutApi, getCurrentUserApi } from '@/api';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  permissions: string[];
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string | string[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      permissions: [],
      isAuthenticated: false,
      loading: false,

      login: async (username: string, password: string) => {
        set({ loading: true });
        try {
          const response = await loginApi({ username, password });
          const { accessToken, refreshToken, user, permissions } = response;
          set({
            user,
            accessToken,
            refreshToken,
            permissions: permissions || [],
            isAuthenticated: true,
            loading: false
          });
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await logoutApi();
        } finally {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            permissions: [],
            isAuthenticated: false
          });
        }
      },

      fetchCurrentUser: async () => {
        try {
          const response = await getCurrentUserApi();
          set({ user: response });
        } catch (error) {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            permissions: [],
            isAuthenticated: false
          });
          throw error;
        }
      },

      hasPermission: (permission: string) => {
        const { permissions, user } = get();
        if (user?.role === 'admin') return true;
        return permissions.includes(permission);
      },

      hasRole: (role: string | string[]) => {
        const { user } = get();
        if (!user) return false;
        if (Array.isArray(role)) {
          return role.includes(user.role);
        }
        return user.role === role;
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        permissions: state.permissions,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
