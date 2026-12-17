/**
 * Las imagenes de prueba apuntan a los recursos de la web actual
 * (/nueva/assets/...). Con WordPress conectado llegaran URLs absolutas de la
 * mediateca y esta funcion las deja tal cual.
 */
const ASSETS_URL = (process.env.NEXT_PUBLIC_ASSETS_URL ?? "https://cup.acfootballexperiences.eus").replace(/\/+$/, "");

export function asset(src: string | undefined | null): string {
  if (!src) return "";
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  if (src.startsWith("/nueva/") || src.startsWith("/assets/") || src.startsWith("/dossiers/")) return ASSETS_URL + src;
  return src;
}

/**
 * Logo principal de Villarreal CF · Campus y Torneos (public/images).
 * Sustituye a los escudos de AC CUP de la web de referencia en cabecera,
 * portada, pie y marcas de agua.
 */
export const SITE_LOGO = "/images/logo-campus-y-torneos.png"; // amarillo: fondos oscuros
export const SITE_LOGO_BLUE = "/images/logo-campus-y-torneos-azul.png"; // fondos claros
export const SITE_LOGO_WHITE = "/images/logo-campus-y-torneos-blanco.png"; // fondos de color o fotos
export const SITE_NAME = "Villarreal CF · Campus y Torneos";
export const LOGO_SHIELD = SITE_LOGO;
export const LOGO_V = SITE_LOGO;
export const LOGO_V_PILL = SITE_LOGO;
