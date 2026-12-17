"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import type { AppLocale } from "@/lib/locale";
import type { Messages } from "@/lib/i18n";
import type { SiteSettings } from "@/types/content";
import ContactModal from "./ContactModal";
import DossierModal from "./DossierModal";
import YoutubeModal from "./YoutubeModal";

/* ----------------------------- diccionario ----------------------------- */

type SiteCtx = { locale: AppLocale; dict: Messages; settings: SiteSettings };
const SiteContext = createContext<SiteCtx | null>(null);

export function useSite(): SiteCtx {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite fuera de <Providers>");
  return ctx;
}

/* ------------------------------- modales ------------------------------- */

type Modal = { kind: "contact" } | { kind: "dossier" } | { kind: "youtube"; id: string; title?: string } | null;
type UiCtx = { open: (m: NonNullable<Modal>) => void; close: () => void };
const UiContext = createContext<UiCtx | null>(null);

export function useUi(): UiCtx {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi fuera de <Providers>");
  return ctx;
}

/** Añade .is-in a los .reveal cuando entran en pantalla. */
function useReveal() {
  const pathname = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-in)"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
}

export default function Providers({
  locale,
  dict,
  settings,
  children,
}: {
  locale: AppLocale;
  dict: Messages;
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  const [modal, setModal] = useState<Modal>(null);
  const open = useCallback((m: NonNullable<Modal>) => setModal(m), []);
  const close = useCallback(() => setModal(null), []);
  useReveal();

  // Cualquier enlace a #dossier abre el modal del dossier (como en la web actual).
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const h = a.getAttribute("href") ?? "";
      if (h === "#dossier" || h.endsWith("/#dossier")) {
        e.preventDefault();
        setModal({ kind: "dossier" });
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const site = useMemo(() => ({ locale, dict, settings }), [locale, dict, settings]);
  const ui = useMemo(() => ({ open, close }), [open, close]);

  return (
    <SiteContext.Provider value={site}>
      <UiContext.Provider value={ui}>
        {children}
        <ContactModal open={modal?.kind === "contact"} onClose={close} />
        <DossierModal open={modal?.kind === "dossier"} onClose={close} />
        <YoutubeModal video={modal?.kind === "youtube" ? modal : null} onClose={close} />
        <Toaster theme="dark" position="bottom-center" richColors />
      </UiContext.Provider>
    </SiteContext.Provider>
  );
}
