import type { StructureBlock, StructureCard } from "@/types/content";
import { asset, LOGO_V, SITE_LOGO_BLUE } from "@/lib/assets";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";
import { cn } from "@/lib/utils";

/**
 * "Asi se juega": en la web actual las fichas caen una sobre otra con el
 * scroll. Aqui se muestran como un tablero de documentos con un ligero giro.
 */
const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-1"];

export default function Structure({ block }: { block: StructureBlock }) {
  return (
    <section id="estructura" className="t-yellow relative overflow-hidden px-[6vw] py-[14vh]">
      <div className="kicker">{block.kicker}</div>
      <h2 className="h-big" style={{ fontSize: "clamp(28px,4.6vw,58px)" }}>
        <Rich html={block.title} />
      </h2>
      <div className="mt-12 grid gap-10 md:grid-cols-2 xl:grid-cols-3">
        {block.cards.map((c, i) => (
          <div key={i} className={cn("reveal transition duration-500 hover:rotate-0", TILT[i % TILT.length])}>
            <Card card={c} />
          </div>
        ))}
      </div>
    </section>
  );
}

function Card({ card }: { card: StructureCard }) {
  switch (card.kind) {
    case "ticket":
      return (
        <article className="doc flex min-h-[260px]">
          <div className="flex-1 p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(SITE_LOGO_BLUE)} alt="" className="h-8 w-auto" />
              <span>AC CUP 2027</span>
              <span className="ml-auto rounded bg-brand px-2 py-1 text-on-brand">{card.tag}</span>
            </div>
            <div className="doc__big mt-4 text-8xl text-brand">{card.big}</div>
            <h3 className="mt-2 text-2xl font-bold uppercase">{card.title}</h3>
            <p className="text-[#4f6680]">{card.text}</p>
          </div>
          <div className="flex w-20 flex-col items-center justify-between border-l-2 border-dashed border-[#002a4a33] py-4">
            <span className="text-xs font-bold uppercase tracking-widest [writing-mode:vertical-rl]">{card.stub}</span>
            <span className="h-16 w-8 bg-[repeating-linear-gradient(0deg,#002a4a_0_2px,transparent_2px_5px)]" />
            <span className="text-[10px] font-bold [writing-mode:vertical-rl]">{card.number}</span>
          </div>
        </article>
      );
    case "postal":
      return (
        <article className="doc grid min-h-[260px] grid-cols-2 gap-4 p-4">
          <div className="relative overflow-hidden rounded">
            <Pic src={card.image.src} alt={card.image.alt} fill sizes="300px" className="object-cover" />
            <span className="hand absolute left-3 top-2 text-2xl text-white drop-shadow">{card.greet}</span>
            <span className="absolute bottom-2 left-3 font-display text-4xl font-black uppercase text-white drop-shadow">{card.place}</span>
          </div>
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(SITE_LOGO_BLUE)} alt="" className="absolute right-0 top-0 h-12 w-auto rounded border-2 border-dashed border-[#002a4a33] p-1" />
            <div className="doc__big mt-10 text-7xl text-brand">{card.big}</div>
            <h3 className="text-xl font-bold uppercase">{card.title}</h3>
            <p className="hand mt-2 text-xl leading-tight text-[#2b3a8a]">{card.text}</p>
          </div>
        </article>
      );
    case "calendar":
      return (
        <article className="doc">
          <div className="flex items-baseline justify-between bg-brand px-5 py-3 text-on-brand">
            <b className="text-2xl uppercase">{card.month}</b>
            <span className="font-bold">{card.year}</span>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-4">
              <div className="doc__big text-7xl text-brand">{card.big}</div>
              <div>
                <h3 className="text-xl font-bold uppercase">{card.title}</h3>
                <p className="text-[#4f6680]">{card.text}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-sm">
              {card.weekdays.map((w, i) => (
                <i key={w + i} className="font-bold not-italic text-[#6b7f95]">
                  {w}
                </i>
              ))}
              {card.days.map((d, i) =>
                d ? (
                  <span
                    key={i}
                    className={cn(
                      "rounded py-1",
                      d.on && "bg-[#002a4a] font-bold text-white",
                      d.on && d.weekend && "bg-brand text-on-brand",
                      d.local && "ring-2 ring-[#1f9d55] ring-inset",
                    )}
                  >
                    {d.d}
                  </span>
                ) : (
                  <span key={i} />
                ),
              )}
            </div>
            <div className="mt-3 grid gap-1 text-xs text-[#4f6680]">
              {card.legend.map((l, i) => (
                <p key={l} className="flex items-center gap-2">
                  <span className={cn("size-3 rounded-sm", i === 0 ? "ring-2 ring-[#1f9d55]" : "bg-brand")} />
                  {l}
                </p>
              ))}
            </div>
          </div>
        </article>
      );
    case "photo":
      return (
        <article className="doc p-3 pb-5">
          <span className="absolute left-1/2 top-0 z-10 h-6 w-24 -translate-x-1/2 bg-[#ffffffb3] shadow" aria-hidden="true" />
          <div className="relative aspect-[4/3] overflow-hidden">
            <Pic src={card.image.src} alt={card.image.alt} fill sizes="400px" className="object-cover" />
          </div>
          <div className="mt-3 px-1">
            <span className="text-xs font-bold uppercase tracking-[.3em] text-brand">{card.kicker}</span>
            <div className="doc__big text-6xl">{card.big}</div>
            <h3 className="text-lg font-bold uppercase">{card.title}</h3>
            <p className="text-sm text-[#4f6680]">{card.text}</p>
          </div>
        </article>
      );
    case "pass":
      return (
        <article className="doc mx-auto max-w-[320px] rounded-2xl">
          <div className="flex items-center gap-2 bg-[#002a4a] px-5 py-3 text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(LOGO_V)} alt="" className="h-8 w-auto" />
            <span className="font-bold uppercase tracking-[.3em]">{card.tag}</span>
          </div>
          <div className="p-6">
            <h3 className="uppercase">
              <span className="block text-lg font-bold">{card.pre}</span>
              <span className="doc__big block text-5xl text-brand">{card.big}</span>
            </h3>
            {card.rowLabel && (
              <div className="mt-4 flex justify-between border-y border-[#002a4a1f] py-2 text-sm">
                <span className="uppercase text-[#6b7f95]">{card.rowLabel}</span>
                <b>{card.rowValue}</b>
              </div>
            )}
            <p className="hand mt-4 text-3xl text-[#2b3a8a]">{card.text}</p>
            {card.stamp && (
              <span className="mt-4 inline-block -rotate-6 rounded border-2 border-brand px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand">
                {card.stamp}
              </span>
            )}
          </div>
        </article>
      );
  }
}
