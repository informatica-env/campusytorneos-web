"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/types/commerce";
import { participantSchema } from "@/lib/checkout-schema";
import { formatPrice } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { href, ROUTES } from "@/lib/links";
import { useSite } from "@/components/site/Providers";
import { useCartStore } from "@/store/useCartStore";
import { cn } from "@/lib/utils";

const SIZES = ["6", "8", "10", "12", "14", "S", "M", "L", "XL"];

/** Seleccion de turno/modalidad + datos del jugador/a -> linea de carrito. */
export default function ProductForm({ product }: { product: Product }) {
  const { dict, locale } = useSite();
  const t = dict.shop;
  const add = useCartStore((s) => s.add);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const variation = useMemo(() => {
    if (product.type !== "variable") return null;
    if (product.attributes.some((a) => !choice[a.name])) return null;
    return product.variations.find((v) => product.attributes.every((a) => v.attributes[a.name] === choice[a.name])) ?? null;
  }, [product, choice]);

  const price = variation?.price ?? (product.type === "variable" ? product.priceRange?.min ?? product.price : product.price);
  const stock = product.type === "variable" ? variation?.stockStatus : product.stockStatus;
  const stockQty = product.type === "variable" ? variation?.stockQuantity : product.stockQuantity;
  const soldOut = product.stockStatus === "outofstock" || stock === "outofstock";
  const ready = product.type === "simple" || !!variation;

  /** Opciones sin ninguna variacion disponible con la eleccion actual. */
  function optionDisabled(attr: string, value: string) {
    return !product.variations.some(
      (v) =>
        v.attributes[attr] === value &&
        v.stockStatus !== "outofstock" &&
        Object.entries(choice).every(([k, val]) => k === attr || v.attributes[k] === val),
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready || soldOut) return;
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(Array.from(fd.entries()).filter(([, v]) => typeof v === "string" && v !== "")) as Record<string, string>;
    const parsed = participantSchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) errs[String(issue.path[0])] ??= issue.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    add({
      productId: product.id,
      variationId: variation?.id,
      slug: product.slug,
      name: product.name,
      variationLabel: variation ? product.attributes.map((a) => a.options.find((o) => o.value === choice[a.name])?.label ?? choice[a.name]).join(" · ") : undefined,
      image: product.images[0]?.src,
      price,
      participant: parsed.data,
    });
    e.currentTarget.reset();
    toast.success(t.added, {
      action: { label: t.goToCart, onClick: () => (window.location.href = href(locale, ROUTES.cart)) },
    });
  }

  const err = (k: string) => errors[k] && <span className="mt-1 block text-xs text-brand">{t.errors[errors[k] as keyof typeof t.errors] ?? t.errors.required}</span>;

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-black/5 md:p-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          {product.type === "variable" && !variation && <small className="block text-xs uppercase text-[#6b7f95]">{t.from}</small>}
          <b className="font-display text-5xl leading-none">{formatPrice(price, locale)}</b>
        </div>
        {soldOut ? (
          <span className="rounded-full bg-ink px-3 py-1 text-sm font-bold uppercase text-white">{t.soldOut}</span>
        ) : (
          stockQty != null && stockQty <= 10 && <span className="rounded-full bg-brand/10 px-3 py-1 text-sm font-bold uppercase text-brand">{t.lastPlaces}</span>
        )}
      </div>
      {product.meta.sequraEnabled && price > 0 && (
        <p className="mt-3 rounded-xl bg-[#f4f6f9] px-4 py-3 text-sm">
          {fmt(t.sequraPromo, { amount: formatPrice(Math.ceil((price / 3) * 100) / 100, locale) })}
          <small className="block text-[#6b7f95]">{t.sequraNote}</small>
        </p>
      )}

      {product.attributes.map((a) => (
        <fieldset key={a.name} className="mt-6">
          <legend className="mb-2 text-sm font-bold uppercase tracking-widest">
            {t.choose} {a.label.toLowerCase()}
          </legend>
          <div className="flex flex-wrap gap-2">
            {a.options.map((o) => {
              const disabled = optionDisabled(a.name, o.value);
              const on = choice[a.name] === o.value;
              return (
                <button
                  type="button"
                  key={o.value}
                  disabled={disabled}
                  aria-pressed={on}
                  onClick={() => setChoice((c) => ({ ...c, [a.name]: on ? "" : o.value }))}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-bold transition",
                    on ? "border-brand bg-brand text-on-brand" : "border-black/15 hover:border-brand",
                    disabled && "cursor-not-allowed line-through opacity-40",
                  )}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <fieldset className="mt-8 grid gap-3 sm:grid-cols-2" disabled={soldOut}>
        <legend className="mb-3 text-sm font-bold uppercase tracking-widest">{t.participant}</legend>
        <L label={t.firstName} req>
          <input name="firstName" autoComplete="off" className="inp" />
          {err("firstName")}
        </L>
        <L label={t.lastName} req>
          <input name="lastName" autoComplete="off" className="inp" />
          {err("lastName")}
        </L>
        <L label={t.birthDate} req>
          <input type="date" name="birthDate" className="inp" />
          {err("birthDate")}
        </L>
        <L label={t.gender}>
          <select name="gender" className="inp" defaultValue="">
            <option value="">—</option>
            <option value="M">{t.genderM}</option>
            <option value="F">{t.genderF}</option>
            <option value="X">{t.genderX}</option>
          </select>
        </L>
        <L label={t.shirtSize} req>
          <select name="shirtSize" className="inp" defaultValue="">
            <option value="">—</option>
            {SIZES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {err("shirtSize")}
        </L>
        <L label={t.club}>
          <input name="club" className="inp" />
        </L>
        <L label={t.position}>
          <input name="position" className="inp" />
        </L>
        <L label={t.medicalNotes} className="sm:col-span-2">
          <textarea name="medicalNotes" rows={2} className="inp" />
        </L>
      </fieldset>

      <button type="submit" className="btn mt-6 w-full" disabled={!ready || soldOut}>
        {!ready ? t.selectOption : soldOut ? t.soldOut : t.addToCart}
      </button>
      <Link href={href(locale, ROUTES.cart)} className="mt-3 block text-center text-sm underline">
        {t.goToCart}
      </Link>
    </form>
  );
}

function L({ label, req, className, children }: { label: string; req?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("grid gap-1 text-sm", className)}>
      <span className="font-bold">
        {label} {req && <i className="req">*</i>}
      </span>
      {children}
    </label>
  );
}
