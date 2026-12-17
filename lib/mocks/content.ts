import type { AppLocale } from "@/lib/locale";
import type { Block, PageSlug, SiteSettings, WpPage } from "@/types/content";
import es from "./data/pages-es.json";
import en from "./data/pages-en.json";
import legalEs from "./data/legal-es.json";

/**
 * Datos de prueba extraidos de la web actual (cup.acfootballexperiences.eus)
 * en castellano e inglés. Misma forma que devolvera WordPress.
 */
const PAGES = { es, en } as unknown as Record<AppLocale, Record<PageSlug, Block[]>>;

export function mockPageBlocks(slug: PageSlug, locale: AppLocale): Block[] {
  return PAGES[locale]?.[slug] ?? PAGES.es[slug] ?? [];
}

/** Legales: solo existen en castellano en la web actual. */
export function mockLegalPage(slug: string): WpPage | null {
  const p = (legalEs as { slug: string; title: string; content: string }[]).find((x) => x.slug === slug);
  return p ? { id: 0, slug: p.slug, title: p.title, content: p.content } : null;
}

export function mockSettings(): SiteSettings {
  return {
    phones: [
      { who: "bizkaia", tel: "+34646797698" },
      { who: "fuera", tel: "+34607254671" },
    ],
    email: "info@accup.eus",
    instagram: "https://www.instagram.com/athleticclub_academy/",
    appStore: "https://apps.apple.com/es/app/ac-cup/id6449201905",
    googlePlay: "https://play.google.com/store/apps/details?id=com.teamtag.ac_cup",
    dossiers: {
      es: "/dossiers/2027/AC-CUP-2027-Dossier-ES.pdf",
      en: "/dossiers/2027/AC-CUP-2027-Dossier-EN.pdf",
    },
  };
}
