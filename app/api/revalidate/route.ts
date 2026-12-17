import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { timingSafeEqual } from "crypto";

/**
 * Lo llama WordPress (mu-plugin campus-headless.php) al guardar productos,
 * paginas o ajustes. Mismo contrato que villarrealcf-web:
 *   POST /api/revalidate?tag=productos   cabecera x-revalidate-secret
 * Lista blanca: una etiqueta desconocida responde 400 en vez de "hecho".
 */
const TAGS = new Set(["productos", "contenido", "pasarelas"]);

function authorized(req: NextRequest): boolean {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) return false;
  const got = req.headers.get("x-revalidate-secret") ?? req.nextUrl.searchParams.get("secret") ?? "";
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handle(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const tag = req.nextUrl.searchParams.get("tag");
  if (tag) {
    if (!TAGS.has(tag)) {
      return NextResponse.json({ error: "etiqueta desconocida", tag, permitidas: [...TAGS] }, { status: 400 });
    }
    revalidateTag(tag, { expire: 0 });
    return NextResponse.json({ revalidated: true, tag });
  }
  for (const t of TAGS) revalidateTag(t, { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ revalidated: true });
}

export const GET = handle;
export const POST = handle;
