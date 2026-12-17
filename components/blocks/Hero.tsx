import { Play } from "lucide-react";
import type { HeroBlock } from "@/types/content";
import type { AppLocale } from "@/lib/locale";
import { asset, LOGO_SHIELD, LOGO_V_PILL, SITE_NAME } from "@/lib/assets";
import { Rich } from "@/components/site/Rich";
import SmartLink from "@/components/site/SmartLink";
import Pic from "@/components/site/Pic";
import YoutubeButton from "./YoutubeButton";

export default function Hero({ block, locale, dossierLabel }: { block: HeroBlock; locale: AppLocale; dossierLabel: string }) {
  return (
    <section className="relative grid min-h-[100svh] place-items-center overflow-hidden">
      <Pic src={block.poster} alt="" fill priority sizes="100vw" className="object-cover" />
      {block.video && (
        <video
          className="absolute inset-0 size-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={asset(block.poster)}
        >
          <source src={asset(block.video.sm)} type="video/mp4" media="(max-width: 900px)" />
          <source src={asset(block.video.lg)} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,13,.35)_0%,rgba(11,11,13,.25)_45%,#001d36_100%)]" />

      <div className="relative z-10 flex flex-col items-center px-6 pb-16 pt-28 text-center">
        {block.anniversary && (
          <div className="mb-5 flex items-center gap-2 rounded-full bg-black/40 py-1.5 pl-1.5 pr-4 backdrop-blur">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(LOGO_V_PILL)} alt="" className="h-7 w-auto" />
            <span className="text-sm font-bold uppercase tracking-[.2em]">{block.anniversary}</span>
          </div>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(LOGO_SHIELD)} alt={SITE_NAME} className="h-[clamp(140px,26vh,260px)] w-auto drop-shadow-[0_20px_40px_rgba(0,0,0,.55)]" />
        <div className="mt-6 font-display text-[clamp(40px,8vw,104px)] font-bold uppercase leading-[.88] [&_.sep]:text-brand">
          <Rich html={block.dates.replace(/·/g, '<span class="red">·</span>')} />
        </div>
        {block.subtitle && <div className="mt-3 text-lg font-bold uppercase tracking-[.3em] text-soft">{block.subtitle}</div>}
        {block.claim && (
          <p className="mt-4 text-2xl font-bold uppercase">
            <Rich html={block.claim} />
          </p>
        )}
        {block.badge && (
          <SmartLink
            to={block.badge.href}
            locale={locale}
            className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/25 bg-black/40 py-1.5 pl-1.5 pr-5 backdrop-blur transition hover:border-brand"
          >
            <span className="rounded-full bg-brand text-on-brand px-3 py-1 text-xs font-bold uppercase tracking-widest">{block.badge.tag}</span>
            <span className="font-bold uppercase">{block.badge.text} →</span>
          </SmartLink>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {block.cta && (
            <SmartLink to={block.cta.href} locale={locale} className="btn px-8 py-4 text-base">
              {block.cta.label}
            </SmartLink>
          )}
          <a href="#dossier" className="font-bold uppercase tracking-widest underline decoration-brand decoration-2 underline-offset-8 hover:text-brand">
            {dossierLabel}
          </a>
        </div>
      </div>

      {block.youtubeId && (
        <YoutubeButton
          id={block.youtubeId}
          className="absolute bottom-8 right-[5vw] z-10 grid size-24 place-items-center rounded-full border border-white/40 bg-black/30 backdrop-blur transition hover:scale-105 hover:bg-brand text-on-brand md:size-28"
        >
          <Play className="size-8 fill-white" />
        </YoutubeButton>
      )}
    </section>
  );
}
