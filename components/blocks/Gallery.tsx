"use client";

import { useState } from "react";
import { ChevronDown, Play } from "lucide-react";
import type { GalleryBlock } from "@/types/content";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";
import { useUi } from "@/components/site/Providers";
import { cn } from "@/lib/utils";

export default function Gallery({ block }: { block: GalleryBlock }) {
  const { open } = useUi();
  const [am, setAm] = useState(false);
  return (
    <section id="momentos" className="relative overflow-hidden bg-[#00172b] py-[14vh]">
      <div className="flex flex-col gap-4 px-[6vw] pb-10 md:flex-row md:items-end md:justify-between">
        <div>
          {block.kicker && <div className="kicker">{block.kicker}</div>}
          <h2 className="h-big" style={{ fontSize: "clamp(40px,7vw,110px)" }}>
            <Rich html={block.title} />
          </h2>
        </div>
        {block.aftermovies.length > 0 && (
          <div className="relative">
            <button type="button" className="btn btn--ghost" onClick={() => setAm((v) => !v)} aria-expanded={am}>
              {block.aftermoviesLabel} <ChevronDown className={cn("size-4 transition", am && "rotate-180")} />
            </button>
            {am && (
              <div className="absolute right-0 z-20 mt-3 grid w-[min(88vw,360px)] gap-2 rounded-2xl border border-white/10 bg-[#002a4a] p-2 shadow-2xl">
                {block.aftermovies.map((m) => (
                  <button
                    key={m.youtubeId}
                    type="button"
                    onClick={() => open({ kind: "youtube", id: m.youtubeId, title: `${m.label} ${m.year}` })}
                    className="flex items-center gap-3 rounded-xl p-2 text-left hover:bg-white/10"
                  >
                    <span className="relative h-14 w-24 overflow-hidden rounded-lg">
                      <Pic src={`https://i.ytimg.com/vi/${m.youtubeId}/mqdefault.jpg`} alt="" fill sizes="96px" className="object-cover" />
                      <Play className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 fill-white" />
                    </span>
                    <span>
                      <b className="block text-xl">{m.year}</b>
                      <span className="text-sm text-soft">{m.label}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[6vw] pb-4">
        {block.images.map((img, i) => (
          <figure
            key={img.src + i}
            className={cn(
              "relative shrink-0 snap-start overflow-hidden rounded-2xl",
              i % 4 === 0 ? "h-[62vh] w-[min(70vw,420px)]" : "h-[48vh] w-[min(78vw,560px)] self-end",
            )}
          >
            <Pic src={img.src} alt={img.alt} fill sizes="(max-width: 768px) 80vw, 560px" className="object-cover transition duration-700 hover:scale-105" />
          </figure>
        ))}
      </div>
    </section>
  );
}
