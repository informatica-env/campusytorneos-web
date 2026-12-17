import type { VisitBlock } from "@/types/content";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";

export default function Visit({ block }: { block: VisitBlock }) {
  return (
    <section id="visita" className="sec t-light">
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
          {block.family && (
            <div className="mt-6 inline-flex flex-col rounded-2xl bg-brand px-5 py-3 text-on-brand">
              <b className="text-xl uppercase">{block.family.title}</b>
              <span>{block.family.text}</span>
            </div>
          )}
        </div>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-5">
        {block.images.map((img, i) => (
          <figure key={img.src} className={`reveal relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-[3/4]"}`}>
            <Pic src={img.src} alt={img.alt} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
          </figure>
        ))}
      </div>
      {block.note && <p className="mt-4 text-sm text-[#6b7f95]">{block.note}</p>}
    </section>
  );
}
