"use client";

import { MessageCircle } from "lucide-react";
import { useSite, useUi } from "./Providers";

export default function ContactFab() {
  const { dict } = useSite();
  const { open } = useUi();
  return (
    <button
      type="button"
      onClick={() => open({ kind: "contact" })}
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-left text-[#002a4a] shadow-[0_16px_40px_rgba(0,0,0,.45)] transition hover:-translate-y-0.5"
    >
      <span className="grid size-11 place-items-center rounded-full bg-brand text-on-brand">
        <MessageCircle className="size-5" />
      </span>
      <span className="hidden leading-tight sm:block">
        <b className="block uppercase">{dict.fab.title}</b>
        <span className="text-sm text-[#4f6680]">{dict.fab.sub}</span>
      </span>
    </button>
  );
}
