"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import type { QuoteRequestBlock } from "@/types/content";
import { href } from "@/lib/links";
import { Rich } from "@/components/site/Rich";
import { useSite } from "@/components/site/Providers";
import { useFormPost } from "@/components/site/useFormPost";

const CATS = ["benjamin", "alevin", "infantil", "cadete"] as const;

/** "Solicita plazas" (julio): peticion de presupuesto, no compra. */
export default function QuoteRequest({ block }: { block: QuoteRequestBlock }) {
  const { dict, locale } = useSite();
  const t = dict.julyForm;
  const { state, submit } = useFormPost("solicitud_julio", locale);
  const [teams, setTeams] = useState<Record<string, number>>({});
  const [teamsError, setTeamsError] = useState(false);
  const active = CATS.filter((c) => (teams[c] ?? 0) > 0);

  return (
    <section id="plazas" className="sec sec--dark">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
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
          <ol className="mt-10 grid gap-6">
            {block.steps.map((s, i) => (
              <li key={s.title} className="reveal flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-on-brand font-display text-xl font-bold">{i + 1}</span>
                <div>
                  <b className="block text-xl uppercase">{s.title}</b>
                  <span className="text-soft">{s.text}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-2">
            {block.pills.map((p) => (
              <span key={p} className="chip">
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className="reveal rounded-3xl border border-white/10 bg-white/[.04] p-6 md:p-10">
          {state === "ok" ? (
            <div className="grid place-items-center gap-4 py-16 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-brand text-on-brand">
                <Check className="size-8" />
              </span>
              <p className="text-2xl font-bold uppercase">{t.ok}</p>
            </div>
          ) : (
            <form
              noValidate
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!active.length) {
                  setTeamsError(true);
                  return;
                }
                setTeamsError(false);
                submit(e.currentTarget);
              }}
            >
              <div>
                <p className="text-2xl font-bold uppercase">{t.title}</p>
                <p className="text-sm text-soft">{t.required}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field name="club" label={t.club} required className="sm:col-span-2" autoComplete="organization" />
                <Field name="pais" label={t.country} required autoComplete="country-name" />
                <Field name="ciudad" label={t.city} autoComplete="address-level2" />
                <Field name="nombre" label={t.contact} required autoComplete="name" />
                <Field name="telefono" label={t.phone} required type="tel" autoComplete="tel" />
                <Field name="email" label={t.email} required type="email" className="sm:col-span-2" autoComplete="email" />
              </div>

              <fieldset className="mt-2">
                <legend className="text-sm font-bold uppercase tracking-widest">
                  {t.teamsLabel} <i className="req">*</i>
                </legend>
                <p className="text-xs text-soft">{t.teamsHint}</p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {CATS.map((c) => (
                    <label key={c} className="fld">
                      <input
                        type="number"
                        name={`equipos_${c}`}
                        min={0}
                        max={20}
                        placeholder=" "
                        onChange={(e) => setTeams((p) => ({ ...p, [c]: Number(e.target.value) || 0 }))}
                      />
                      <span>{t.categories[c]}</span>
                    </label>
                  ))}
                </div>
                {teamsError && <p className="mt-2 text-sm text-[#ff6b75]">{t.atLeastOne}</p>}
              </fieldset>

              {active.length > 0 && (
                <div className="grid gap-3">
                  <p className="text-xs text-soft">{t.perCategory}</p>
                  {active.map((c) => (
                    <div key={c} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-3">
                      <b className="uppercase">{t.categories[c]}</b>
                      <label className="fld">
                        <input type="number" name={`jugadores_${c}`} min={1} max={60} placeholder=" " required />
                        <span>
                          {t.players} <i className="req">*</i>
                        </span>
                      </label>
                      <label className="fld">
                        <input type="number" name={`staff_${c}`} min={0} max={20} placeholder=" " required />
                        <span>
                          {t.staff} <i className="req">*</i>
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              )}

              <Select name="alojamiento" label={t.lodging} options={t.lodgingOptions} required />
              <Select name="noches" label={t.nights} options={t.nightsOptions} />
              <Select name="familias" label={t.families} options={t.familiesOptions} required />

              <label className="fld">
                <textarea name="mensaje" placeholder=" " />
                <span>{t.message}</span>
              </label>

              <label className="chk">
                <input type="checkbox" name="privacidad" required />
                <span>
                  <Link href={href(locale, "/politica-de-privacidad/")} className="underline" target="_blank">
                    {dict.contactForm.privacy}
                  </Link>{" "}
                  <i className="req">*</i>
                </span>
              </label>
              <label className="chk">
                <input type="checkbox" name="novedades" />
                <span>{dict.contactForm.news}</span>
              </label>
              <input name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <button type="submit" className="btn" disabled={state === "sending"}>
                {state === "sending" && <Loader2 className="size-4 animate-spin" />}
                {t.send}
              </button>
              {state === "error" && <p className="text-sm text-[#ff6b75]">{dict.contactForm.error}</p>}
              <p className="text-xs leading-relaxed text-soft/80">{dict.contactForm.legal}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ name, label, required, type = "text", className, autoComplete }: { name: string; label: string; required?: boolean; type?: string; className?: string; autoComplete?: string }) {
  return (
    <label className={`fld ${className ?? ""}`}>
      <input name={name} type={type} placeholder=" " required={required} autoComplete={autoComplete} />
      <span>
        {label} {required && <i className="req">*</i>}
      </span>
    </label>
  );
}

function Select({ name, label, options, required }: { name: string; label: string; options: string[]; required?: boolean }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-bold uppercase tracking-widest">
        {label} {required && <i className="req">*</i>}
      </span>
      <select name={name} required={required} defaultValue="" className="h-12 rounded-xl border border-white/15 bg-[#002a4a] px-3 text-base text-white">
        <option value="" disabled>
          —
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
