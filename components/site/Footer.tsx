"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Clock, Instagram, Mail, Phone } from "lucide-react";
import ContactForm from "./ContactForm";
import { useSite } from "./Providers";
import { asset, LOGO_SHIELD, LOGO_V, SITE_NAME } from "@/lib/assets";
import { href } from "@/lib/links";
import { LOCALES, LOCALE_LABELS } from "@/lib/locale";

function prettyTel(tel: string) {
  return tel.replace(/^\+34/, "").replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4");
}

export default function Footer() {
  const { dict, locale, settings } = useSite();
  const f = dict.footer;
  const pathname = usePathname();
  const rest = "/" + pathname.split("/").slice(2).join("/");
  const landing = rest === "/" || rest.startsWith("/julio");

  return (
    <footer id="contacto" className="relative overflow-hidden bg-[#00172b] px-[6vw] pb-10 pt-[14vh]">
      <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="kicker">{f.kicker}</div>
          <h2 className="h-big">{f.title}</h2>
          <p className="lead">{f.lead}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {settings.phones.map((p, i) => (
              <a key={p.tel} href={`tel:${p.tel}`} className="group rounded-2xl border border-white/10 p-5 transition hover:border-brand">
                <span className="flex items-center gap-2 text-xs uppercase tracking-widest text-soft">
                  <Phone className="size-4 text-brand" /> {f.phones[i]?.who ?? p.who}
                </span>
                <span className="mt-1 block text-3xl font-bold">
                  <small className="mr-1 text-base text-soft">+34</small>
                  {prettyTel(p.tel)}
                </span>
              </a>
            ))}
          </div>
          <p className="mt-6 flex items-start gap-2 text-soft">
            <Clock className="mt-1 size-4 text-brand" />
            <span>
              <b className="block text-sm uppercase tracking-widest text-white">{f.hoursLabel}</b>
              {f.hours}
            </span>
          </p>
          <a href={`mailto:${settings.email}`} className="mt-4 inline-flex items-center gap-2 text-2xl font-bold hover:text-brand">
            <Mail className="size-5 text-brand" /> {settings.email}
          </a>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <ContactForm variant="mini" />
        </div>
      </div>

      <div className="mt-20 grid gap-10 border-t border-white/10 pt-12 md:grid-cols-[1.4fr_1fr_auto]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(LOGO_SHIELD)} alt={SITE_NAME} className="h-20 w-auto" />
          <p className="mt-4 max-w-sm text-soft">{f.about}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noopener" className="btn btn--ghost">
                <Instagram className="size-4" /> {f.follow}
              </a>
            )}
            {settings.appStore && (
              <a href={settings.appStore} target="_blank" rel="noopener" aria-label="App Store">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/nueva/assets/img/ui/appstore.png")} alt="App Store" className="h-11 w-auto" />
              </a>
            )}
            {settings.googlePlay && (
              <a href={settings.googlePlay} target="_blank" rel="noopener" aria-label="Google Play">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/nueva/assets/img/ui/googleplay.png")} alt="Google Play" className="h-11 w-auto" />
              </a>
            )}
          </div>
        </div>
        <nav aria-label={f.colTitle}>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">{f.colTitle}</h3>
          <ul className="grid gap-2 text-soft">
            {f.cols.map((c) => (
              <li key={c.href}>
                <a href={landing || c.href === "#dossier" ? c.href : href(locale, "/" + c.href)} className="hover:text-white">
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(LOGO_V)} alt="" aria-hidden="true" className="hidden h-40 w-auto opacity-20 md:block" />
      </div>

      <div className="mt-12 flex flex-col gap-6 border-t border-white/10 pt-6 text-sm text-soft lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
          {f.legal.map((l) => (
            <Link key={l.href} href={href(locale, l.href)} className="hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
        <nav aria-label={dict.nav.langLabel} className="flex flex-wrap gap-4">
          {LOCALES.map((l) => (
            <Link key={l} href={`/${l}${rest}`} hrefLang={l} className={l === locale ? "text-white" : "hover:text-white"}>
              {LOCALE_LABELS[l]}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="inline-flex items-center gap-2 self-start hover:text-white"
        >
          <ArrowUp className="size-4" /> {f.up}
        </button>
      </div>
    </footer>
  );
}
