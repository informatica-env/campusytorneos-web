"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { href, ROUTES } from "@/lib/links";
import { useSite } from "@/components/site/Providers";

/** Botones de la pasarela simulada: actuan como el IPN de Redsys/seQura. */
export default function MockPayment({ order, orderKey, transfer }: { order: number; orderKey: string; transfer: boolean }) {
  const { dict, locale } = useSite();
  const t = dict.shop;
  const [busy, setBusy] = useState<string | null>(null);

  async function go(result: "ok" | "ko" | "hold") {
    setBusy(result);
    await fetch("/api/mock-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order, key: orderKey, result }),
    }).catch(() => {});
    const q = new URLSearchParams({ order: String(order), key: orderKey });
    window.location.assign(`${href(locale, ROUTES.confirmation)}?${q}`);
  }

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <button type="button" className="btn" disabled={!!busy} onClick={() => go(transfer ? "hold" : "ok")}>
        {busy === "ok" || busy === "hold" ? <Loader2 className="size-4 animate-spin" /> : null}
        {t.mockOk}
      </button>
      <button type="button" className="btn btn--line" disabled={!!busy} onClick={() => go("ko")}>
        {busy === "ko" ? <Loader2 className="size-4 animate-spin" /> : null}
        {t.mockKo}
      </button>
    </div>
  );
}
