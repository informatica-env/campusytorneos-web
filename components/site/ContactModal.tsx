"use client";

import { Clock, Phone } from "lucide-react";
import ModalShell from "./ModalShell";
import ContactForm from "./ContactForm";
import { useSite } from "./Providers";
import { asset, LOGO_SHIELD, SITE_NAME } from "@/lib/assets";

export default function ContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dict, settings } = useSite();
  const m = dict.contactModal;
  const ft = dict.footer;
  return (
    <ModalShell open={open} onClose={onClose} title={m.title} closeLabel={dict.common.close}>
      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(LOGO_SHIELD)} alt={SITE_NAME} className="mb-5 h-16 w-auto" />
          <h2 className="text-4xl font-bold uppercase leading-none">{m.title}</h2>
          <p className="mt-3 text-soft">{m.lead}</p>
          <div className="mt-6 grid gap-3">
            {settings.phones.map((p, i) => (
              <a key={p.tel} href={`tel:${p.tel}`} className="flex items-center gap-3 rounded-2xl bg-white/5 p-4 transition hover:bg-white/10">
                <Phone className="size-5 text-brand" />
                <span>
                  <span className="block text-xs uppercase tracking-widest text-soft">{ft.phones[i]?.who ?? p.who}</span>
                  <span className="text-xl font-bold">{p.tel.replace(/^\+34/, "").replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4")}</span>
                </span>
              </a>
            ))}
          </div>
          <p className="mt-5 flex items-start gap-2 text-sm text-soft">
            <Clock className="mt-0.5 size-4 text-brand" />
            <span>
              <b className="block uppercase tracking-widest text-white">{ft.hoursLabel}</b>
              {ft.hours}
            </span>
          </p>
        </div>
        <ContactForm variant="full" onDone={onClose} />
      </div>
    </ModalShell>
  );
}
