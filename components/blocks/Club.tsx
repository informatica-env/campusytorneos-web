import type { ClubBlock } from "@/types/content";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";

export default function Club({ block }: { block: ClubBlock }) {
  return (
    <section id="club" className="t-yellow px-[6vw] py-[14vh]">
      <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
          <h2 className="h-big reveal" style={{ fontSize: "clamp(36px,6vw,92px)" }}>
            <Rich html={block.title} />
          </h2>
          {block.lead && (
            <p className="lead reveal !text-navy/85">
              <Rich html={block.lead} />
            </p>
          )}
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {block.items.map((it) => (
              <div key={it.title} className="reveal border-t border-navy/25 pt-4">
                <b className="block font-display text-3xl uppercase">{it.title}</b>
                <span className="text-navy/80">{it.text}</span>
              </div>
            ))}
          </div>
        </div>
        <figure className="reveal relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
            <Pic src={block.image.src} alt={block.image.alt} fill sizes="(max-width: 1024px) 90vw, 40vw" className="object-cover" />
          </div>
          <div className="absolute -top-10 right-0 aspect-[560/700] w-2/3">
            <Pic src={block.player} alt="" fill sizes="30vw" className="object-contain object-bottom" />
          </div>
          <div className="absolute -bottom-6 -left-6 h-24 w-40">
            <Pic src={block.seal.src} alt={block.seal.alt} fill sizes="160px" className="object-contain" />
          </div>
        </figure>
      </div>
    </section>
  );
}
