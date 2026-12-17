import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WpContent } from "@/components/site/Rich";
import { getLegalPage } from "@/lib/content";
import { getServerLocale } from "@/lib/locale-server";

/** Paginas de texto gestionadas en WordPress (aviso legal, privacidad, cookies...). */
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getLegalPage(slug, await getServerLocale());
  return page ? { title: page.title, robots: { index: false } } : {};
}

export default async function TextPage({ params }: Props) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const page = await getLegalPage(slug, locale);
  if (!page) notFound();
  return (
    <article className="t-light min-h-screen px-[6vw] pb-24 pt-36">
      <div className="mx-auto max-w-3xl">
        <h1 className="h-big" style={{ fontSize: "clamp(34px,5vw,72px)" }}>
          {page.title}
        </h1>
        <WpContent html={page.content} locale={locale} className="wp-content mt-10" />
      </div>
    </article>
  );
}
