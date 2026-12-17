"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Download, Loader2, Shield, Users } from "lucide-react";
import ModalShell from "./ModalShell";
import { useSite } from "./Providers";
import { useFormPost } from "./useFormPost";
import { asset } from "@/lib/assets";
import { href } from "@/lib/links";
import { LOCALE_LABELS, LOCALES } from "@/lib/locale";

/** Descarga del dossier: el usuario elige club/familia, deja sus datos y obtiene el PDF. */
export default function DossierModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dict, locale, settings } = useSite();
  const d = dict.dossier;
  const m = dict.contactModal;
  const f = dict.contactForm;
  const [profile, setProfile] = useState<"club" | "familia" | null>(null);
  const { state, setState, submit } = useFormPost("dossier", locale);

  function reset() {
    setProfile(null);
    setState("idle");
    onClose();
  }

  const pdf = asset(settings.dossiers[locale] ?? settings.dossiers.es);

  return (
    <ModalShell open={open} onClose={reset} title={d.title} closeLabel={dict.common.close}>
      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
        <div>
          <span className="kicker">{d.kicker}</span>
          <h2 className="text-4xl font-bold uppercase leading-none">{d.title}</h2>
          <div className="relative my-6 h-56">
            {d.pages.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={asset(src)}
                alt=""
                className="absolute top-0 h-full w-auto rounded-md shadow-2xl"
                style={{ left: `${i * 22}%`, transform: `rotate(${(i - 1) * 6}deg)`, zIndex: i }}
              />
            ))}
          </div>
          <ul className="grid gap-2 text-soft">
            {d.items.map((it) => (
              <li key={it} className="flex gap-2">
                <span className="text-brand">✓</span>
                {it}
              </li>
            ))}
          </ul>
        </div>

        <div>
          {state === "ok" ? (
            <div className="grid gap-4 rounded-2xl bg-white/5 p-8 text-center">
              <p className="text-3xl font-bold uppercase">{d.okText}</p>
              <a href={pdf} target="_blank" rel="noopener" className="btn">
                <Download className="size-4" /> {d.pdf}
              </a>
              <div className="flex flex-wrap justify-center gap-3 text-sm text-soft">
                {LOCALES.map((l) => (
                  <a key={l} className="underline hover:text-white" href={asset(settings.dossiers[l])} target="_blank" rel="noopener">
                    {LOCALE_LABELS[l]}
                  </a>
                ))}
              </div>
              <Link href={href(locale, "/inscripcion/")} className="btn btn--ghost" onClick={reset}>
                {d.register}
              </Link>
            </div>
          ) : !profile ? (
            <div className="grid gap-4">
              <p className="text-2xl font-bold uppercase">{d.question}</p>
              <p className="text-soft">{d.sub}</p>
              {(["club", "familia"] as const).map((p, i) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProfile(p)}
                  className="flex items-center gap-4 rounded-2xl border border-white/15 p-5 text-left transition hover:border-brand hover:bg-brand/10"
                >
                  <span className="grid size-12 place-items-center rounded-full bg-brand text-on-brand">
                    {p === "club" ? <Shield className="size-6" /> : <Users className="size-6" />}
                  </span>
                  <span>
                    <b className="block text-xl uppercase">{d.profiles[i]?.title}</b>
                    <span className="text-soft">{d.profiles[i]?.text}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <form
              noValidate
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                submit(e.currentTarget, { perfil: profile });
              }}
            >
              <button type="button" onClick={() => setProfile(null)} className="flex items-center gap-2 text-sm text-soft hover:text-white">
                <ArrowLeft className="size-4" /> {d.profiles[profile === "club" ? 0 : 1]?.title}
              </button>
              {profile === "club" && (
                <label className="fld">
                  <input name="club" placeholder=" " required />
                  <span>
                    {m.club} <i className="req">*</i>
                  </span>
                </label>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="fld">
                  <input name="nombre" placeholder=" " required autoComplete="given-name" />
                  <span>
                    {m.firstName} <i className="req">*</i>
                  </span>
                </label>
                <label className="fld">
                  <input name="apellidos" placeholder=" " required autoComplete="family-name" />
                  <span>
                    {m.lastName} <i className="req">*</i>
                  </span>
                </label>
                <label className="fld">
                  <input type="email" name="email" placeholder=" " required autoComplete="email" />
                  <span>
                    {f.email} <i className="req">*</i>
                  </span>
                </label>
                <label className="fld">
                  <input type="tel" name="telefono" placeholder=" " required autoComplete="tel" />
                  <span>
                    {f.phone} <i className="req">*</i>
                  </span>
                </label>
                <label className="fld">
                  <input name="cp" placeholder=" " required autoComplete="postal-code" maxLength={10} />
                  <span>
                    {d.postcode} <i className="req">*</i>
                  </span>
                </label>
              </div>
              <label className="chk">
                <input type="checkbox" name="privacidad" required />
                <span>
                  {f.privacy} <i className="req">*</i>
                </span>
              </label>
              <input name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
              <button type="submit" className="btn" disabled={state === "sending"}>
                {state === "sending" && <Loader2 className="size-4 animate-spin" />}
                {d.send}
              </button>
              {state === "error" && <p className="text-sm text-[#ff6b75]">{d.error}</p>}
            </form>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
