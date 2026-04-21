import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { toNumber } from '@/utils';
export const useCartStore = create()(persist((set, get) => ({
    items: [],
    addItem: (menuItem, quantity = 1) => {
        set((state) => {
            const existing = state.items.find((c) => c.menuItemId === menuItem.id);
            if (existing) {
                return {
                    items: state.items.map((c) => c.menuItemId === menuItem.id ? { ...c, quantity: c.quantity + quantity } : c),
                };
            }
            return {
                items: [
                    ...state.items,
                    {
                        menuItemId: menuItem.id,
                        name: menuItem.name,
                        price: menuItem.price,
                        imageUrl: menuItem.imageUrl,
                        quantity,
                    },
                ],
            };
        });
    },
    removeItem: (menuItemId) => set({ items: get().items.filter((i) => i.menuItemId !== menuItemId) }),
    updateQuantity: (menuItemId, quantity) => {
        if (quantity <= 0) {
            set({ items: get().items.filter((i) => i.menuItemId !== menuItemId) });
            return;
        }
        set({
            items: get().items.map((i) => i.menuItemId === menuItemId ? { ...i, quantity } : i),
        });
    },
    setItemNotes: (menuItemId, notes) => set({
        items: get().items.map((i) => i.menuItemId === menuItemId ? { ...i, notes } : i),
    }),
    clearCart: () => set({ items: [] }),
    totalAmount: () => get().items.reduce((sum, item) => sum + toNumber(item.price) * item.quantity, 0),
}), {
    name: 'cart-store',
    storage: createJSONStorage(() => localStorage),
}));
