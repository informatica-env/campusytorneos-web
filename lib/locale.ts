/** Cookie escrita por el selector de idioma (cliente) y leida en servidor. */
export const LOCALE_COOKIE = "campus-locale";

/** Cabecera que inyecta proxy.ts con el idioma de la URL. */
export const LOCALE_HEADER = "x-campus-locale";

/** ~1 año */
export const LOCALE_MAX_AGE = 60 * 60 * 24 * 365;

export type AppLocale = "es" | "en";

export const DEFAULT_LOCALE: AppLocale = "es";

export const LOCALES: readonly AppLocale[] = ["es", "en"] as const;

export const LOCALE_LABELS: Record<AppLocale, string> = {
  es: "Castellano",
  en: "English",
};

export function isLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function normalizeLocale(value: string | undefined | null): AppLocale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Codigo de idioma para WPML/Polylang (`?lang=`) en el API REST. */
export function localeToWpLang(locale: AppLocale): string {
  return locale;
}

/** Etiqueta BCP-47 para Intl (fechas, moneda) */
export function localeToIntl(locale: AppLocale): string {
  if (locale === "en") return "en-GB";
  return "es-ES";
}
