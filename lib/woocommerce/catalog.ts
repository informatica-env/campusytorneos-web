import "server-only";
import { cache } from "react";
import { isMockMode } from "@/lib/config";
import type { AppLocale } from "@/lib/locale";
import type { Product, ProductKind } from "@/types/commerce";
import { MOCK_PRODUCTS } from "@/lib/mocks/products";
import { wcFetch } from "./client";
import { mapWcProduct } from "./mappers";
import type { WcProduct, WcVariation } from "./wc-types";

/** Etiqueta de cache: /api/revalidate?tag=productos la invalida desde WordPress. */
export const PRODUCTS_TAG = "productos";

/**
 * Categoria de WooCommerce de la que salen los productos de la web.
 * Vacia = todos los productos publicados.
 */
const ROOT_CATEGORY = process.env.WC_PRODUCT_CATEGORY_ID;

async function fetchVariations(productId: number, revalidate?: number | false): Promise<WcVariation[]> {
  return wcFetch<WcVariation[]>(`/products/${productId}/variations`, {
    params: { per_page: 100 },
    tags: [PRODUCTS_TAG],
    revalidate,
  });
}

async function hydrate(p: WcProduct, revalidate?: number | false): Promise<Product> {
  const variations = p.type === "variable" ? await fetchVariations(p.id, revalidate) : [];
  return mapWcProduct(p, variations);
}

export const getProducts = cache(async (locale: AppLocale, kind?: ProductKind): Promise<Product[]> => {
  if (isMockMode()) {
    return MOCK_PRODUCTS.filter((p) => !kind || p.kind === kind);
  }
  const list = await wcFetch<WcProduct[]>("/products", {
    params: { status: "publish", per_page: 50, category: ROOT_CATEGORY, lang: locale, orderby: "menu_order", order: "asc" },
    tags: [PRODUCTS_TAG],
  });
  const products = await Promise.all(list.map((p) => hydrate(p)));
  return products.filter((p) => !kind || p.kind === kind);
});

export const getProductBySlug = cache(async (slug: string, locale: AppLocale): Promise<Product | null> => {
  if (isMockMode()) return MOCK_PRODUCTS.find((p) => p.slug === slug) ?? null;
  const list = await wcFetch<WcProduct[]>("/products", {
    params: { slug, status: "publish", lang: locale },
    tags: [PRODUCTS_TAG],
  });
  return list[0] ? hydrate(list[0]) : null;
});

/**
 * Lectura SIN cache, para validar precio y stock en el checkout.
 * Devuelve null si no existe o no esta publicado.
 */
export async function getProductForCheckout(id: number): Promise<Product | null> {
  if (isMockMode()) return MOCK_PRODUCTS.find((p) => p.id === id) ?? null;
  try {
    const p = await wcFetch<WcProduct>(`/products/${id}`, { revalidate: false });
    if (p.status !== "publish") return null;
    return hydrate(p, false);
  } catch {
    return null;
  }
}
