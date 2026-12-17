import "server-only";
import { cache } from "react";
import { isMockMode, REVALIDATE_SECONDS } from "@/lib/config";
import { fetchUpstreamJson } from "@/lib/upstream-fetch";
import { wpUrl } from "@/lib/wp-api";
import type { AppLocale } from "@/lib/locale";
import type { Block, PageSlug, SiteSettings, WpPage } from "@/types/content";
import { mockLegalPage, mockPageBlocks, mockSettings } from "@/lib/mocks/content";

/**
 * Contenido editorial.
 *
 *   mock       -> lib/mocks/data/*.json (extraido de la web actual)
 *   WordPress  -> campus/v1/page/{slug}  (ACF Flexible Content "secciones")
 *                 campus/v1/settings     (pagina de opciones ACF)
 *                 wp/v2/pages?slug=      (paginas legales, contenido normal)
 *
 * Si WordPress falla, se sirven los datos de prueba y se avisa en consola
 * (solo fuera de produccion), para que la web nunca quede en blanco.
 */

export const CONTENT_TAG = "contenido";
const opts = { next: { revalidate: REVALIDATE_SECONDS, tags: [CONTENT_TAG] } };

function warn(what: string, error: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[content] ${what}: usando datos de prueba`, error instanceof Error ? error.message : error);
  }
}

/* --------------------------- normalizador ACF --------------------------- */

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

/**
 * - `acf_fc_layout` -> `type`
 * - imagen ACF ({ url, alt, sizes... }) -> { src, alt }
 * - campos ACF vacios (false) -> null
 */
export function normalizeAcf(value: Json): Json {
  if (Array.isArray(value)) return value.map(normalizeAcf);
  if (value === false) return null;
  if (value && typeof value === "object") {
    if (typeof value.url === "string" && ("mime_type" in value || "sizes" in value || "filename" in value)) {
      return { src: value.url, alt: typeof value.alt === "string" ? value.alt : "" };
    }
    const out: { [k: string]: Json } = {};
    for (const [k, v] of Object.entries(value)) {
      out[k === "acf_fc_layout" ? "type" : k] = normalizeAcf(v);
    }
    return out;
  }
  return value;
}

/* ------------------------------- lecturas ------------------------------- */

export const getPageBlocks = cache(async (slug: PageSlug, locale: AppLocale): Promise<Block[]> => {
  if (isMockMode()) return mockPageBlocks(slug, locale);
  try {
    const data = await fetchUpstreamJson<{ secciones?: Json }>(wpUrl(`/campus/v1/page/${slug}`, { lang: locale }), opts);
    const blocks = normalizeAcf(data.secciones ?? null);
    if (!Array.isArray(blocks) || !blocks.length) throw new Error("sin secciones");
    return blocks as unknown as Block[];
  } catch (e) {
    warn(`page ${slug}`, e);
    return mockPageBlocks(slug, locale);
  }
});

export const getSettings = cache(async (locale: AppLocale): Promise<SiteSettings> => {
  if (isMockMode()) return mockSettings();
  try {
    const remote = await fetchUpstreamJson<Partial<SiteSettings>>(wpUrl("/campus/v1/settings", { lang: locale }), opts);
    return { ...mockSettings(), ...(normalizeAcf(remote as Json) as Partial<SiteSettings>) };
  } catch (e) {
    warn("settings", e);
    return mockSettings();
  }
});

type WpRestPage = {
  id: number;
  slug: string;
  modified: string;
  title: { rendered: string };
  content: { rendered: string };
};

export const getLegalPage = cache(async (slug: string, locale: AppLocale): Promise<WpPage | null> => {
  if (isMockMode()) return mockLegalPage(slug);
  try {
    const list = await fetchUpstreamJson<WpRestPage[]>(
      wpUrl("/wp/v2/pages", { slug, lang: locale, _fields: "id,slug,modified,title,content" }),
      opts,
    );
    const p = list[0];
    if (!p) return null;
    return { id: p.id, slug: p.slug, title: p.title.rendered, content: p.content.rendered, modified: p.modified };
  } catch (e) {
    warn(`legal ${slug}`, e);
    return mockLegalPage(slug);
  }
});
