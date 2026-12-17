"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, Loader2, Lock, Upload } from "lucide-react";
import type { PaymentMethod } from "@/types/commerce";
import type { TournamentPublic } from "@/lib/tournament";
import { registrationSchema } from "@/lib/registration-schema";
import { selectedWeeks, summarize } from "@/lib/registration";
import { PROVINCES } from "@/lib/provinces";
import { formatDateRange, formatPrice } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { href } from "@/lib/links";
import { useSite } from "@/components/site/Providers";
import { Rich } from "@/components/site/Rich";
import PaymentMethods from "@/components/shop/PaymentMethods";
import { cn } from "@/lib/utils";

type Week = "1" | "2" | "ambas";
type TeamRow = { name: string; players: number; staff: number };

const MAX_TEAMS_PER_CAT = 6;

/**
 * Inscripcion de equipos (AC CUP). Mismos pasos que el formulario actual:
 * 1 semana · 2 club · 3 equipos · 4 packs · 5 observaciones · 6 consentimientos
 * · 7 resumen · 8 revision + forma de pago -> pedido WooCommerce -> pasarela.
 */
export default function RegistrationWizard({ tournament: t, methods }: { tournament: TournamentPublic; methods: PaymentMethod[] }) {
  const { dict, locale } = useSite();
  const r = dict.registration;

  const [week, setWeek] = useState<Week | undefined>();
  const [convenido, setConvenido] = useState<boolean | undefined>();
  const [clubId, setClubId] = useState("");
  const [club, setClub] = useState({ club: "", cif: "", address: "", country: "España", postcode: "", responsible: "", phone: "", email: "" });
  const [provMode, setProvMode] = useState<"Bizkaia" | "Otro" | "">("");
  const [province, setProvince] = useState("");
  const [crestUrl, setCrestUrl] = useState<string>();
  const [crestName, setCrestName] = useState("");
  const [crestLater, setCrestLater] = useState(false);
  const [crestState, setCrestState] = useState<"idle" | "uploading" | "error">("idle");
  const [arrival, setArrival] = useState<Record<string, string>>({});
  const [preferredTime, setPreferredTime] = useState("");
  const [teams, setTeams] = useState<Record<string, TeamRow[]>>({});
  const [packs, setPacks] = useState<[number, number, number]>([0, 0, 0]);
  const [notes, setNotes] = useState("");
  const [consents, setConsents] = useState({ privacy: false, data: false, image: false });
  const [marketing, setMarketing] = useState(false);
  const [method, setMethod] = useState(methods[0]?.id ?? "");
  const [stage, setStage] = useState<"form" | "review">("form");
  const [problems, setProblems] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const topRef = useRef<HTMLDivElement>(null);

  const weeks = selectedWeeks(week);
  const activeWeeks = t.weeks.filter((w) => weeks.includes(w.id));
  const finalProvince = provMode === "Bizkaia" ? "Bizkaia" : province;
  const catById = new Map(t.weeks.flatMap((w) => w.categories.map((c) => [c.id, { ...c, week: w.id }] as const)));

  const teamList = Object.entries(teams)
    .filter(([id]) => activeWeeks.some((w) => w.categories.some((c) => c.id === id)))
    .flatMap(([categoryId, rows]) => rows.map((row) => ({ categoryId, ...row })));

  const summary = summarize(t, {
    week,
    convenido,
    clubId: convenido ? clubId : undefined,
    teams: teamList,
    packs,
    province: finalProvince,
    arrival,
    crestUrl,
    crestLater,
  });
  const prices = t.prices[summary.tariff];
  const packTotal = packs[0] + packs[1] + packs[2];

  function setTeamCount(catId: string, n: number) {
    setTeams((prev) => {
      const rows = prev[catId] ?? [];
      const next = Array.from({ length: n }, (_, i) => rows[i] ?? { name: "", players: 0, staff: 0 });
      return { ...prev, [catId]: next };
    });
  }
  function updateTeam(catId: string, i: number, patch: Partial<TeamRow>) {
    setTeams((prev) => ({ ...prev, [catId]: (prev[catId] ?? []).map((row, j) => (j === i ? { ...row, ...patch } : row)) }));
  }

  async function uploadCrest(file: File) {
    setCrestState("uploading");
    setCrestName(file.name);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/upload-crest", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error();
      setCrestUrl(data.url);
      setCrestState("idle");
    } catch {
      setCrestUrl(undefined);
      setCrestState("error");
    }
  }

  function payload() {
    return {
      locale,
      week,
      convenido: convenido ?? false,
      clubId: convenido && clubId ? clubId : undefined,
      ...club,
      club: convenido && clubId ? t.clubs.find((c) => c.id === clubId)?.name ?? club.club : club.club,
      province: finalProvince,
      crestUrl,
      crestLater,
      arrival: finalProvince === "Bizkaia" ? {} : Object.fromEntries(weeks.filter((w) => arrival[w]).map((w) => [w, arrival[w]])),
      preferredTime: preferredTime || undefined,
      teams: teamList,
      packs,
      notes: notes || undefined,
      consents,
      acceptMarketing: marketing,
      paymentMethod: method || "-",
    };
  }

  /** Lista de etiquetas legibles de lo que falta (como "Revisa estos campos: ..."). */
  function collectProblems(): string[] {
    const keys = new Set<string>(summary.errors);
    const parsed = registrationSchema.safeParse(payload());
    if (!parsed.success) for (const i of parsed.error.issues) keys.add(i.message);
    if (convenido === undefined) keys.add("v_conv");
    const label = (k: string) => {
      const v = (r as Record<string, unknown>)[k];
      return typeof v === "string" ? fmt(v, [""]).replace(/<[^>]+>/g, "").trim() : k;
    };
    return [...keys].map(label);
  }

  function review(e: React.FormEvent) {
    e.preventDefault();
    const p = collectProblems();
    setProblems(p);
    if (p.length) {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setStage("review");
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function pay() {
    setSending(true);
    setSendError("");
    try {
      const res = await fetch("/api/inscripcion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.paymentUrl) {
        window.location.assign(data.paymentUrl);
        return;
      }
      const reason =
        data.error === "payment_method"
          ? dict.shop.errors.payment_method
          : data.error === "upstream"
            ? r.e_actualizacion
            : Array.isArray(data.errors)
              ? data.errors.map((k: string) => (r as Record<string, string>)[k] ?? k).join(", ")
              : r.e_retry;
      setSendError(fmt(r.e_envio, [reason]));
    } catch {
      setSendError(r.e_red);
    }
    setSending(false);
  }

  /* ------------------------------------------------------------------ */

  const sidebar = (
    <aside className="t-dark h-fit rounded-3xl bg-navy p-6 text-white lg:sticky lg:top-28">
      <h3 className="text-sm font-bold uppercase tracking-widest text-brand">{r.s7.replace(/^\d+ · /, "")}</h3>
      {!week || convenido === undefined ? (
        <p className="mt-3 text-soft">{r.summary_wait}</p>
      ) : (
        <>
          <p className="mt-3 text-sm text-soft">{summary.tariff === "convenido" ? r.tariffConv : r.tariffGen}</p>
          <ul className="mt-4 grid gap-2 text-sm">
            <li className="flex justify-between">
              <span>{r.review_teams}</span>
              <b>{summary.teams}</b>
            </li>
            <li className="flex justify-between">
              <span>{r.jug}</span>
              <b>{summary.players}</b>
            </li>
            <li className="flex justify-between">
              <span>{r.review_staff}</span>
              <b>{summary.staff}</b>
            </li>
          </ul>
          <ul className="mt-4 grid gap-2 border-t border-white/15 pt-4 text-sm">
            {summary.lines.length === 0 && <li className="text-soft">{r.review_none}</li>}
            {summary.lines.map((l) => (
              <li key={l.pack} className="flex justify-between gap-3">
                <span>
                  {l.quantity} × {r[`pack${l.pack}` as "pack0"]}
                </span>
                <b>{formatPrice(l.total, locale)}</b>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-white/15 pt-4 font-display text-3xl font-bold">
            <span>{dict.shop.total}</span>
            <span>{formatPrice(summary.total, locale)}</span>
          </div>
          {summary.players > 0 && (
            <p className={cn("mt-4 rounded-xl p-3 text-sm", packTotal === summary.players ? "bg-green-600/20" : "bg-brand/25")}>
              <Rich html={fmt(packTotal === summary.players ? r.crossok : r.crossbad, [summary.players, packTotal])} />
            </p>
          )}
        </>
      )}
    </aside>
  );

  if (stage === "review") {
    return (
      <div ref={topRef} className="mt-12 scroll-mt-28">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="grid gap-6">
            <Card title={r.review_h} sub={r.review_sub}>
              <dl className="grid gap-4 sm:grid-cols-2">
                <Item label={r.review_club}>
                  <b>{payload().club}</b>
                  <br />
                  {club.responsible} · {club.phone}
                  <br />
                  {club.email}
                  <br />
                  {club.address}, {club.postcode} · {finalProvince}, {club.country}
                </Item>
                <Item label={r.review_part}>
                  {activeWeeks.map((w) => (
                    <div key={w.id}>
                      {r.week} {w.id}: {formatDateRange(w.start, w.end, locale)}
                      {arrival[w.id] && finalProvince !== "Bizkaia" && (
                        <span className="block text-sm text-[#3d5671]">
                          {r.arrival}: {w.arrivalDays.find((d) => d.id === arrival[w.id])?.label}
                        </span>
                      )}
                    </div>
                  ))}
                  <span className="text-sm text-[#3d5671]">{summary.tariff === "convenido" ? r.review_partner : r.review_general}</span>
                </Item>
              </dl>
            </Card>
            <Card title={r.review_people}>
              <ul className="grid gap-2">
                {teamList.map((x, i) => (
                  <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-black/5 pb-2">
                    <span>
                      <b>{x.name}</b> · {catById.get(x.categoryId)?.name}
                    </span>
                    <span className="text-[#3d5671]">
                      {x.players} {r.jug} · {x.staff} {r.review_staff}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title={r.s8pay} sub={r.s8paysub}>
              <PaymentMethods methods={methods} value={method} onChange={setMethod} name="regPayment" />
            </Card>
            <p className="text-sm text-[#3d5671]">{r.review_price_note}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn--line" onClick={() => setStage("form")} disabled={sending}>
                <ArrowLeft className="size-4" /> {r.edit_review}
              </button>
              <button type="button" className="btn" onClick={pay} disabled={sending || !method}>
                {sending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
                {sending ? r.enviando : r.payNow}
              </button>
            </div>
            {sendError && <p className="font-bold text-brand">{sendError}</p>}
          </div>
          {sidebar}
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="mt-12 scroll-mt-28">
    <form onSubmit={review} noValidate>
      {problems.length > 0 && (
        <div role="alert" className="mb-8 rounded-2xl border border-brand bg-brand/10 p-4 font-bold text-brand">
          {r.v_alert}
          {problems.join(", ")}
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid gap-6">
          {/* 1 · Semana */}
          <Card title={r.s1} sub={r.s1sub}>
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["1", r.w1, r.w1d],
                  ["2", r.w2, r.w2d],
                  ["ambas", r.wa, r.wad],
                ] as const
              ).map(([v, title, desc]) => (
                <Choice key={v} on={week === v} onClick={() => setWeek(v)} title={title} desc={desc} />
              ))}
            </div>
          </Card>

          {/* 2 · Club */}
          <Card title={r.s2} sub={r.s2sub}>
            <div className="grid gap-4">
              <div>
                <span className="mb-2 block text-sm font-bold">
                  {r.conv} <i className="req">*</i>
                </span>
                <div className="flex gap-3">
                  <Choice on={convenido === true} onClick={() => setConvenido(true)} title={r.si} small />
                  <Choice on={convenido === false} onClick={() => setConvenido(false)} title={r.no} small />
                </div>
              </div>
              {convenido && (
                <Field label={r.club} req>
                  <select className="inp" value={clubId} onChange={(e) => setClubId(e.target.value)}>
                    <option value="">—</option>
                    {t.clubs.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                {!convenido && (
                  <Field label={r.club} req className="sm:col-span-2">
                    <input className="inp" value={club.club} onChange={(e) => setClub({ ...club, club: e.target.value })} autoComplete="organization" />
                  </Field>
                )}
                <Field label={r.cif} req>
                  <input className="inp" value={club.cif} onChange={(e) => setClub({ ...club, cif: e.target.value })} />
                </Field>
                <Field label={r.resp} req>
                  <input className="inp" value={club.responsible} onChange={(e) => setClub({ ...club, responsible: e.target.value })} autoComplete="name" />
                </Field>
                <Field label={r.dir} req className="sm:col-span-2">
                  <input className="inp" value={club.address} onChange={(e) => setClub({ ...club, address: e.target.value })} autoComplete="street-address" />
                </Field>
                <Field label={r.pais} req>
                  <input className="inp" value={club.country} onChange={(e) => setClub({ ...club, country: e.target.value })} autoComplete="country-name" />
                </Field>
                <Field label={r.codigo_postal} req hint={r.postal_hint}>
                  <input className="inp" value={club.postcode} onChange={(e) => setClub({ ...club, postcode: e.target.value })} autoComplete="postal-code" />
                </Field>
                <Field label={r.tel} req>
                  <input className="inp" type="tel" value={club.phone} onChange={(e) => setClub({ ...club, phone: e.target.value })} autoComplete="tel" />
                </Field>
                <Field label={r.email} req>
                  <input className="inp" type="email" placeholder={r.email_ph} value={club.email} onChange={(e) => setClub({ ...club, email: e.target.value })} autoComplete="email" />
                </Field>
              </div>

              <div>
                <span className="mb-2 block text-sm font-bold">
                  {r.prov} <i className="req">*</i>
                </span>
                <div className="flex flex-wrap gap-3">
                  <Choice on={provMode === "Bizkaia"} onClick={() => setProvMode("Bizkaia")} title="Bizkaia" small />
                  <Choice on={provMode === "Otro"} onClick={() => setProvMode("Otro")} title={r.otra} small />
                </div>
                {provMode === "Otro" && (
                  <select className="inp mt-3" value={province} onChange={(e) => setProvince(e.target.value)}>
                    <option value="">{r.provsel}</option>
                    {PROVINCES.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                )}
              </div>

              {provMode === "Otro" && activeWeeks.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeWeeks.map((w) => (
                    <Field key={w.id} label={`${r.dia} · ${w.id === "1" ? r.wkt1 : r.wkt2}`} req>
                      <select className="inp" value={arrival[w.id] ?? ""} onChange={(e) => setArrival({ ...arrival, [w.id]: e.target.value })}>
                        <option value="">{r.dia_sel}</option>
                        {w.arrivalDays.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  ))}
                </div>
              )}
              <Field label={r.hora}>
                <input className="inp" type="time" placeholder={r.hora_ph} value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} />
              </Field>

              <div>
                <span className="mb-2 block text-sm font-bold">
                  {r.escudo} <i className="req">*</i>
                </span>
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-black/15 p-5 transition hover:border-brand",
                    crestLater && "pointer-events-none opacity-40",
                  )}
                >
                  {crestState === "uploading" ? <Loader2 className="size-6 animate-spin text-brand" /> : <Upload className="size-6 text-brand" />}
                  <span className="text-sm">
                    {crestState === "uploading" ? r.crestUploading : crestUrl ? <b>{crestName}</b> : <Rich html={r.escdrop} />}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/svg+xml,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadCrest(f);
                    }}
                  />
                </label>
                {crestState === "error" && <p className="mt-1 text-sm text-brand">{r.crestError}</p>}
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={crestLater} onChange={(e) => setCrestLater(e.target.checked)} className="accent-brand" />
                  {r.esc_later}
                </label>
              </div>
            </div>
          </Card>

          {/* 3 · Equipos */}
          <Card title={r.s3} sub={r.s3sub}>
            {!activeWeeks.length && <p className="text-[#6b7f95]">{r.summary_wait}</p>}
            {activeWeeks.map((w) => (
              <div key={w.id} className="mt-2">
                <h4 className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">{w.id === "1" ? r.wkt1 : r.wkt2}</h4>
                <div className="grid gap-3">
                  {w.categories.map((c) => {
                    const rows = teams[c.id] ?? [];
                    return (
                      <div key={c.id} className={cn("rounded-2xl border p-4 transition", rows.length ? "border-brand/40 bg-brand/[.03]" : "border-black/10")}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span>
                            <b className="font-display text-2xl uppercase">{c.name}</b> <span className="text-sm text-[#6b7f95]">{c.birthYears}</span>
                          </span>
                          <select className="inp !w-auto" value={rows.length} onChange={(e) => setTeamCount(c.id, Number(e.target.value))} aria-label={`${c.name} · ${r.teams}`}>
                            <option value={0}>{r.equipos0}</option>
                            {Array.from({ length: MAX_TEAMS_PER_CAT }, (_, i) => (
                              <option key={i + 1} value={i + 1}>
                                {i + 1} {i ? r.teams : r.team}
                              </option>
                            ))}
                          </select>
                        </div>
                        {rows.map((row, i) => (
                          <div key={i} className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
                            <Field label={fmt(r.eqN, [i + 1])} req>
                              <input className="inp" value={row.name} placeholder={fmt(r.eq_ph, [club.club || "Club", c.name])} onChange={(e) => updateTeam(c.id, i, { name: e.target.value })} />
                            </Field>
                            <Field label={r.njug} req>
                              <input className="inp" type="number" min={1} max={40} value={row.players || ""} onChange={(e) => updateTeam(c.id, i, { players: Number(e.target.value) || 0 })} />
                            </Field>
                            <Field label={`${r.tec} (≤3)`}>
                              <input className="inp" type="number" min={0} max={3} value={row.staff || ""} placeholder="0" onChange={(e) => updateTeam(c.id, i, { staff: Number(e.target.value) || 0 })} />
                            </Field>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </Card>

          {/* 4 · Packs */}
          <Card title={r.s4} sub={r.s4sub}>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand">{summary.tariff === "convenido" ? r.tariffConv : r.tariffGen}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {([0, 1, 2] as const).map((i) => (
                <div key={i} className="rounded-2xl border border-black/10 p-4">
                  <b className="block text-lg leading-tight">{r[`pack${i}` as "pack0"]}</b>
                  <span className="font-display text-4xl font-bold">{formatPrice(prices[i], locale)}</span>
                  <span className="block text-xs text-[#6b7f95]">{r.perPack}</span>
                  <input
                    className="inp mt-3"
                    type="number"
                    min={0}
                    max={2000}
                    value={packs[i] || ""}
                    placeholder="0"
                    aria-label={r[`pack${i}` as "pack0"]}
                    onChange={(e) => {
                      const next = [...packs] as [number, number, number];
                      next[i] = Math.max(0, Number(e.target.value) || 0);
                      setPacks(next);
                    }}
                  />
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-xl bg-[#f4f6f9] p-4 text-sm">
              <Rich html={r.aviso_ent} />
            </p>
          </Card>

          {/* 5 · Observaciones */}
          <Card title={r.s5} sub={r.s5sub}>
            <textarea className="inp" rows={4} placeholder={r.obs_ph} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Card>

          {/* 6 · Consentimientos */}
          <Card title={r.s6} sub={r.s6sub}>
            <div className="grid gap-3 text-sm">
              {(
                [
                  ["privacy", r.c1, r.c1l, "/politica-de-privacidad/"],
                  ["data", r.c2, r.c2l, "/proteccion-de-datos/"],
                  ["image", r.c3, r.c3l, "/cesion-imagenes/"],
                ] as const
              ).map(([k, text, link, to]) => (
                <label key={k} className="flex gap-2">
                  <input type="checkbox" className="mt-1 accent-brand" checked={consents[k]} onChange={(e) => setConsents({ ...consents, [k]: e.target.checked })} />
                  <span>
                    {text} <i className="req">*</i>{" "}
                    <Link href={href(locale, to)} target="_blank" className="underline">
                      {link}
                    </Link>
                  </span>
                </label>
              ))}
              <label className="flex gap-2">
                <input type="checkbox" className="mt-1 accent-brand" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
                <span>{dict.shop.acceptMarketing}</span>
              </label>
              <p className="text-xs leading-relaxed text-[#6b7f95]">{r.legal}</p>
            </div>
          </Card>

          <button type="submit" className="btn w-full sm:w-auto">
            {r.revisar}
          </button>
        </div>
        {sidebar}
      </div>
    </form>
    </div>
  );
}

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-6 ring-1 ring-black/5 md:p-8">
      <h2 className="font-display text-3xl font-bold uppercase leading-none">{title}</h2>
      {sub && <p className="mb-5 mt-2 text-[#3d5671]">{sub}</p>}
      {!sub && <div className="mb-5" />}
      {children}
    </section>
  );
}

function Choice({ on, onClick, title, desc, small }: { on: boolean; onClick: () => void; title: string; desc?: string; small?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "rounded-2xl border-2 text-left transition",
        small ? "px-5 py-2.5 font-bold" : "p-4",
        on ? "border-brand bg-brand text-on-brand" : "border-black/10 hover:border-brand",
      )}
    >
      <b className={cn("block", !small && "font-display text-2xl uppercase")}>{title}</b>
      {desc && <span className={cn("text-sm", on ? "text-white/85" : "text-[#3d5671]")}>{desc}</span>}
    </button>
  );
}

function Field({ label, req, hint, className, children }: { label: string; req?: boolean; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn("grid gap-1 text-sm", className)}>
      <span className="font-bold">
        {label} {req && <i className="req">*</i>}
      </span>
      {children}
      {hint && <span className="text-xs text-[#6b7f95]">{hint}</span>}
    </label>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-widest text-brand">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}
