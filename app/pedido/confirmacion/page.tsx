import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import ShopShell from "@/components/shop/ShopShell";
import ClearCartOnPaid from "@/components/shop/ClearCartOnPaid";
import { formatPrice } from "@/lib/format";
import { fmt, getDictionary } from "@/lib/i18n";
import { href } from "@/lib/links";
import { getServerLocale } from "@/lib/locale-server";
import { getOrder } from "@/lib/woocommerce/orders";

/**
 * Vuelta desde la pasarela. WordPress (mu-plugin) redirige aqui la pagina
 * "order-received" de WooCommerce con ?order=ID&key=wc_order_xxx, y la de
 * cancelacion con &cancelled=1. El estado real lo marca el IPN en WooCommerce.
 */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

type Props = { searchParams: Promise<{ order?: string; key?: string; cancelled?: string }> };

export default async function ConfirmationPage({ searchParams }: Props) {
  const sp = await searchParams;
  const locale = await getServerLocale();
  const dict = await getDictionary(locale);
  const t = dict.shop;
  const order = await getOrder(Number(sp.order), String(sp.key ?? ""));

  if (!order) {
    return (
      <ShopShell title={t.confirmTitle}>
        <p className="text-xl">{t.orderNotFound}</p>
        <Link href={href(locale, "/")} className="btn mt-8">
          {t.backHome}
        </Link>
      </ShopShell>
    );
  }

  const paid = order.status === "processing" || order.status === "completed";
  const hold = order.status === "on-hold";
  const failed = order.status === "failed";
  const cancelled = order.status === "cancelled" || (order.status === "pending" && sp.cancelled === "1");
  const message = paid ? t.statusPaid : hold ? t.statusOnHold : failed ? t.statusFailed : cancelled ? t.statusCancelled : t.statusPending;
  const Icon = paid || hold ? CheckCircle2 : failed || cancelled ? XCircle : Clock;
  const canRetry = !!order.paymentUrl && (order.status === "pending" || failed);

  return (
    <ShopShell kicker={fmt(t.orderNumber, { number: order.number })} title={t.confirmTitle}>
      {(paid || hold) && <ClearCartOnPaid orderId={order.id} />}
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-3xl bg-white p-8 ring-1 ring-black/5">
          <Icon className={`size-14 ${paid || hold ? "text-green-600" : failed || cancelled ? "text-brand" : "text-amber-500"}`} />
          <p className="mt-4 font-display text-4xl font-bold uppercase leading-none">{message}</p>
          {(paid || hold) && <p className="mt-4 text-lg text-[#3d5671]">{fmt(t.emailSent, { email: order.billingEmail })}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {canRetry && (
              <a href={order.paymentUrl} className="btn">
                {t.retryPay}
              </a>
            )}
            <Link href={href(locale, "/")} className={canRetry ? "btn btn--line" : "btn"}>
              {t.backHome}
            </Link>
          </div>
        </div>
        <aside className="h-fit rounded-3xl bg-white p-6 ring-1 ring-black/5">
          <h2 className="text-sm font-bold uppercase tracking-widest">{t.summary}</h2>
          <ul className="mt-4 grid gap-3">
            {order.lines.map((l, i) => (
              <li key={i} className="border-b border-black/5 pb-3 text-sm">
                <div className="flex justify-between gap-3">
                  <b>{l.name}</b>
                  <b>{formatPrice(l.total, locale)}</b>
                </div>
                {l.meta
                  .filter((m) => !m.label.startsWith("_"))
                  .map((m) => (
                    <div key={m.label} className="text-[#3d5671]">
                      {m.label}: {m.value}
                    </div>
                  ))}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between text-sm">
            <span>{t.method}</span>
            <span>{order.paymentMethodTitle}</span>
          </div>
          <div className="mt-2 flex justify-between font-display text-3xl font-bold">
            <span>{t.total}</span>
            <span>{formatPrice(order.total, locale)}</span>
          </div>
        </aside>
      </div>
    </ShopShell>
  );
}
