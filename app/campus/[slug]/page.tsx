import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import ProductForm from "@/components/shop/ProductForm";
import Pic from "@/components/site/Pic";
import { WpContent } from "@/components/site/Rich";
import { formatDateRange } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";
import { getProductBySlug } from "@/lib/woocommerce/catalog";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug, await getServerLocale());
  if (!product) return {};
  return {
    title: product.name,
    description: product.shortDescription.replace(/<[^>]+>/g, "").trim(),
    openGraph: product.images[0] ? { images: [product.images[0].src] } : undefined,
  };
}

export default async function CampusPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const [product, dict] = await Promise.all([getProductBySlug(slug, locale), getDictionary(locale)]);
  if (!product || product.kind !== "campus") notFound();
  const t = dict.shop;
  const m = product.meta;
  const facts = [
    { icon: CalendarDays, label: t.dates, value: formatDateRange(m.startDate, m.endDate, locale) },
    { icon: MapPin, label: t.location, value: m.location },
    { icon: Users, label: t.ages, value: m.ages },
    { icon: Clock, label: t.schedule, value: m.schedule },
  ].filter((f) => f.value);

  return (
    <section className="t-light min-h-screen px-[6vw] pb-24 pt-32 md:pt-40">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          {product.images[0] && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <Pic src={product.images[0].src} alt={product.images[0].alt} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
            </div>
          )}
          <h1 className="h-big mt-8" style={{ fontSize: "clamp(38px,5vw,76px)" }}>
            {product.name}
          </h1>
          <WpContent html={product.shortDescription} locale={locale} className="wp-content mt-4 text-xl" />
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5">
                <f.icon className="mt-0.5 size-5 shrink-0 text-brand" />
                <div>
                  <dt className="text-xs font-bold uppercase tracking-widest text-[#6b7f95]">{f.label}</dt>
                  <dd className="text-lg">{f.value}</dd>
                </div>
              </div>
            ))}
          </dl>
          {!!m.includes?.length && (
            <div className="mt-8">
              <h2 className="text-sm font-bold uppercase tracking-widest text-brand">{t.includes}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {m.includes.map((i) => (
                  <li key={i} className="flex gap-2 text-lg">
                    <span className="text-brand">✓</span> {i}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <WpContent html={product.description} locale={locale} className="wp-content mt-8" />
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductForm product={product} />
        </div>
      </div>
    </section>
  );
}
