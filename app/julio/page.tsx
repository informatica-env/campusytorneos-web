import type { Metadata } from "next";
import BlockRenderer from "@/components/blocks/BlockRenderer";
import { getPageBlocks } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const dict = await getDictionary(locale);
  return {
    title: { absolute: dict.site.julyTitle },
    description: dict.site.julyDescription,
    alternates: { canonical: `/${locale}/julio/` },
  };
}

export default async function JulyPage() {
  const locale = await getServerLocale();
  const [blocks, dict] = await Promise.all([getPageBlocks("julio", locale), getDictionary(locale)]);
  return <BlockRenderer blocks={blocks} locale={locale} dossierLabel={dict.nav.dossier} />;
}
