"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem } from "@/types/commerce";

/**
 * Carrito en el navegador (localStorage).
 *
 * Es deliberadamente "tonto": guarda que se quiere comprar y para quien, y los
 * precios solo como referencia visual. El precio real y el stock los decide
 * el servidor en /api/cart/quote y /api/checkout, y en ultima instancia
 * WooCommerce al crear el pedido.
 */

type CartState = {
  items: CartItem[];
  /** id del ultimo pedido creado (para vaciar el carrito al confirmarse) */
  pendingOrderId: number | null;
  add: (item: Omit<CartItem, "key">) => void;
  remove: (key: string) => void;
  clear: () => void;
  updatePrices: (prices: Record<string, number>) => void;
  setPendingOrder: (id: number | null) => void;
};

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      pendingOrderId: null,
      add: (item) => set((s) => ({ items: [...s.items, { ...item, key: newKey() }] })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [], pendingOrderId: null }),
      updatePrices: (prices) =>
        set((s) => ({
          items: s.items.map((i) => (prices[i.key] !== undefined ? { ...i, price: prices[i.key] } : i)),
        })),
      setPendingOrder: (id) => set({ pendingOrderId: id }),
    }),
    {
      name: "campus-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export const cartCount = (s: CartState) => s.items.length;
export const cartTotal = (s: CartState) => s.items.reduce((sum, i) => sum + i.price, 0);
