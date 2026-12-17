/**
 * Configuracion central leida de variables de entorno.
 *
 * DATA_SOURCE
 *   "mock"       -> todo sale de lib/mocks (por defecto mientras no haya WP)
 *   "wordpress"  -> contenido de WordPress + catalogo/pedidos de WooCommerce
 *
 * Si DATA_SOURCE no esta definido se usa "wordpress" solo cuando hay
 * WORDPRESS_URL; en otro caso, "mock". Asi un despliegue sin configurar nunca
 * intenta llamar a un backend inexistente.
 */

function clean(url: string | undefined): string {
  return (url ?? "").trim().replace(/\/+$/, "");
}

export const WORDPRESS_URL = clean(process.env.WORDPRESS_URL ?? process.env.NEXT_PUBLIC_WORDPRESS_URL);

export const SITE_URL = clean(process.env.NEXT_PUBLIC_SITE_URL) || "http://localhost:3000";

export type DataSource = "mock" | "wordpress";

export function dataSource(): DataSource {
  const explicit = process.env.DATA_SOURCE;
  if (explicit === "mock" || explicit === "wordpress") return explicit;
  return WORDPRESS_URL ? "wordpress" : "mock";
}

export function isMockMode(): boolean {
  return dataSource() === "mock";
}

/** Tiempo de revalidacion por defecto (segundos) para lecturas de WordPress. */
export const REVALIDATE_SECONDS = Number(process.env.WP_REVALIDATE_SECONDS ?? 300);

/** Moneda de la tienda */
export const CURRENCY = "EUR";
