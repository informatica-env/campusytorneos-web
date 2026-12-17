"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import type { Quote } from "@/types/commerce";
import { formatPrice } from "@/lib/format";
import { href, ROUTES } from "@/lib/links";
import { useSite } from "@/components/site/Providers";
import { useCartStore, cartTotal } from "@/store/useCartStore";
import { useHydrated } from "./useHydrated";
import Pic from "@/components/site/Pic";

/** Pide al servidor precio/stock actuales de las lineas del carrito. */
export function useQuote() {
  const items = useCartStore((s) => s.items);
  const updatePrices = useCartStore((s) => s.updatePrices);
  const [quote, setQuote] = useState<Quote | null>(null);
  const sig = items.map((i) => `${i.key}:${i.productId}:${i.variationId ?? ""}`).join("|");

  useEffect(() => {
    if (!sig) return;
    const ctrl = new AbortController();
    const lines = useCartStore.getState().items.map(({ key, productId, variationId }) => ({ key, productId, variationId }));
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? (r.json() as Promise<Quote>) : null))
      .then((q) => {
        if (!q) return;
        setQuote(q);
        updatePrices(Object.fromEntries(q.lines.map((l) => [l.key, l.price])));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [sig, updatePrices]);

  return sig ? quote : null;
}

export default function CartView() {
  const { dict, locale } = useSite();
  const t = dict.shop;
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const remove = useCartStore((s) => s.remove);
  const total = useCartStore(cartTotal);
  const quote = useQuote();

  if (!hydrated) return <p className="text-[#6b7f95]">{dict.common.loading}</p>;

  if (!items.length) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-black/5">
        <p className="text-xl">{t.cartEmpty}</p>
        <Link href={href(locale, ROUTES.products)} className="btn mt-6">
          {t.browseCampus}
        </Link>
      </div>
    );
  }

  const issue = (key: string) => quote?.lines.find((l) => l.key === key && !l.available);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <ul className="grid gap-4">
        {items.map((i) => (
          <li key={i.key} className="flex gap-4 rounded-3xl bg-white p-4 ring-1 ring-black/5">
            {i.image && (
              <div className="relative hidden size-24 shrink-0 overflow-hidden rounded-2xl sm:block">
                <Pic src={i.image} alt="" fill sizes="96px" className="object-cover" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <Link href={href(locale, ROUTES.product(i.slug))} className="font-display text-2xl font-bold uppercase leading-none hover:text-brand">
                {i.name}
              </Link>
              {i.variationLabel && <p className="text-sm text-[#3d5671]">{i.variationLabel}</p>}
              <p className="mt-1 text-sm">
                <b>{t.participant}:</b> {i.participant.firstName} {i.participant.lastName}
              </p>
              {issue(i.key) && <p className="mt-1 text-sm font-bold text-brand">{t.unavailable}</p>}
            </div>
            <div className="flex flex-col items-end justify-between">
              <b className="text-xl">{formatPrice(i.price, locale)}</b>
              <button type="button" onClick={() => remove(i.key)} className="flex items-center gap-1 text-sm text-[#6b7f95] hover:text-brand">
                <Trash2 className="size-4" /> {t.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <aside className="h-fit rounded-3xl bg-white p-6 ring-1 ring-black/5">
        <div className="flex justify-between text-lg">
          <span>{t.subtotal}</span>
          <span>{formatPrice(total, locale)}</span>
        </div>
        <div className="mt-3 flex justify-between border-t border-black/10 pt-3 font-display text-3xl font-bold">
          <span>{t.total}</span>
          <span>{formatPrice(quote?.total ?? total, locale)}</span>
        </div>
        {quote && !quote.valid && <p className="mt-3 text-sm text-brand">{t.priceChanged}</p>}
        <Link
          href={href(locale, ROUTES.checkout)}
          aria-disabled={!!quote && !quote.valid}
          className={`btn mt-6 w-full ${quote && !quote.valid ? "pointer-events-none opacity-50" : ""}`}
        >
          {t.checkout}
        </Link>
        <Link href={href(locale, ROUTES.products)} className="mt-3 block text-center text-sm underline">
          {t.continueShopping}
        </Link>
      </aside>
    </div>
  );
}
