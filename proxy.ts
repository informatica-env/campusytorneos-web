import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_HEADER,
  LOCALE_MAX_AGE,
  isLocale,
  type AppLocale,
} from "./lib/locale";

/**
 * Enrutado por idioma, igual que villarrealcf-web:
 *   /en/inscripcion  -> reescritura interna a /inscripciones + cabecera x-campus-locale
 *   /inscripciones     -> redireccion 307 a /{idioma de la cookie o "es"}/inscripciones
 */

const BYPASS_PREFIXES = ["/_next/", "/api/", "/favicon", "/robots", "/sitemap", "/placeholder/"];

function shouldBypass(pathname: string): boolean {
  if (BYPASS_PREFIXES.some((p) => pathname.startsWith(p))) return true;
  const last = pathname.split("/").at(-1) ?? "";
  return last.includes(".");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (shouldBypass(pathname)) return NextResponse.next();

  const segments = pathname.split("/");
  const candidate = segments[1] ?? "";

  if (isLocale(candidate)) {
    const rest = "/" + segments.slice(2).join("/");
    const url = request.nextUrl.clone();
    url.pathname = rest;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(LOCALE_HEADER, candidate);

    const response = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
    response.headers.set(LOCALE_HEADER, candidate);
    response.cookies.set(LOCALE_COOKIE, candidate, { path: "/", maxAge: LOCALE_MAX_AGE, sameSite: "lax" });
    return response;
  }

  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  let locale: AppLocale = isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;
  if (!cookieLocale) {
    // Primera visita: respetar el idioma del navegador si lo tenemos.
    const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
    const preferred = LOCALES.find((l) => accept.startsWith(l));
    if (preferred) locale = preferred;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, { status: 307 });
  res.headers.set("Cache-Control", "private, no-store, no-cache");
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap|api/|_next/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|woff2?|ttf|otf|map)).*)",
  ],
};
