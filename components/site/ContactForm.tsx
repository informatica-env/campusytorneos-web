"use client";

import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { href } from "@/lib/links";
import { useSite } from "./Providers";
import { useFormPost } from "./useFormPost";

/**
 * Formulario de contacto. "mini" = pie de pagina; "full" = modal ¿Hablamos?
 * (mismos campos que la web actual).
 */
export default function ContactForm({ variant, onDone }: { variant: "mini" | "full"; onDone?: () => void }) {
  const { dict, locale } = useSite();
  const f = dict.contactForm;
  const m = dict.contactModal;
  const { state, setState, submit } = useFormPost(variant === "mini" ? "contacto" : "consulta", locale);

  if (state === "ok") {
    return (
      <div className="grid place-items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-brand text-on-brand">
          <Check className="size-7" />
        </span>
        <p className="text-2xl font-bold uppercase">{variant === "mini" ? f.okTitle : m.okTitle}</p>
        <p className="text-soft">{variant === "mini" ? f.okText : m.ok}</p>
        <button type="button" className="btn btn--ghost mt-2" onClick={() => (variant === "mini" ? setState("idle") : onDone?.())}>
          {variant === "mini" ? f.again : m.close}
        </button>
      </div>
    );
  }

  const privacy = (
    <label className="chk">
      <input type="checkbox" name="privacidad" required />
      <span>
        <Link href={href(locale, "/politica-de-privacidad/")} className="underline" target="_blank">
          {f.privacy}
        </Link>{" "}
        <i className="req">*</i>
      </span>
    </label>
  );

  return (
    <form
      noValidate
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
    >
      <div>
        <p className="text-2xl font-bold uppercase">{variant === "mini" ? f.title : m.formTitle}</p>
        <p className="text-sm text-soft">{variant === "mini" ? f.sub : m.required}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {variant === "mini" ? (
          <label className="fld sm:col-span-2">
            <input name="nombre" placeholder=" " required autoComplete="name" />
            <span>
              {f.name} <i className="req">*</i>
            </span>
          </label>
        ) : (
          <>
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
          </>
        )}
        <label className="fld">
          <input type="email" name="email" placeholder=" " required autoComplete="email" />
          <span>
            {f.email} <i className="req">*</i>
          </span>
        </label>
        <label className="fld">
          <input type="tel" name="telefono" placeholder=" " required={variant === "full"} autoComplete="tel" />
          <span>
            {f.phone} {variant === "full" && <i className="req">*</i>}
          </span>
        </label>
        {variant === "full" && (
          <label className="fld sm:col-span-2">
            <input name="club" placeholder=" " required autoComplete="organization" />
            <span>
              {m.club} <i className="req">*</i>
            </span>
          </label>
        )}
        <label className="fld sm:col-span-2">
          <textarea name="mensaje" placeholder=" " required minLength={5} />
          <span>
            {variant === "mini" ? f.message : m.message} <i className="req">*</i>
          </span>
        </label>
      </div>
      {privacy}
      <label className="chk">
        <input type="checkbox" name="novedades" />
        <span>{f.news}</span>
      </label>
      {/* honeypot */}
      <input name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button type="submit" className="btn mt-1 w-full sm:w-auto" disabled={state === "sending"}>
        {state === "sending" && <Loader2 className="size-4 animate-spin" />}
        {variant === "mini" ? f.send : m.send}
      </button>
      {state === "error" && <p className="text-sm text-[#ff6b75]">{f.error}</p>}
      <p className="text-xs leading-relaxed text-soft/80">{variant === "mini" ? f.legal : m.legal}</p>
    </form>
  );
}
