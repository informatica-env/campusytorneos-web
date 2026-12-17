import type { Metadata } from "next";
import ShopShell from "@/components/shop/ShopShell";
import ProductCard from "@/components/shop/ProductCard";
import { getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";
import { getProducts } from "@/lib/woocommerce/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary(await getServerLocale());
  return { title: dict.shop.campusTitle, description: dict.shop.campusLead };
}

export default async function CampusListPage() {
  const locale = await getServerLocale();
  const [dict, products] = await Promise.all([getDictionary(locale), getProducts(locale, "campus")]);
  const t = dict.shop;
  return (
    <ShopShell kicker="AC Football Experiences" title={t.campusTitle} lead={t.campusLead}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} locale={locale} t={t} />
        ))}
      </div>
    </ShopShell>
  );
}
