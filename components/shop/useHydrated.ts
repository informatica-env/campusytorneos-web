"use client";

import { useSyncExternalStore } from "react";

/** true solo en el cliente (evita desajustes al leer el carrito de localStorage). */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
