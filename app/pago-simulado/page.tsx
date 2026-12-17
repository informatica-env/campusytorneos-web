import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShopShell from "@/components/shop/ShopShell";
import MockPayment from "@/components/shop/MockPayment";
import PaymentIcon from "@/components/shop/PaymentIcon";
import { isMockMode } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { fmt, getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";
import { getOrder } from "@/lib/woocommerce/orders";
import { gatewayKind } from "@/lib/woocommerce/gateways";

/**
 * Solo en modo de prueba. Sustituye a la pagina "order-pay" de WooCommerce,
 * que con WordPress conectado redirige a Redsys / Bizum / seQura.
 */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

type Props = { searchParams: Promise<{ order?: string; key?: string }> };

export default async function MockPaymentPage({ searchParams }: Props) {
  if (!isMockMode()) notFound();
  const sp = await searchParams;
  const locale = await getServerLocale();
  const dict = await getDictionary(locale);
  const t = dict.shop;
  const order = await getOrder(Number(sp.order), String(sp.key ?? ""));
  if (!order) notFound();

  return (
    <ShopShell kicker={fmt(t.orderNumber, { number: order.number })} title={t.mockTitle} lead={t.mockLead}>
      <div className="max-w-xl rounded-3xl bg-white p-8 ring-1 ring-black/5">
        <div className="flex items-center gap-3 text-lg">
          <PaymentIcon kind={gatewayKind(order.paymentMethod)} className="size-6 text-brand" />
          <span>
            {t.method}: <b>{order.paymentMethodTitle}</b>
          </span>
        </div>
        <p className="mt-4 font-display text-5xl font-bold">{formatPrice(order.total, locale)}</p>
        <MockPayment order={order.id} orderKey={order.key} transfer={gatewayKind(order.paymentMethod) === "transfer"} />
      </div>
    </ShopShell>
  );
}
