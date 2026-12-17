import { WORDPRESS_URL } from "@/lib/config";

/**
 * Punto unico donde se construyen las URLs del API REST de WordPress
 * (equivalente a lib/wp-api.ts de villarrealcf-web).
 *
 *   wpUrl("/wp/v2/pages", { slug: "aviso-legal", lang: "en" })
 *   wpUrl("/wc/v3/products", { per_page: 50 })
 *
 * Los valores undefined/null/"" se omiten.
 */
export function wpUrl(
  route: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  let r = route.trim();
  if (!r.startsWith("/")) r = "/" + r;
  r = r.replace(/^\/wp-json/i, "");

  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v === undefined || v === null || v === "") continue;
    qs.set(k, String(v));
  }
  const query = qs.toString();
  return `${WORDPRESS_URL}/wp-json${r}${query ? "?" + query : ""}`;
}
