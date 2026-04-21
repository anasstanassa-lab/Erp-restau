import { create } from 'zustand'

/** État UI uniquement — le panier serveur vient de React Query `['cart']` */
interface CartUiState {
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  toggleDrawer: () => void
}

export const useCartUiStore = create<CartUiState>((set) => ({
  drawerOpen: false,
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),
}))
