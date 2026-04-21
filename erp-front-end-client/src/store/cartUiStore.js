import { create } from 'zustand';
export const useCartUiStore = create((set) => ({
    drawerOpen: false,
    setDrawerOpen: (open) => set({ drawerOpen: open }),
    toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),
}));
