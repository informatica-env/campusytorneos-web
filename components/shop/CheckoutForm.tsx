"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import type { PaymentMethod } from "@/types/commerce";
import { billingSchema } from "@/lib/checkout-schema";
import { formatPrice } from "@/lib/format";
import { href, ROUTES } from "@/lib/links";
import { useSite } from "@/components/site/Providers";
import { useCartStore, cartTotal } from "@/store/useCartStore";
import { useHydrated } from "./useHydrated";
import { useQuote } from "./CartView";
import PaymentMethods from "./PaymentMethods";
import { cn } from "@/lib/utils";

type ErrKey = keyof ReturnType<typeof useSite>["dict"]["shop"]["errors"];

export default function CheckoutForm({ methods }: { methods: PaymentMethod[] }) {
  const { dict, locale } = useSite();
  const t = dict.shop;
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const total = useCartStore(cartTotal);
  const setPendingOrder = useCartStore((s) => s.setPendingOrder);
  const quote = useQuote();
  const [method, setMethod] = useState(methods[0]?.id ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<ErrKey | null>(null);
  const [sending, setSending] = useState(false);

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

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const billing = {
      firstName: get("firstName"),
      lastName: get("lastName"),
      dni: get("dni") || undefined,
      email: get("email"),
      phone: get("phone"),
      address1: get("address1"),
      city: get("city"),
      postcode: get("postcode"),
      state: get("state") || undefined,
      country: get("country") || "ES",
    };
    const errs: Record<string, string> = {};
    const parsed = billingSchema.safeParse(billing);
    if (!parsed.success) for (const i of parsed.error.issues) errs[String(i.path[0])] ??= i.message;
    if (!fd.get("acceptTerms")) errs.acceptTerms = "terms";
    if (!method) errs.paymentMethod = "payment_method";
    setErrors(errs);
    if (Object.keys(errs).length) {
      form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }

    setSending(true);
    setFormError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          items: useCartStore.getState().items.map(({ key, productId, variationId, participant }) => ({ key, productId, variationId, participant })),
          billing,
          paymentMethod: method,
          notes: get("notes") || undefined,
          acceptTerms: true,
          acceptImageRights: !!fd.get("acceptImageRights"),
          acceptMarketing: !!fd.get("acceptMarketing"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.paymentUrl) {
        const key = (data.error as ErrKey) in t.errors ? (data.error as ErrKey) : "generic";
        setFormError(key);
        setSending(false);
        return;
      }
      setPendingOrder(data.orderId);
      window.location.assign(data.paymentUrl);
    } catch {
      setFormError("generic");
      setSending(false);
    }
  }

  const f = (name: string, label: string, opts: { req?: boolean; type?: string; auto?: string; className?: string } = {}) => (
    <label className={cn("grid gap-1 text-sm", opts.className)}>
      <span className="font-bold">
        {label} {opts.req && <i className="req">*</i>}
      </span>
      <input name={name} type={opts.type ?? "text"} autoComplete={opts.auto} className="inp" aria-invalid={!!errors[name]} />
      {errors[name] && <span className="text-xs text-brand">{t.errors[errors[name] as ErrKey] ?? t.errors.required}</span>}
    </label>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
      <div className="grid gap-8">
        <fieldset className="grid gap-3 rounded-3xl bg-white p-6 ring-1 ring-black/5 sm:grid-cols-2">
          <legend className="sr-only">{t.billing}</legend>
          <h2 className="text-sm font-bold uppercase tracking-widest sm:col-span-2">{t.billing}</h2>
          {f("firstName", t.firstName, { req: true, auto: "given-name" })}
          {f("lastName", t.lastName, { req: true, auto: "family-name" })}
          {f("dni", t.dni)}
          {f("phone", t.phone, { req: true, type: "tel", auto: "tel" })}
          {f("email", t.email, { req: true, type: "email", auto: "email", className: "sm:col-span-2" })}
          {f("address1", t.address, { req: true, auto: "address-line1", className: "sm:col-span-2" })}
          {f("postcode", t.postcode, { req: true, auto: "postal-code" })}
          {f("city", t.city, { req: true, auto: "address-level2" })}
          {f("state", t.state, { auto: "address-level1" })}
          <label className="grid gap-1 text-sm">
            <span className="font-bold">{t.country}</span>
            <select name="country" defaultValue="ES" className="inp" autoComplete="country">
              {["ES", "FR", "PT", "GB", "IE", "IT", "DE", "BE", "NL", "US", "MX", "AR"].map((c) => (
                <option key={c} value={c}>
                  {new Intl.DisplayNames([locale], { type: "region" }).of(c)}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            <span className="font-bold">{t.notes}</span>
            <textarea name="notes" rows={3} className="inp" />
          </label>
        </fieldset>

        <fieldset className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
          <legend className="sr-only">{t.payment}</legend>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-widest">{t.payment}</h2>
          <PaymentMethods methods={methods} value={method} onChange={setMethod} />
          {errors.paymentMethod && <p className="mt-2 text-xs text-brand">{t.errors.payment_method}</p>}
        </fieldset>
      </div>

      <aside className="h-fit rounded-3xl bg-white p-6 ring-1 ring-black/5 lg:sticky lg:top-28">
        <h2 className="text-sm font-bold uppercase tracking-widest">{t.summary}</h2>
        <ul className="mt-4 grid gap-3">
          {items.map((i) => (
            <li key={i.key} className="flex justify-between gap-3 border-b border-black/5 pb-3 text-sm">
              <span>
                <b className="block">{i.name}</b>
                {i.variationLabel && <span className="block text-[#3d5671]">{i.variationLabel}</span>}
                <span className="text-[#3d5671]">
                  {i.participant.firstName} {i.participant.lastName}
                </span>
              </span>
              <b>{formatPrice(i.price, locale)}</b>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between font-display text-3xl font-bold">
          <span>{t.total}</span>
          <span>{formatPrice(quote?.total ?? total, locale)}</span>
        </div>
        {quote && !quote.valid && (
          <p className="mt-2 text-sm text-brand">
            {t.priceChanged}{" "}
            <Link href={href(locale, ROUTES.cart)} className="underline">
              {t.cart}
            </Link>
          </p>
        )}

        <div className="mt-6 grid gap-3 text-sm">
          <label className="flex gap-2">
            <input type="checkbox" name="acceptTerms" className="mt-1 accent-brand" aria-invalid={!!errors.acceptTerms} />
            <span>
              <Link href={href(locale, "/politica-de-privacidad/")} target="_blank" className="underline">
                {t.acceptTerms}
              </Link>{" "}
              <i className="req">*</i>
              {errors.acceptTerms && <span className="block text-xs text-brand">{t.errors.terms}</span>}
            </span>
          </label>
          <label className="flex gap-2">
            <input type="checkbox" name="acceptImageRights" className="mt-1 accent-brand" />
            <span>{t.acceptImage}</span>
          </label>
          <label className="flex gap-2">
            <input type="checkbox" name="acceptMarketing" className="mt-1 accent-brand" />
            <span>{t.acceptMarketing}</span>
          </label>
        </div>

        <button type="submit" className="btn mt-6 w-full" disabled={sending || (!!quote && !quote.valid)}>
          {sending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
          {sending ? t.paying : t.pay}
        </button>
        {formError && <p className="mt-3 text-sm font-bold text-brand">{t.errors[formError]}</p>}
        <p className="mt-3 text-xs text-[#6b7f95]">{t.secure}</p>
      </aside>
    </form>
  );
}
