import type { DistancesBlock } from "@/types/content";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";

export default function Distances({ block }: { block: DistancesBlock }) {
  return (
    <section id="euskadi" className="sec sec--dark">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
        <div>
          {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
          <h2 className="h-big reveal" style={{ fontSize: "clamp(34px,6vw,88px)" }}>
            <Rich html={block.title} />
          </h2>
        </div>
        {block.lead && (
          <p className="lead reveal !mt-0">
            <Rich html={block.lead} />
          </p>
        )}
      </div>
      <figure className="reveal relative mt-12 aspect-[21/9] overflow-hidden rounded-3xl">
        <Pic src={block.image.src} alt={block.image.alt} fill sizes="100vw" className="object-cover" />
      </figure>
      <div className="reveal mt-10 text-sm font-bold uppercase tracking-[.3em] text-brand">{block.label}</div>
      <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-5">
        {block.items.map((d) => (
          <div key={d.title} className="reveal border-t border-white/15 pt-4">
            <b className="font-display text-6xl leading-none">
              {d.value}
              {d.unit && <small className="ml-1 text-xl text-soft">{d.unit}</small>}
            </b>
            <u className="mt-2 block text-lg font-bold uppercase no-underline">{d.title}</u>
            <span className="text-soft">{d.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
