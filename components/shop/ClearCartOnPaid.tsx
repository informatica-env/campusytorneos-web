"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/useCartStore";

/** Vacia el carrito cuando el pedido que se acaba de pagar es el pendiente. */
export default function ClearCartOnPaid({ orderId }: { orderId: number }) {
  useEffect(() => {
    const s = useCartStore.getState();
    if (s.pendingOrderId === orderId) s.clear();
  }, [orderId]);
  return null;
}
