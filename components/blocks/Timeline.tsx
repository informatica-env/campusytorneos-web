import type { TimelineBlock } from "@/types/content";
import type { AppLocale } from "@/lib/locale";
import { asset, LOGO_V_PILL } from "@/lib/assets";
import { Rich } from "@/components/site/Rich";
import SmartLink from "@/components/site/SmartLink";
import Pic from "@/components/site/Pic";

export default function Timeline({ block, locale, dossierLabel, id }: { block: TimelineBlock; locale: AppLocale; dossierLabel: string; id: string }) {
  return (
    <section id={id} className="relative isolate overflow-hidden bg-[#00172b] py-[14vh]">
      {block.backgrounds[0] && (
        <div className="absolute inset-0 -z-10 opacity-30">
          <Pic src={block.backgrounds[0]} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#00172b] via-transparent to-[#00172b]" />
        </div>
      )}
      <div className="px-[6vw] pb-12">
        <h2 className="h-big" style={{ fontSize: "clamp(40px,7vw,110px)" }}>
          <Rich html={block.title} />
        </h2>
      </div>
      <div className="no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto px-[6vw] pb-4">
        <div className="pointer-events-none absolute left-[6vw] right-0 top-[22px] h-px bg-white/25" aria-hidden="true" />
        {block.steps.map((s, i) => (
          <article key={i} className="reveal relative w-[min(82vw,380px)] shrink-0 snap-start pr-[5vw]">
            {s.icon === "trofeo" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset("/nueva/assets/img/ui/trofeo-base-negra.svg")} alt="" className="relative h-12 w-auto rounded-full bg-white p-1" />
            ) : s.icon === "v" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset(LOGO_V_PILL)} alt="" className="relative h-12 w-auto" />
            ) : (
              <span className="relative mt-3 block size-5 rounded-full border-4 border-[#00172b] bg-brand text-on-brand ring-2 ring-brand" />
            )}
            <span className="mt-6 block text-sm font-bold uppercase tracking-[.25em] text-brand">{s.day}</span>
            <h3 className="mt-2 font-display text-4xl font-bold uppercase leading-none">{s.title}</h3>
            {s.text && <p className="mt-3 text-lg text-soft">{s.text}</p>}
            {(s.cta || s.dossier) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {s.cta && (
                  <SmartLink to={s.cta.href} locale={locale} className="btn">
                    {s.cta.label}
                  </SmartLink>
                )}
                {s.dossier && (
                  <a href="#dossier" className="btn btn--ghost">
                    {dossierLabel}
                  </a>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
