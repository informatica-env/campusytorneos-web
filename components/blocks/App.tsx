import type { AppBlock } from "@/types/content";
import { Check } from "lucide-react";
import { Rich } from "@/components/site/Rich";
import Pic from "@/components/site/Pic";

const photo = (bg: string) => (bg.startsWith("/") || bg.startsWith("http") ? bg : `/nueva/assets/img/photos/${bg}.webp`);

export default function App({ block }: { block: AppBlock }) {
  return (
    <section id="app" className="relative isolate overflow-hidden px-[6vw] py-[14vh]">
      {block.background && (
        <>
          <Pic src={photo(block.background)} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-40" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#001d36] via-[#001d36]/85 to-[#001d36]/40" />
        </>
      )}
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
          <h2 className="h-big reveal" style={{ fontSize: "clamp(36px,6vw,92px)" }}>
            <Rich html={block.title} />
          </h2>
          {block.lead && (
            <p className="lead reveal">
              <Rich html={block.lead} />
            </p>
          )}
          <ul className="mt-8 grid gap-3">
            {block.items.map((it) => (
              <li key={it} className="reveal flex items-start gap-3 text-lg">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
                  <Check className="size-4" />
                </span>
                {it}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            {block.appStore && (
              <a href={block.appStore} target="_blank" rel="noopener" className="btn btn--line">
                App Store
              </a>
            )}
            {block.googlePlay && (
              <a href={block.googlePlay} target="_blank" rel="noopener" className="btn btn--line">
                Google Play
              </a>
            )}
          </div>
        </div>
        <div className="flex justify-center gap-4">
          {block.screens.map((s, i) => (
            <div
              key={s.src}
              className={`reveal relative aspect-[9/19] w-[42%] max-w-[260px] overflow-hidden rounded-[2rem] border-4 border-white/10 shadow-2xl ${i % 2 ? "translate-y-10" : ""}`}
            >
              <Pic src={s.src} alt={s.alt} fill sizes="260px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
