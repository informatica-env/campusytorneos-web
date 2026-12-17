"use client";

import { useState } from "react";

export type FormState = "idle" | "sending" | "ok" | "error";

/** Envia un formulario a /api/contact. Lee FormData y convierte numeros/checkbox. */
export function useFormPost(tipo: string, locale: string) {
  const [state, setState] = useState<FormState>("idle");

  async function submit(form: HTMLFormElement, extra: Record<string, unknown> = {}) {
    if (!form.reportValidity()) return false;
    setState("sending");
    const data: Record<string, unknown> = { tipo, locale, ...extra };
    const fd = new FormData(form);
    for (const [k, v] of fd.entries()) {
      if (typeof v !== "string") continue;
      const input = form.elements.namedItem(k) as HTMLInputElement | null;
      if (input?.type === "checkbox") data[k] = true;
      else if (input?.type === "number") {
        if (v !== "") data[k] = Number(v);
      } else if (v !== "" || k === "web") data[k] = v;
    }
    for (const el of Array.from(form.querySelectorAll<HTMLInputElement>("input[type=checkbox][name]"))) {
      if (!el.checked) data[el.name] = false;
    }
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setState(res.ok ? "ok" : "error");
      return res.ok;
    } catch {
      setState("error");
      return false;
    }
  }

  return { state, setState, submit };
}
