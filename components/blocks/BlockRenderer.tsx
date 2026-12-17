import type { Block } from "@/types/content";
import type { AppLocale } from "@/lib/locale";
import Hero from "./Hero";
import Stats from "./Stats";
import Gallery from "./Gallery";
import Tournament from "./Tournament";
import Structure from "./Structure";
import Format from "./Format";
import Timeline from "./Timeline";
import Photo from "./Photo";
import Visit from "./Visit";
import Club from "./Club";
import Distances from "./Distances";
import App from "./App";
import Video from "./Video";
import QuoteRequest from "./QuoteRequest";
import Faq from "./Faq";

/**
 * Pinta los bloques de una pagina (ACF Flexible Content `secciones`).
 * Un layout desconocido se ignora (y avisa en desarrollo) para que anadir
 * bloques en WordPress nunca rompa la web publicada.
 */
export default function BlockRenderer({ blocks, locale, dossierLabel }: { blocks: Block[]; locale: AppLocale; dossierLabel: string }) {
  return (
    <>
      {blocks.map((block, i) => {
        const key = `${block.type}-${i}`;
        switch (block.type) {
          case "hero":
            return <Hero key={key} block={block} locale={locale} dossierLabel={dossierLabel} />;
          case "stats":
            return <Stats key={key} block={block} locale={locale} />;
          case "gallery":
            return <Gallery key={key} block={block} />;
          case "tournament":
            return <Tournament key={key} block={block} locale={locale} />;
          case "structure":
            return <Structure key={key} block={block} />;
          case "format":
            return <Format key={key} block={block} />;
          case "timeline":
            return <Timeline key={key} block={block} locale={locale} dossierLabel={dossierLabel} id="semana" />;
          case "photo":
            return <Photo key={key} block={block} />;
          case "visit":
            return <Visit key={key} block={block} />;
          case "club":
            return <Club key={key} block={block} />;
          case "distances":
            return <Distances key={key} block={block} />;
          case "app":
            return <App key={key} block={block} />;
          case "video":
            return <Video key={key} block={block} locale={locale} dossierLabel={dossierLabel} />;
          case "quoteRequest":
            return <QuoteRequest key={key} block={block} />;
          case "faq":
            return <Faq key={key} block={block} locale={locale} dossierLabel={dossierLabel} />;
          default:
            if (process.env.NODE_ENV !== "production") console.warn("[blocks] layout desconocido", (block as { type?: string }).type);
            return null;
        }
      })}
    </>
  );
}
