import type { Product, ProductAttribute, ProductVariation, OrderSummary, OrderStatus } from "@/types/commerce";
import type { WcMeta, WcOrder, WcProduct, WcVariation } from "./wc-types";

/**
 * Claves de metadatos del producto (campos ACF guardados en el producto).
 * Documentadas en docs/wordpress-woocommerce.md. Si en WordPress se crean
 * con otros nombres, basta con cambiarlas aqui.
 */
export const PRODUCT_META_KEYS = {
  kind: "campus_tipo", // "campus" | "torneo"
  startDate: "campus_fecha_inicio", // YYYYMMDD (ACF) o YYYY-MM-DD
  endDate: "campus_fecha_fin",
  location: "campus_ubicacion",
  ages: "campus_edades",
  schedule: "campus_horario",
  includes: "campus_incluye", // textarea, una linea por elemento
  sequra: "campus_sequra", // "1" para mostrar financiacion
} as const;

const toNumber = (v: string | number | undefined | null) => {
  const n = typeof v === "number" ? v : parseFloat(v ?? "");
  return Number.isFinite(n) ? n : 0;
};

function meta(list: WcMeta[], key: string): string | undefined {
  const found = list.find((m) => m.key === key);
  if (found == null || found.value == null || found.value === "") return undefined;
  return String(found.value);
}

/** ACF guarda las fechas como YYYYMMDD */
function acfDate(v: string | undefined): string | undefined {
  if (!v) return undefined;
  if (/^\d{8}$/.test(v)) return `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`;
  return v;
}

/** Slug estable para usar el nombre de atributo como clave */
export function attrKey(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function mapWcVariation(v: WcVariation): ProductVariation {
  return {
    id: v.id,
    attributes: Object.fromEntries(v.attributes.map((a) => [attrKey(a.name), a.option])),
    price: toNumber(v.price),
    regularPrice: toNumber(v.regular_price || v.price),
    stockStatus: v.purchasable === false ? "outofstock" : v.stock_status,
    stockQuantity: v.stock_quantity,
    sku: v.sku || undefined,
  };
}

export function mapWcProduct(p: WcProduct, variations: WcVariation[] = []): Product {
  const m = p.meta_data ?? [];
  const kindMeta = meta(m, PRODUCT_META_KEYS.kind);
  const kind =
    kindMeta === "torneo" || p.categories.some((c) => c.slug.includes("torneo")) ? "torneo" : "campus";

  const attributes: ProductAttribute[] = p.attributes
    .filter((a) => a.variation)
    .map((a) => ({
      name: attrKey(a.name),
      label: a.name,
      options: a.options.map((o) => ({ value: o, label: o })),
    }));

  const mappedVariations = variations.map(mapWcVariation);
  const prices = mappedVariations.map((v) => v.price).filter((n) => n > 0);

  return {
    id: p.id,
    slug: p.slug,
    kind,
    type: p.type === "variable" ? "variable" : "simple",
    name: p.name,
    shortDescription: p.short_description,
    description: p.description,
    images: p.images.map((i) => ({ src: i.src, alt: i.alt || p.name })),
    price: toNumber(p.price),
    regularPrice: toNumber(p.regular_price || p.price),
    priceRange: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : undefined,
    stockStatus: p.purchasable === false ? "outofstock" : p.stock_status,
    stockQuantity: p.stock_quantity,
    attributes,
    variations: mappedVariations,
    meta: {
      startDate: acfDate(meta(m, PRODUCT_META_KEYS.startDate)),
      endDate: acfDate(meta(m, PRODUCT_META_KEYS.endDate)),
      location: meta(m, PRODUCT_META_KEYS.location),
      ages: meta(m, PRODUCT_META_KEYS.ages),
      schedule: meta(m, PRODUCT_META_KEYS.schedule),
      includes: meta(m, PRODUCT_META_KEYS.includes)
        ?.split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      sequraEnabled: meta(m, PRODUCT_META_KEYS.sequra) === "1",
    },
    categories: p.categories.map((c) => ({ slug: c.slug, name: c.name })),
  };
}

const KNOWN_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "on-hold",
  "completed",
  "cancelled",
  "refunded",
  "failed",
];

export function mapWcOrder(o: WcOrder): OrderSummary {
  return {
    id: o.id,
    number: o.number,
    key: o.order_key,
    status: (KNOWN_STATUSES as string[]).includes(o.status) ? (o.status as OrderStatus) : "pending",
    total: toNumber(o.total),
    currency: o.currency,
    paymentMethod: o.payment_method,
    paymentMethodTitle: o.payment_method_title,
    billingEmail: o.billing.email,
    billingName: `${o.billing.first_name} ${o.billing.last_name}`.trim(),
    createdAt: o.date_created,
    paymentUrl: o.payment_url,
    lines: o.line_items.map((li) => ({
      name: li.name,
      total: toNumber(li.total),
      meta: li.meta_data
        .filter((md) => !md.key.startsWith("_"))
        .map((md) => ({
          label: md.display_key ?? md.key,
          value: md.display_value ?? String(md.value),
        })),
    })),
  };
}
