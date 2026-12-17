import { cache } from "react";
import type { AppLocale } from "./locale";
import es from "../messages/es.json";

/**
 * Diccionarios de interfaz (mismo esquema que villarrealcf-web/lib/i18n.ts).
 * El contenido editorial NO va aqui: viene de WordPress (lib/content.ts).
 */
export type Messages = typeof es;

async function loadDictionary(locale: AppLocale): Promise<Messages> {
  switch (locale) {
    case "en":
      return (await import("../messages/en.json")).default as Messages;
    default:
      return es;
  }
}

export const getDictionary = cache(loadDictionary);

/** Sustituye {{nombre}} y %1, %2... */
export function fmt(text: string, vars?: Record<string, string | number> | (string | number)[]): string {
  if (!vars) return text;
  if (Array.isArray(vars)) return text.replace(/%(\d+)/g, (_, i) => String(vars[Number(i) - 1] ?? ""));
  return text.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ""));
}
