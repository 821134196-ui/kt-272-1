import { create } from 'zustand'
import { Address, GiftboxTemplate, GiftboxCustomization } from '../types'

interface SelfState {
  selectedTemplate: GiftboxTemplate | null
  customization: GiftboxCustomization | null
  selectedAddress: Address | null
  addresses: Address[]
  setSelectedTemplate: (template: GiftboxTemplate | null) => void
  setCustomization: (customization: GiftboxCustomization | null) => void
  updateSelectedItems: (groupId: string, itemIds: string[]) => void
  setSelectedAddress: (address: Address | null) => void
  setAddresses: (addresses: Address[]) => void
  addAddress: (address: Address) => void
  updateAddress: (address: Address) => void
  removeAddress: (id: string) => void
  resetCustomization: () => void
}

export const useSelfStore = create<SelfState>((set, get) => ({
  selectedTemplate: null,
  customization: null,
  selectedAddress: null,
  addresses: [],
  setSelectedTemplate: (template) => {
    const selectedItems: Record<string, string[]> = {}
    if (template) {
      template.groups.forEach((group) => {
        selectedItems[group.id] = []
      })
    }
    set({
      selectedTemplate: template,
      customization: template
        ? {
            templateId: template.id,
            selectedItems,
            totalPrice: template.basePrice
          }
        : null
    })
  },
  setCustomization: (customization) => set({ customization }),
  updateSelectedItems: (groupId, itemIds) => {
    const { customization, selectedTemplate } = get()
    if (!customization || !selectedTemplate) return

    const newSelectedItems = {
      ...customization.selectedItems,
      [groupId]: itemIds
    }

    let totalPrice = selectedTemplate.basePrice
    selectedTemplate.groups.forEach((group) => {
      const selected = newSelectedItems[group.id] || []
      selected.forEach((itemId) => {
        const item = group.items.find((i) => i.id === itemId)
        if (item) {
          totalPrice += item.price
        }
      })
    })

    set({
      customization: {
        ...customization,
        selectedItems: newSelectedItems,
        totalPrice
      }
    })
  },
  setSelectedAddress: (address) => set({ selectedAddress: address }),
  setAddresses: (addresses) => set({ addresses }),
  addAddress: (address) =>
    set((state) => ({
      addresses: address.isDefault
        ? [address, ...state.addresses.map((a) => ({ ...a, isDefault: false }))]
        : [...state.addresses, address]
    })),
  updateAddress: (address) =>
    set((state) => ({
      addresses: state.addresses.map((a) =>
        a.id === address.id
          ? address
          : address.isDefault
          ? { ...a, isDefault: false }
          : a
      ),
      selectedAddress:
        state.selectedAddress?.id === address.id ? address : state.selectedAddress
    })),
  removeAddress: (id) =>
    set((state) => ({
      addresses: state.addresses.filter((a) => a.id !== id),
      selectedAddress: state.selectedAddress?.id === id ? null : state.selectedAddress
    })),
  resetCustomization: () =>
    set({
      selectedTemplate: null,
      customization: null,
      selectedAddress: null
    })
}))
