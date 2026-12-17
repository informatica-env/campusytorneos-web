import Link from "next/link";
import type { Product } from "@/types/commerce";
import type { AppLocale } from "@/lib/locale";
import type { Messages } from "@/lib/i18n";
import { formatDateRange, formatPrice } from "@/lib/format";
import { href, ROUTES } from "@/lib/links";
import Pic from "@/components/site/Pic";

export default function ProductCard({ product, locale, t }: { product: Product; locale: AppLocale; t: Messages["shop"] }) {
  const soldOut = product.stockStatus === "outofstock";
  const price = product.priceRange?.min ?? product.price;
  return (
    <Link
      href={href(locale, ROUTES.product(product.slug))}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {product.images[0] && (
          <Pic src={product.images[0].src} alt={product.images[0].alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
        )}
        {soldOut && <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-sm font-bold uppercase text-white">{t.soldOut}</span>}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {product.meta.startDate && <span className="text-sm font-bold uppercase tracking-widest text-brand">{formatDateRange(product.meta.startDate, product.meta.endDate, locale)}</span>}
        <h2 className="mt-2 font-display text-3xl font-bold uppercase leading-none">{product.name}</h2>
        {product.meta.ages && <p className="mt-2 text-[#3d5671]">{product.meta.ages}</p>}
        <div className="mt-auto flex items-end justify-between pt-6">
          <span>
            {product.priceRange && <small className="block text-xs uppercase text-[#6b7f95]">{t.from}</small>}
            <b className="font-display text-3xl">{formatPrice(price, locale)}</b>
          </span>
          <span className="btn !px-5 !py-2 text-sm">{t.viewCampus}</span>
        </div>
      </div>
    </Link>
  );
}
