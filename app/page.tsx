import BlockRenderer from "@/components/blocks/BlockRenderer";
import { getPageBlocks } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale-server";

export default async function HomePage() {
  const locale = await getServerLocale();
  const [blocks, dict] = await Promise.all([getPageBlocks("home", locale), getDictionary(locale)]);
  return <BlockRenderer blocks={blocks} locale={locale} dossierLabel={dict.nav.dossier} />;
}
