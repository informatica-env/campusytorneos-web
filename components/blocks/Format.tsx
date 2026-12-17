import type { FormatBlock } from "@/types/content";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";
import { Keys } from "./Tournament";

export default function Format({ block }: { block: FormatBlock }) {
  return (
    <section id="formato" className="sec t-light">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
        <div>
          {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
          <h2 className="h-big reveal" style={{ fontSize: "clamp(34px,6vw,88px)" }}>
            <Rich html={block.title} />
          </h2>
        </div>
        <Keys items={block.keys} className="reveal" />
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-[1.6fr_1fr]">
        {block.images.map((img, i) => (
          <figure key={img.src} className={`reveal relative overflow-hidden rounded-3xl ${i === 0 ? "aspect-[16/10]" : "aspect-[4/5] md:aspect-auto"}`}>
            <Pic src={img.src} alt={img.alt} fill sizes="(max-width: 768px) 100vw, 60vw" className="object-cover" />
          </figure>
        ))}
      </div>
    </section>
  );
}
