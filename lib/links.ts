import type { AppLocale } from "@/lib/locale";

/** Rutas internas. Un unico sitio para cambiar slugs. */
export const ROUTES = {
  home: "/",
  july: "/julio/",
  registration: "/inscripcion/",
  products: "/campus/",
  product: (slug: string) => `/campus/${slug}/`,
  cart: "/carrito/",
  checkout: "/finalizar-compra/",
  confirmation: "/pedido/confirmacion/",
  mockPayment: "/pago-simulado/",
} as const;

/** Antepone el idioma a una ruta interna. Deja intactas las externas y anclas. */
export function href(locale: AppLocale, path: string): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${p === "/" ? "/" : p}`;
}
