import { NextRequest, NextResponse } from "next/server";
import { registrationSchema } from "@/lib/registration-schema";
import { summarize, selectedWeeks } from "@/lib/registration";
import { getTournament } from "@/lib/tournament";
import { getPaymentMethods } from "@/lib/woocommerce/gateways";
import { createOrder, type OrderDraft } from "@/lib/woocommerce/orders";
import { countryCode } from "@/lib/countries";
import { UpstreamHttpError } from "@/lib/upstream-fetch";
import type { AppLocale } from "@/lib/locale";

/**
 * Inscripcion de equipos de la AC CUP -> pedido de WooCommerce.
 *
 * El servidor recalcula todo (tarifa, packs, reglas) con la configuracion
 * actual del torneo; lo que calcula el navegador es solo informativo.
 *
 *   200 { orderId, orderKey, paymentUrl }
 *   400 { error: "invalid", issues }        formato
 *   422 { error: "rules", errors: [...] }   reglas del torneo (claves registration.*)
 *   422 { error: "payment_method" }
 *   502 { error: "upstream" }
 */

const PACK_LABELS = ["Sin entrada acompañante", "+1 entrada · todo incluido", "+2 entradas · todo incluido"];

export async function POST(req: NextRequest) {
  const parsed = registrationSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) },
      { status: 400 },
    );
  }
  const input = parsed.data;
  const locale = input.locale as AppLocale;

  try {
    const [t, methods] = await Promise.all([getTournament(locale), getPaymentMethods()]);
    const summary = summarize(t, input);
    if (summary.errors.length) return NextResponse.json({ error: "rules", errors: summary.errors }, { status: 422 });

    const method = methods.find((m) => m.id === input.paymentMethod);
    if (!method) return NextResponse.json({ error: "payment_method" }, { status: 422 });

    const weeks = selectedWeeks(input.week);
    const catName = new Map(t.weeks.flatMap((w) => w.categories.map((c) => [c.id, `${c.name} (${c.birthYears})`] as const)));
    const dayLabel = new Map(t.weeks.flatMap((w) => w.arrivalDays.map((d) => [d.id, d.label] as const)));
    const clubLabel = input.convenido && input.clubId ? t.clubs.find((c) => c.id === input.clubId)?.name : undefined;
    const clubName = clubLabel ?? input.club;

    const teamsText = input.teams
      .map((x) => `${catName.get(x.categoryId) ?? x.categoryId}: ${x.name} — ${x.players} jug. / ${x.staff} téc.`)
      .join("\n");

    const draft: OrderDraft = {
      locale,
      kind: "torneo",
      method,
      notes: input.notes,
      billing: {
        firstName: input.responsible,
        lastName: "",
        company: clubName,
        email: input.email,
        phone: input.phone,
        address1: input.address,
        postcode: input.postcode,
        state: input.province === "Bizkaia" ? "BI" : input.province,
        country: countryCode(input.country) || "ES",
      },
      lines: summary.lines.map((l) => ({
        productId: t.productId,
        variationId: t.variationIds[summary.tariff][l.pack],
        quantity: l.quantity,
        name: `Inscripción AC CUP ${t.edition} · ${PACK_LABELS[l.pack]}`,
        unitPrice: l.unit,
        meta: [{ key: "Tarifa", value: summary.tariff === "convenido" ? "Club convenido" : "General" }],
      })),
      meta: [
        // Legible en el admin de WooCommerce
        { key: "Club", value: clubName },
        { key: "CIF", value: input.cif },
        { key: "Semana", value: input.week === "ambas" ? "Ambas" : `${input.week}ª` },
        { key: "Equipos", value: teamsText },
        { key: "Jugadores / técnicos", value: `${summary.players} / ${summary.staff}` },
        ...weeks
          .filter((w) => input.arrival[w])
          .map((w) => ({ key: `Llegada ${w}ª semana`, value: dayLabel.get(input.arrival[w]) ?? input.arrival[w] })),
        ...(input.preferredTime ? [{ key: "Hora preferida", value: input.preferredTime }] : []),
        { key: "Escudo", value: input.crestUrl ?? "Pendiente" },
        // Datos completos para integraciones (app del torneo, area del coordinador...)
        {
          key: "_campus_inscripcion",
          value: JSON.stringify({
            edition: t.edition,
            week: input.week,
            tariff: summary.tariff,
            clubId: input.clubId ?? null,
            club: clubName,
            cif: input.cif,
            country: input.country,
            province: input.province,
            teams: input.teams,
            packs: input.packs,
            arrival: input.arrival,
            preferredTime: input.preferredTime ?? null,
            crestUrl: input.crestUrl ?? null,
          }),
        },
        { key: "_campus_acepta_condiciones", value: "yes" },
        { key: "_campus_acepta_tratamiento_datos", value: "yes" },
        { key: "_campus_acepta_derechos_imagen", value: "yes" },
        { key: "_campus_acepta_comunicaciones", value: input.acceptMarketing ? "yes" : "no" },
      ],
    };

    return NextResponse.json(await createOrder(draft), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[inscripcion]", e instanceof UpstreamHttpError ? { status: e.status, body: e.body } : e);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
