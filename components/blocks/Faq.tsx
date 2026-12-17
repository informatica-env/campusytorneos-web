import type { FaqBlock } from "@/types/content";
import type { AppLocale } from "@/lib/locale";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Rich } from "@/components/site/Rich";
import SmartLink from "@/components/site/SmartLink";

export default function Faq({ block, locale, dossierLabel }: { block: FaqBlock; locale: AppLocale; dossierLabel: string }) {
  return (
    <section id="faq" className="sec t-light">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          {block.kicker && <div className="kicker reveal">{block.kicker}</div>}
          <h2 className="h-big reveal" style={{ fontSize: "clamp(34px,5vw,76px)" }}>
            <Rich html={block.title} />
          </h2>
          {block.lead && (
            <p className="lead reveal">
              <Rich html={block.lead} />
            </p>
          )}
          {(block.cta || block.dossier) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {block.cta && (
                <SmartLink to={block.cta.href} locale={locale} className="btn">
                  {block.cta.label}
                </SmartLink>
              )}
              {block.dossier && (
                <a href="#dossier" className="btn btn--line">
                  {dossierLabel}
                </a>
              )}
            </div>
          )}
        </div>
        <Accordion type="single" collapsible className="reveal">
          {block.items.map((it, i) => (
            <AccordionItem key={i} value={`q${i}`} className="border-black/10">
              <AccordionTrigger className="py-5 text-left font-display text-2xl font-bold uppercase hover:no-underline">
                {it.question}
              </AccordionTrigger>
              <AccordionContent className="text-lg leading-relaxed text-[#3d5671]">
                <Rich html={it.answer} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
