import "server-only";
import { isMockMode } from "@/lib/config";
import type { PaymentMethod } from "@/types/commerce";
import type { AppLocale } from "@/lib/locale";
import { wcFetch } from "./client";
import type { WcGateway } from "./wc-types";

/**
 * Pasarelas de pago.
 *
 * En WordPress se leen de wc/v3/payment_gateways (solo las activas), de modo
 * que activar/desactivar Redsys, Bizum o SeQura en WooCommerce se refleja aqui
 * sin tocar codigo. Los IDs dependen del plugin instalado:
 *
 *   Redsys (José Conti "WooCommerce Redsys Gateway"):  redsys, bizumredsys, ...
 *   Redsys (plugin oficial de Redsys):                 redsys
 *   SeQura (plugin oficial):                           sequra
 *   Transferencia (WooCommerce):                       bacs
 *
 * WC_PAYMENT_GATEWAYS (opcional) limita y ordena las que se muestran:
 *   WC_PAYMENT_GATEWAYS=redsys,bizumredsys,sequra
 */

type L = Record<AppLocale, string>;
const MOCK: { id: string; kind: PaymentMethod["kind"]; title: L; description: L }[] = [
  {
    id: "redsys",
    kind: "card",
    title: { es: "Tarjeta de crédito o débito", en: "Credit or debit card" },
    description: { es: "Pago seguro con Redsys.", en: "Secure payment with Redsys." },
  },
  {
    id: "bizumredsys",
    kind: "bizum",
    title: { es: "Bizum", en: "Bizum" },
    description: { es: "Paga desde la app de tu banco.", en: "Pay from your bank app." },
  },
  {
    id: "sequra",
    kind: "financing",
    title: { es: "Paga en 3 plazos con seQura", en: "Pay in 3 instalments with seQura" },
    description: {
      es: "Fracciona el pago sin papeleos. Sujeto a aprobación.",
      en: "Split the payment, no paperwork. Subject to approval.",
    },
  },
  {
    id: "bacs",
    kind: "transfer",
    title: { es: "Transferencia bancaria", en: "Bank transfer" },
    description: {
      es: "Recibirás los datos de la cuenta por email.",
      en: "You will receive the account details by email.",
    },
  },
];

/** Pasarelas del modo de prueba (mismos IDs que los plugins reales). */
export function mockGateways(locale: AppLocale = "es"): PaymentMethod[] {
  return MOCK.map((g) => ({ id: g.id, kind: g.kind, title: g.title[locale], description: g.description[locale] }));
}

export function gatewayKind(id: string): PaymentMethod["kind"] {
  if (/bizum/i.test(id)) return "bizum";
  if (/sequra/i.test(id)) return "financing";
  if (/redsys|card|tpv/i.test(id)) return "card";
  if (/bacs|transfer/i.test(id)) return "transfer";
  return "other";
}

function allowList(): string[] | null {
  const raw = process.env.WC_PAYMENT_GATEWAYS?.trim();
  return raw ? raw.split(",").map((s) => s.trim()).filter(Boolean) : null;
}

export async function getPaymentMethods(locale: AppLocale = "es"): Promise<PaymentMethod[]> {
  const allow = allowList();
  if (isMockMode()) {
    const all = mockGateways(locale);
    return allow ? all.filter((g) => allow.includes(g.id)) : all;
  }
  const gateways = await wcFetch<WcGateway[]>("/payment_gateways", { tags: ["pasarelas"], revalidate: 600 });
  const enabled = gateways
    .filter((g) => g.enabled)
    .filter((g) => !allow || allow.includes(g.id))
    .sort((a, b) =>
      allow ? allow.indexOf(a.id) - allow.indexOf(b.id) : Number(a.order) - Number(b.order),
    );
  return enabled.map((g) => ({
    id: g.id,
    title: g.title,
    description: g.description?.replace(/<[^>]+>/g, "").trim() || undefined,
    kind: gatewayKind(g.id),
  }));
}
