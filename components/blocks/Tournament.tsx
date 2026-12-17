import type { TournamentBlock } from "@/types/content";
import type { AppLocale } from "@/lib/locale";
import { Rich } from "@/components/site/Rich";
import SmartLink from "@/components/site/SmartLink";
import { cn } from "@/lib/utils";

export default function Tournament({ block, locale }: { block: TournamentBlock; locale: AppLocale }) {
  return (
    <section id="torneo" className="sec t-light">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
        <div>
          {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
          <h2 className="h-big reveal" style={{ fontSize: "clamp(34px,6vw,88px)" }}>
            <Rich html={block.title} />
          </h2>
        </div>
        <div className="reveal">
          {block.lead && (
            <p className="lead !mt-0">
              <Rich html={block.lead} />
            </p>
          )}
          {block.keys.length > 0 && <Keys items={block.keys} className="mt-7" />}
        </div>
      </div>

      <div className={cn("mt-14 grid gap-6", block.dates.length > 1 ? "lg:grid-cols-2" : "mx-auto max-w-3xl")}>
        {block.dates.map((card) => (
          <div key={card.when} className="datecard reveal">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <div className="font-display text-5xl font-bold uppercase leading-none">{card.when}</div>
              <div className="text-sm font-bold uppercase tracking-widest text-[#6b7f95]">{card.who}</div>
            </div>
            {card.groups.map((g) => (
              <div key={g.title} className="mt-6">
                <h4 className="mb-3 text-sm font-bold uppercase tracking-[.2em] text-brand">{g.title}</h4>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2">
                  {g.items.map((c) => (
                    <div key={c.age + c.name + c.years} className={cn("cat", c.female && "cat--fem")}>
                      <span className="cat__age">{c.age}</span>
                      <span className="grid leading-tight">
                        <span className="text-sm font-bold uppercase">{c.name}</span>
                        <span className="text-sm text-[#6b7f95]">{c.years}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {card.note && (
              <p className="mt-5 text-sm text-[#4f6680]">
                <Rich html={card.note} />
              </p>
            )}
            {card.cta && (
              <SmartLink to={card.cta.href} locale={locale} className="btn mt-8 w-full">
                {card.cta.label}
              </SmartLink>
            )}
          </div>
        ))}
      </div>
      {block.dossierLabel && (
        <div className="reveal mt-10 text-center">
          <a href="#dossier" className="btn btn--line">
            {block.dossierLabel}
          </a>
        </div>
      )}
    </section>
  );
}

export function Keys({ items, className }: { items: { value: string; label: string }[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-x-10 gap-y-5", className)}>
      {items.map((k) => (
        <div key={k.label + k.value}>
          <b className="block font-display text-5xl leading-none text-brand">{k.value}</b>
          <span className="mt-1 block text-sm font-bold uppercase tracking-widest opacity-70">{k.label}</span>
        </div>
      ))}
    </div>
  );
}
