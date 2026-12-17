import type { PhotoBlock } from "@/types/content";
import { asset, LOGO_V } from "@/lib/assets";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";
import { cn } from "@/lib/utils";

export default function Photo({ block }: { block: PhotoBlock }) {
  return (
    <section id={block.id ?? undefined} className={cn("relative isolate grid min-h-[92vh] items-center overflow-hidden px-[6vw] py-[14vh]", block.center && "text-center")}>
      <Pic src={block.background} alt="" fill sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,23,43,.85)_0%,rgba(0,23,43,.45)_60%,rgba(0,23,43,.2)_100%)]" />
      <div className={cn(block.center && "mx-auto flex flex-col items-center")}>
        {block.showV && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset(LOGO_V)} alt="V" className="reveal mb-6 h-28 w-auto" />
        )}
        {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
        <h2 className={cn("h-big reveal", block.center && "max-w-[18ch]")}>
          <Rich html={block.title} />
        </h2>
        {block.lead && (
          <p className={cn("lead reveal !text-white/85", block.center && "mx-auto")}>
            <Rich html={block.lead} />
          </p>
        )}
        {!!block.chips?.length && (
          <div className="mt-8 flex flex-wrap gap-3">
            {block.chips.map((c) => (
              <span key={c} className="chip reveal">
                {c}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
