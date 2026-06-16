import { create } from 'zustand';

interface AppState {
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  selectedMenuKey: string;
  pageTitle: string;
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setSelectedMenuKey: (key: string) => void;
  setPageTitle: (title: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarCollapsed: false,
  theme: 'light',
  selectedMenuKey: 'dashboard',
  pageTitle: '仪表盘',

  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  setTheme: (theme) => set({ theme }),

  setSelectedMenuKey: (key) => set({ selectedMenuKey: key }),

  setPageTitle: (title) => set({ pageTitle: title })
}));
