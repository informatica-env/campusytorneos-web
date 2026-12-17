import { NextRequest, NextResponse } from "next/server";
import { checkoutSchema, type CheckoutInput } from "@/lib/checkout-schema";
import { quoteLines } from "@/lib/woocommerce/quote";
import { getPaymentMethods } from "@/lib/woocommerce/gateways";
import { createOrder, type OrderDraft } from "@/lib/woocommerce/orders";
import { UpstreamHttpError } from "@/lib/upstream-fetch";
import type { AppLocale } from "@/lib/locale";

/**
 * Checkout de campus (inscripciones individuales desde el carrito).
 *
 *   200 { orderId, orderKey, paymentUrl }
 *   400 { error: "invalid", issues }   datos no validos
 *   409 { error: "cart", quote }       precio/stock cambiado
 *   422 { error: "payment_method" }    pasarela no disponible
 *   502 { error: "upstream" }          WooCommerce no responde o rechaza
 */

function participantMeta(p: CheckoutInput["items"][number]["participant"]) {
  const rows = [
    { key: "Participante", value: `${p.firstName} ${p.lastName}` },
    { key: "Fecha de nacimiento", value: p.birthDate },
    { key: "Talla camiseta", value: p.shirtSize },
  ];
  if (p.gender) rows.push({ key: "Sexo", value: p.gender });
  if (p.club) rows.push({ key: "Club", value: p.club });
  if (p.position) rows.push({ key: "Posición", value: p.position });
  if (p.medicalNotes) rows.push({ key: "Alergias / observaciones médicas", value: p.medicalNotes });
  return rows;
}

export async function POST(req: NextRequest) {
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) },
      { status: 400 },
    );
  }
  const input = parsed.data;

  try {
    const [quote, methods] = await Promise.all([quoteLines(input.items), getPaymentMethods()]);
    if (!quote.valid) return NextResponse.json({ error: "cart", quote }, { status: 409 });

    const method = methods.find((m) => m.id === input.paymentMethod);
    if (!method) return NextResponse.json({ error: "payment_method" }, { status: 422 });

    const b = input.billing;
    const draft: OrderDraft = {
      locale: input.locale as AppLocale,
      kind: "campus",
      method,
      notes: input.notes,
      billing: {
        firstName: b.firstName,
        lastName: b.lastName,
        email: b.email,
        phone: b.phone,
        address1: b.address1,
        city: b.city,
        postcode: b.postcode,
        state: b.state,
        country: b.country,
      },
      lines: input.items.map((item) => {
        const q = quote.lines.find((l) => l.key === item.key)!;
        return {
          productId: item.productId,
          variationId: item.variationId,
          quantity: 1,
          name: q.name,
          unitPrice: q.price,
          meta: participantMeta(item.participant),
        };
      }),
      meta: [
        { key: "_billing_dni", value: b.dni ?? "" },
        { key: "_campus_acepta_condiciones", value: "yes" },
        { key: "_campus_acepta_derechos_imagen", value: input.acceptImageRights ? "yes" : "no" },
        { key: "_campus_acepta_comunicaciones", value: input.acceptMarketing ? "yes" : "no" },
      ],
    };

    return NextResponse.json(await createOrder(draft), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[checkout]", e instanceof UpstreamHttpError ? { status: e.status, body: e.body } : e);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
