import { create } from 'zustand'
import { Order, ShipmentBatch, Stock, StockWarning, ReplacementRequest, TrackingInfo, DashboardStats } from '@/types'
import { getDashboardStats } from '@/api/stock'
import { getPendingOrders, getStockingOrders, getReadyToShipOrders } from '@/api/production'
import { getPendingShipments } from '@/api/shipment'

interface SupplierState {
  dashboardStats: DashboardStats | null
  pendingOrders: Order[]
  stockingOrders: Order[]
  readyToShipOrders: Order[]
  pendingShipments: ShipmentBatch[]
  stocks: Stock[]
  stockWarnings: StockWarning[]
  replacementRequests: ReplacementRequest[]
  trackingList: TrackingInfo[]
  selectedOrders: string[]
  selectedBatches: string[]
  isLoading: boolean
  error: string | null
  
  fetchDashboardStats: () => Promise<void>
  fetchPendingOrders: () => Promise<void>
  fetchStockingOrders: () => Promise<void>
  fetchReadyToShipOrders: () => Promise<void>
  fetchPendingShipments: () => Promise<void>
  
  setSelectedOrders: (orderIds: string[]) => void
  toggleSelectedOrder: (orderId: string) => void
  clearSelectedOrders: () => void
  
  setSelectedBatches: (batchIds: string[]) => void
  toggleSelectedBatch: (batchId: string) => void
  clearSelectedBatches: () => void
  
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  dashboardStats: null,
  pendingOrders: [],
  stockingOrders: [],
  readyToShipOrders: [],
  pendingShipments: [],
  stocks: [],
  stockWarnings: [],
  replacementRequests: [],
  trackingList: [],
  selectedOrders: [],
  selectedBatches: [],
  isLoading: false,
  error: null
}

export const useSupplierStore = create<SupplierState>((set, get) => ({
  ...initialState,

  fetchDashboardStats: async () => {
    set({ isLoading: true, error: null })
    try {
      const stats = await getDashboardStats()
      set({ dashboardStats: stats, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
      throw error
    }
  },

  fetchPendingOrders: async () => {
    set({ isLoading: true, error: null })
    try {
      const result = await getPendingOrders({ page: 1, pageSize: 100 })
      set({ pendingOrders: result.list, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
      throw error
    }
  },

  fetchStockingOrders: async () => {
    set({ isLoading: true, error: null })
    try {
      const result = await getStockingOrders({ page: 1, pageSize: 100 })
      set({ stockingOrders: result.list, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
      throw error
    }
  },

  fetchReadyToShipOrders: async () => {
    set({ isLoading: true, error: null })
    try {
      const result = await getReadyToShipOrders({ page: 1, pageSize: 100 })
      set({ readyToShipOrders: result.list, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
      throw error
    }
  },

  fetchPendingShipments: async () => {
    set({ isLoading: true, error: null })
    try {
      const result = await getPendingShipments({ page: 1, pageSize: 100 })
      set({ pendingShipments: result.list, isLoading: false })
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false })
      throw error
    }
  },

  setSelectedOrders: (orderIds: string[]) => {
    set({ selectedOrders: orderIds })
  },

  toggleSelectedOrder: (orderId: string) => {
    const { selectedOrders } = get()
    const newSelected = selectedOrders.includes(orderId)
      ? selectedOrders.filter(id => id !== orderId)
      : [...selectedOrders, orderId]
    set({ selectedOrders: newSelected })
  },

  clearSelectedOrders: () => {
    set({ selectedOrders: [] })
  },

  setSelectedBatches: (batchIds: string[]) => {
    set({ selectedBatches: batchIds })
  },

  toggleSelectedBatch: (batchId: string) => {
    const { selectedBatches } = get()
    const newSelected = selectedBatches.includes(batchId)
      ? selectedBatches.filter(id => id !== batchId)
      : [...selectedBatches, batchId]
    set({ selectedBatches: newSelected })
  },

  clearSelectedBatches: () => {
    set({ selectedBatches: [] })
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading })
  },

  setError: (error: string | null) => {
    set({ error })
  },

  reset: () => {
    set(initialState)
  }
}))
