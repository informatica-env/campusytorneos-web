import type { Metadata } from "next";
import ShopShell from "@/components/shop/ShopShell";
import CartView from "@/components/shop/CartView";
import { getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary(await getServerLocale());
  return { title: dict.shop.cart, robots: { index: false } };
}

export default async function CartPage() {
  const dict = await getDictionary(await getServerLocale());
  return (
    <ShopShell title={dict.shop.cart}>
      <CartView />
    </ShopShell>
  );
}
