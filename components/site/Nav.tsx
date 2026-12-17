"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, ShoppingBag, X } from "lucide-react";
import { useSite, useUi } from "./Providers";
import { asset, LOGO_SHIELD, SITE_NAME } from "@/lib/assets";
import { href, ROUTES } from "@/lib/links";
import { LOCALES, LOCALE_LABELS, type AppLocale } from "@/lib/locale";
import { useHydrated } from "@/components/shop/useHydrated";
import { useCartStore } from "@/store/useCartStore";
import { cn } from "@/lib/utils";

/** Ruta actual sin el prefijo de idioma: "/eu/julio/" -> "/julio/" */
function stripLocale(pathname: string): string {
  const parts = pathname.split("/");
  return (LOCALES as readonly string[]).includes(parts[1] ?? "") ? "/" + parts.slice(2).join("/") : pathname;
}

export default function Nav() {
  const { dict, locale } = useSite();
  const { open } = useUi();
  const pathname = usePathname();
  const rest = stripLocale(pathname);
  const isHome = rest === "/" || rest === "";
  const isJuly = rest.startsWith("/julio");
  const landing = isHome || isJuly;
  const [scrolled, setScrolled] = useState(false);
  // Menus abiertos "en esta ruta": al navegar se cierran solos.
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const [langAt, setLangAt] = useState<string | null>(null);
  const menu = menuAt === pathname;
  const lang = langAt === pathname;
  const setMenu = (open: boolean) => setMenuAt(open ? pathname : null);
  const setLang = (fn: (v: boolean) => boolean) => setLangAt(fn(lang) ? pathname : null);
  const cartCount = useCartStore((s) => s.items.length);
  const hydrated = useHydrated();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const solid = scrolled || !landing;
  const items = isJuly ? dict.nav.july : dict.nav.june;
  const cta = isJuly
    ? { label: dict.nav.julyCta, href: "#plazas" }
    : { label: dict.nav.cta, href: href(locale, ROUTES.registration) };
  const itemHref = (h: string) => (h.startsWith("#") ? (landing ? h : href(locale, (isJuly ? "/julio/" : "/") + h)) : href(locale, h));

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-60 flex items-center justify-between px-[5vw] py-5">
        <Link
          href={href(locale, isJuly ? "/julio/" : "/")}
          className={cn(
            "pointer-events-auto transition-all duration-500",
            solid ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-[140%] opacity-0",
          )}
          aria-label="AC CUP"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(LOGO_SHIELD)} alt={SITE_NAME} className="h-14 w-auto drop-shadow-[0_6px_18px_rgba(0,0,0,.5)] md:h-16" />
        </Link>

        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <Link
            href={cta.href}
            className={cn(
              "btn hidden shadow-[0_12px_30px_rgba(0,0,0,.4)] transition-all duration-500 sm:inline-flex",
              solid ? "opacity-100" : "pointer-events-none -translate-y-[150%] opacity-0",
            )}
          >
            {cta.label}
          </Link>

          {hydrated && cartCount > 0 && (
            <Link
              href={href(locale, ROUTES.cart)}
              className="relative grid size-11 place-items-center rounded-full bg-black/60 backdrop-blur transition hover:bg-brand hover:text-on-brand"
              aria-label={dict.shop.cart}
            >
              <ShoppingBag className="size-5" />
              <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-brand text-on-brand text-xs font-bold">
                {cartCount}
              </span>
            </Link>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setLang((v) => !v)}
              aria-label={dict.nav.langLabel}
              aria-expanded={lang}
              className="flex h-11 items-center gap-1 rounded-full bg-black/60 px-4 text-sm font-bold backdrop-blur transition hover:bg-white/15"
            >
              {locale.toUpperCase()} <ChevronDown className="size-4" />
            </button>
            {lang && (
              <ul className="absolute right-0 mt-2 w-44 overflow-hidden rounded-2xl border border-white/10 bg-[#002a4a] py-1 shadow-2xl">
                {LOCALES.map((l: AppLocale) => (
                  <li key={l}>
                    <Link
                      href={`/${l}${rest === "" ? "/" : rest}`}
                      hrefLang={l}
                      className={cn("flex justify-between px-4 py-2.5 text-sm hover:bg-white/10", l === locale && "text-brand")}
                    >
                      {LOCALE_LABELS[l]} <b>{l.toUpperCase()}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenu(true)}
            aria-label={dict.nav.open}
            aria-expanded={menu}
            className="grid size-11 place-items-center gap-1 rounded-full bg-brand text-on-brand shadow-[0_12px_30px_rgba(0,0,0,.4)] transition hover:bg-brand-dark"
          >
            <span className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-5 bg-white" />
              <span className="block h-0.5 w-5 bg-white" />
            </span>
          </button>
        </div>
      </header>

      {/* Menu a pantalla completa */}
      <div
        className={cn(
          "fixed inset-0 z-70 overflow-y-auto bg-[radial-gradient(120%_100%_at_80%_0%,#2a0a0e_0%,#001d36_60%)] transition-all duration-500",
          menu ? "visible opacity-100" : "invisible opacity-0",
        )}
        aria-hidden={!menu}
      >
        <button
          type="button"
          onClick={() => setMenu(false)}
          className="absolute right-[5vw] top-5 grid size-11 place-items-center rounded-full bg-white/10 hover:bg-brand hover:text-on-brand"
          aria-label={dict.common.close}
        >
          <X className="size-5" />
        </button>
        <nav className="mx-auto grid max-w-5xl gap-1 px-[6vw] pb-16 pt-24 sm:grid-cols-2 sm:gap-x-10">
          {items.map((it, i) => (
            <Link
              key={it.label + i}
              href={itemHref(it.href)}
              onClick={() => setMenu(false)}
              className={cn(
                "group border-b border-white/10 py-4 transition",
                i < 2 && "sm:col-span-1",
                ((i === 0 && !isJuly) || (i === 1 && isJuly)) && "text-brand",
              )}
            >
              <span className="block text-4xl font-bold uppercase leading-none transition group-hover:translate-x-2 md:text-5xl">
                {it.label}
              </span>
              <span className="mt-1 block text-sm uppercase tracking-widest text-soft">{it.sub}</span>
            </Link>
          ))}
          <Link href={href(locale, ROUTES.products)} className="group border-b border-white/10 py-4" onClick={() => setMenu(false)}>
            <span className="block text-4xl font-bold uppercase leading-none transition group-hover:translate-x-2 md:text-5xl">
              {dict.shop.campusTitle}
            </span>
            <span className="mt-1 block text-sm uppercase tracking-widest text-soft">AC Football Experiences</span>
          </Link>
          <div className="mt-8 flex flex-wrap gap-3 sm:col-span-2">
            <Link href={cta.href} className="btn" onClick={() => setMenu(false)}>
              {cta.label}
            </Link>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setMenu(false);
                open({ kind: "dossier" });
              }}
            >
              {dict.nav.dossier}
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
