import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/schema/product";

export type CartItem = {
    product: Product;
    quantity: number;
};

type CartState = {
    items: CartItem[];
    add: (product: Product) => void;
    remove: (id: string) => void;
    inc: (id: string) => void;
    dec: (id: string) => void;
    clear: () => void;
};

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            items: [],

            add: (product) =>
                set((state) => {
                    const existing = state.items.find(
                        (i) => i.product.id === product.id
                    );
                    if (existing) {
                        // اگر قبلاً بود، فقط تعداد را زیاد کن
                        return {
                            items: state.items.map((i) =>
                                i.product.id === product.id
                                    ? { ...i, quantity: i.quantity + 1 }
                                    : i
                            ),
                        };
                    }
                    return { items: [...state.items, { product, quantity: 1 }] };
                }),

            remove: (id) =>
                set((state) => ({
                    items: state.items.filter((i) => i.product.id !== id),
                })),

            inc: (id) =>
                set((state) => ({
                    items: state.items.map((i) =>
                        i.product.id === id ? { ...i, quantity: i.quantity + 1 } : i
                    ),
                })),

            dec: (id) =>
                set((state) => ({
                    items: state.items
                        .map((i) =>
                            i.product.id === id
                                ? { ...i, quantity: i.quantity - 1 }
                                : i
                        )
                        .filter((i) => i.quantity > 0),
                })),

            clear: () => set({ items: [] }),
        }),
        { name: "cart-storage" } // کلید localStorage
    )
);

// ─── State مشتق‌شده: این‌ها State نیستند، از روی items حساب می‌شوند ───

export function useCartCount() {
    return useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
}

export function useCartTotal() {
    return useCartStore((s) =>
        s.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
    );
}