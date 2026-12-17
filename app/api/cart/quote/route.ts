import { NextRequest, NextResponse } from "next/server";
import { quoteSchema } from "@/lib/checkout-schema";
import { quoteLines } from "@/lib/woocommerce/quote";

/** Precio y disponibilidad actuales de las lineas del carrito. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const quote = await quoteLines(parsed.data.items);
    return NextResponse.json(quote, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[quote]", e);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
