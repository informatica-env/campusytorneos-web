import { cookies, headers } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALE_HEADER, normalizeLocale, type AppLocale } from "./locale";

/**
 * Mismo esquema que villarrealcf-web: el proxy (proxy.ts) reescribe /en/foo -> /foo
 * y pasa el idioma en una cabecera. Si no esta (ISR, tests), se mira la cookie.
 */
export async function getServerLocale(): Promise<AppLocale> {
  try {
    const hdrs = await headers();
    const fromHeader = hdrs.get(LOCALE_HEADER);
    if (fromHeader) return normalizeLocale(fromHeader);
    const jar = await cookies();
    return normalizeLocale(jar.get(LOCALE_COOKIE)?.value);
  } catch {
    return DEFAULT_LOCALE;
  }
}
