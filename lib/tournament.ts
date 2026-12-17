import "server-only";
import { cache } from "react";
import { isMockMode } from "@/lib/config";
import type { AppLocale } from "@/lib/locale";
import { wcFetch } from "@/lib/woocommerce/client";
import type { WcProduct, WcVariation } from "@/lib/woocommerce/wc-types";
import { PRODUCTS_TAG } from "@/lib/woocommerce/catalog";
import mock from "@/lib/mocks/data/tournament.json";

/**
 * Configuracion de la inscripcion de equipos (AC CUP).
 *
 * En WooCommerce es UN producto variable (WC_TOURNAMENT_PRODUCT_SLUG) con
 * 6 variaciones identificadas por SKU:
 *
 *   ...-CONV-P0  convenido, sin entrada acompanante      (70 €)
 *   ...-CONV-P1  convenido, +1 entrada todo incluido     (89 €)
 *   ...-CONV-P2  convenido, +2 entradas todo incluido    (99 €)
 *   ...-GEN-P0 / -GEN-P1 / -GEN-P2   tarifa general      (85 / 99 / 109 €)
 *
 * Cada "pack" es la inscripcion de UN jugador/a: el pedido lleva cada
 * variacion con cantidad = numero de packs de ese tipo. Los precios los pone
 * WooCommerce; aqui solo se leen para mostrarlos.
 *
 * Semanas, categorias, dias de llegada y clubes convenidos viven en el campo
 * ACF `campus_torneo_config` del mismo producto (JSON, ver
 * docs/wordpress-woocommerce.md y lib/mocks/data/tournament.json).
 */

export type Tariff = "convenido" | "general";
export const PACKS = [0, 1, 2] as const;
export type PackIndex = (typeof PACKS)[number];

export interface TournamentWeek {
  id: string;
  start: string;
  end: string;
  arrivalDays: { id: string; label: string }[];
  categories: { id: string; name: string; birthYears: string }[];
}

/** Lo que necesita el formulario en el navegador. */
export interface TournamentPublic {
  edition: number;
  weeks: TournamentWeek[];
  clubs: { id: string; name: string }[];
  prices: Record<Tariff, [number, number, number]>;
}

/** Version de servidor: incluye los IDs de WooCommerce. */
export interface TournamentConfig extends TournamentPublic {
  productId: number;
  variationIds: Record<Tariff, [number, number, number]>;
}

type RawConfig = {
  edition: number;
  weeks: {
    id: string;
    start: string;
    end: string;
    arrivalDays: { id: string; labels: Record<string, string> }[];
    categories: { id: string; birthYears: string; names: Record<string, string> }[];
  }[];
  clubs: { id: string; name: string }[];
  tariffs?: Record<Tariff, number[]>;
};

function localize(raw: RawConfig, locale: AppLocale): Pick<TournamentPublic, "edition" | "weeks" | "clubs"> {
  return {
    edition: raw.edition,
    clubs: raw.clubs,
    weeks: raw.weeks.map((w) => ({
      id: w.id,
      start: w.start,
      end: w.end,
      arrivalDays: w.arrivalDays.map((d) => ({ id: d.id, label: d.labels[locale] ?? d.labels.es ?? d.id })),
      categories: w.categories.map((c) => ({ id: c.id, birthYears: c.birthYears, name: c.names[locale] ?? c.names.es })),
    })),
  };
}

const SKU_RE = /-(CONV|GEN)-P([012])$/i;

export const getTournament = cache(async (locale: AppLocale): Promise<TournamentConfig> => {
  if (isMockMode()) {
    const raw = mock as unknown as RawConfig;
    const t = raw.tariffs!;
    return {
      ...localize(raw, locale),
      productId: 900,
      prices: { convenido: t.convenido as [number, number, number], general: t.general as [number, number, number] },
      variationIds: { convenido: [901, 902, 903], general: [904, 905, 906] },
    };
  }

  const slug = process.env.WC_TOURNAMENT_PRODUCT_SLUG || (mock as { productSlug: string }).productSlug;
  const [product] = await wcFetch<WcProduct[]>("/products", { params: { slug, lang: locale }, tags: [PRODUCTS_TAG] });
  if (!product) throw new Error(`Producto de inscripcion "${slug}" no encontrado en WooCommerce`);

  const metaRaw = product.meta_data.find((m) => m.key === "campus_torneo_config")?.value;
  const raw: RawConfig = typeof metaRaw === "string" ? JSON.parse(metaRaw) : (metaRaw as RawConfig);
  if (!raw?.weeks) throw new Error("El producto de inscripcion no tiene campus_torneo_config");

  const variations = await wcFetch<WcVariation[]>(`/products/${product.id}/variations`, {
    params: { per_page: 20 },
    tags: [PRODUCTS_TAG],
  });

  const ids: Record<Tariff, [number, number, number]> = { convenido: [0, 0, 0], general: [0, 0, 0] };
  const prices: Record<Tariff, [number, number, number]> = { convenido: [0, 0, 0], general: [0, 0, 0] };
  for (const v of variations) {
    const m = v.sku?.match(SKU_RE);
    if (!m) continue;
    const tariff: Tariff = m[1].toUpperCase() === "CONV" ? "convenido" : "general";
    const pack = Number(m[2]) as PackIndex;
    ids[tariff][pack] = v.id;
    prices[tariff][pack] = parseFloat(v.price) || 0;
  }
  if ([...ids.convenido, ...ids.general].some((id) => !id)) {
    throw new Error("Faltan variaciones con SKU -CONV-P0..2 / -GEN-P0..2 en el producto de inscripcion");
  }

  return { ...localize(raw, locale), productId: product.id, variationIds: ids, prices };
});

export function toPublic(t: TournamentConfig): TournamentPublic {
  return { edition: t.edition, weeks: t.weeks, clubs: t.clubs, prices: t.prices };
}
