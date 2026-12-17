import { NextRequest, NextResponse } from "next/server";
import { isMockMode } from "@/lib/config";
import { wpUrl } from "@/lib/wp-api";

/**
 * Subida del escudo del club a la mediateca de WordPress.
 * Usa una Application Password (WP_APP_USER / WP_APP_PASSWORD) de un usuario
 * con rol "Autor" como minimo. Igual que villarrealcf-web.
 */
const MAX_BYTES = 2 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/png": "png", "image/svg+xml": "svg", "image/webp": "webp" };

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext || file.size > MAX_BYTES) return NextResponse.json({ error: "type" }, { status: 400 });

  if (isMockMode()) {
    return NextResponse.json({ url: `https://example.invalid/escudos/mock-${Date.now()}.${ext}` });
  }

  const user = process.env.WP_APP_USER;
  const pass = process.env.WP_APP_PASSWORD;
  if (!user || !pass) return NextResponse.json({ error: "not_configured" }, { status: 501 });

  const res = await fetch(wpUrl("/wp/v2/media"), {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64"),
      "Content-Type": file.type,
      "Content-Disposition": `attachment; filename="escudo-${Date.now()}.${ext}"`,
    },
    body: Buffer.from(await file.arrayBuffer()),
    cache: "no-store",
  }).catch(() => null);

  if (!res?.ok) return NextResponse.json({ error: "upstream" }, { status: 502 });
  const media = (await res.json()) as { source_url?: string };
  return NextResponse.json({ url: media.source_url });
}
