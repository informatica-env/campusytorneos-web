import type { Metadata } from "next";
import ShopShell from "@/components/shop/ShopShell";
import CheckoutForm from "@/components/shop/CheckoutForm";
import { getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";
import { getPaymentMethods } from "@/lib/woocommerce/gateways";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary(await getServerLocale());
  return { title: dict.shop.checkoutTitle, robots: { index: false } };
}

export default async function CheckoutPage() {
  const locale = await getServerLocale();
  const [dict, methods] = await Promise.all([getDictionary(locale), getPaymentMethods(locale).catch(() => [])]);
  return (
    <ShopShell title={dict.shop.checkoutTitle}>
      <CheckoutForm methods={methods} />
    </ShopShell>
  );
}
