import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isMockMode } from "@/lib/config";
import { setMockOrderStatus } from "@/lib/woocommerce/orders";

/**
 * Solo modo mock: simula la notificacion de la pasarela (lo que en produccion
 * hace Redsys/SeQura contra WordPress).
 */
const schema = z.object({
  order: z.number().int().positive(),
  key: z.string().min(1),
  result: z.enum(["ok", "ko", "hold"]),
});

export async function POST(req: NextRequest) {
  if (!isMockMode()) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { order, key, result } = parsed.data;
  const updated = setMockOrderStatus(order, key, result === "ok" ? "processing" : result === "hold" ? "on-hold" : "failed");
  if (!updated) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ status: updated.status });
}
