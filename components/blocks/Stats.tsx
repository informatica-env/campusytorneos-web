import type { StatsBlock } from "@/types/content";
import type { AppLocale } from "@/lib/locale";
import { asset, LOGO_V } from "@/lib/assets";
import { Rich } from "@/components/site/Rich";
import SmartLink from "@/components/site/SmartLink";
import Pic from "@/components/site/Pic";
import CountUp from "./CountUp";

export default function Stats({ block, locale }: { block: StatsBlock; locale: AppLocale }) {
  if (block.variant === "band") {
    return (
      <section id="datos" className="sec sec--dark">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
            <h2 className="h-big reveal" style={{ fontSize: "clamp(34px,5.6vw,84px)" }}>
              <Rich html={block.title} />
            </h2>
            {block.lead && (
              <p className="lead reveal">
                <Rich html={block.lead} />
              </p>
            )}
            {block.link && (
              <SmartLink to={block.link.href} locale={locale} className="reveal mt-6 inline-block font-bold uppercase tracking-wider text-brand underline underline-offset-4">
                {block.link.label} →
              </SmartLink>
            )}
          </div>
          <div className="reveal grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-3">
            {block.items.map((it) => (
              <div key={it.label} className="bg-[#001d36] p-6">
                <b className="block font-display text-5xl leading-none">{it.value}</b>
                <span className="mt-2 block text-xs font-bold uppercase tracking-widest text-soft">{it.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="scrub" className="relative overflow-hidden bg-[radial-gradient(120%_90%_at_70%_30%,#2a0a0e_0%,#001d36_65%)] px-[6vw] py-[16vh]">
      <div className="reveal relative mx-auto grid max-w-6xl items-end gap-8 overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] p-8 backdrop-blur md:grid-cols-[1.3fr_1fr] md:p-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(LOGO_V)} alt="" aria-hidden="true" className="pointer-events-none absolute -bottom-1/3 -right-[8%] w-3/5 opacity-[.13]" />
        <div className="relative z-10">
          {block.kicker && <div className="font-bold uppercase tracking-[.3em] text-brand">{block.kicker}</div>}
          <div className="my-2 font-display text-[clamp(28px,4vw,56px)] font-bold uppercase leading-[.95]">
            <Rich html={block.title} />
          </div>
          {block.lead && <div className="mb-8 text-lg text-soft">{block.lead}</div>}
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4">
            {block.items.map((it) => (
              <div key={it.label}>
                <div className="font-display text-[clamp(34px,5vw,72px)] font-bold leading-none">
                  {typeof it.value === "number" ? <CountUp to={it.value} prefix={it.prefix} locale={locale} /> : it.value}
                </div>
                <div className="mt-2 text-sm font-bold uppercase tracking-[.16em] text-soft">{it.label}</div>
              </div>
            ))}
          </div>
          {block.cta && (
            <SmartLink to={block.cta.href} locale={locale} className="mt-10 inline-flex items-center gap-2 font-bold uppercase tracking-wider text-brand hover:text-white">
              {block.cta.label} <span aria-hidden="true">→</span>
            </SmartLink>
          )}
        </div>
        {block.image && (
          <div className="relative z-10 mx-auto -mb-14 aspect-[560/700] w-[min(70vw,420px)]">
            <Pic src={block.image} alt="" fill sizes="(max-width: 900px) 70vw, 420px" className="object-contain object-bottom" />
          </div>
        )}
      </div>
    </section>
  );
}
