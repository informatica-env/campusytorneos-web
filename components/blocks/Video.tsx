import type { VideoBlock } from "@/types/content";
import type { AppLocale } from "@/lib/locale";
import { Rich } from "@/components/site/Rich";
import SmartLink from "@/components/site/SmartLink";
import Pic from "@/components/site/Pic";
import { Play } from "lucide-react";
import YoutubeButton from "./YoutubeButton";

export default function Video({ block, locale, dossierLabel }: { block: VideoBlock; locale: AppLocale; dossierLabel: string }) {
  return (
    <section id="aftermovie" className="sec sec--dark text-center">
      {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
      <h2 className="h-big reveal mx-auto" style={{ fontSize: "clamp(36px,6vw,92px)" }}>
        <Rich html={block.title} />
      </h2>
      {block.lead && (
        <p className="lead reveal mx-auto">
          <Rich html={block.lead} />
        </p>
      )}
      <div className="reveal relative mx-auto mt-12 aspect-video max-w-6xl overflow-hidden rounded-3xl">
        <Pic src={block.poster.src} alt={block.poster.alt} fill sizes="(max-width: 1200px) 100vw, 1200px" className="object-cover" />
        <div className="absolute inset-0 grid place-items-center bg-black/30">
          <YoutubeButton id={block.youtubeId} title={block.poster.alt} className="grid size-24 place-items-center rounded-full bg-brand text-on-brand transition-transform hover:scale-110">
            <Play className="size-10 fill-white" />
          </YoutubeButton>
        </div>
      </div>
      {(block.cta || block.dossier) && (
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {block.cta && (
            <SmartLink to={block.cta.href} locale={locale} className="btn">
              {block.cta.label}
            </SmartLink>
          )}
          {block.dossier && (
            <a href="#dossier" className="btn btn--ghost">
              {dossierLabel}
            </a>
          )}
        </div>
      )}
    </section>
  );
}
