import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isMockMode } from "@/lib/config";
import { wpUrl } from "@/lib/wp-api";

/**
 * Formularios de la web (mismos que la actual):
 *   contacto         pie de pagina
 *   consulta         modal "¿Hablamos?"
 *   dossier          descarga del dossier (lead club/familia)
 *   solicitud_julio  "Solicita plazas" de julio
 *
 * En WordPress los recibe campus/v1/contact (mu-plugin), que envia el email
 * y guarda el lead. Campo "web" = honeypot (debe llegar vacio).
 */

const base = {
  locale: z.string().max(5),
  email: z.string().trim().email().max(160),
  privacidad: z.literal(true),
  novedades: z.boolean().optional(),
  web: z.string().max(0).optional(),
};
const txt = (max = 160) => z.string().trim().min(1).max(max);
const opt = (max = 160) => z.string().trim().max(max).optional();
const num = z.number().int().min(0).max(60).optional();

const schema = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("contacto"), ...base, nombre: txt(), telefono: opt(30), mensaje: txt(5000) }),
  z.object({
    tipo: z.literal("consulta"),
    ...base,
    nombre: txt(),
    apellidos: txt(),
    telefono: txt(30),
    club: txt(),
    mensaje: txt(5000),
  }),
  z.object({
    tipo: z.literal("dossier"),
    ...base,
    perfil: z.enum(["club", "familia"]),
    club: opt(),
    nombre: txt(),
    apellidos: txt(),
    telefono: txt(30),
    cp: txt(10),
  }),
  z.object({
    tipo: z.literal("solicitud_julio"),
    ...base,
    club: txt(),
    pais: txt(80),
    ciudad: opt(80),
    nombre: txt(),
    telefono: txt(30),
    equipos_benjamin: num,
    equipos_alevin: num,
    equipos_infantil: num,
    equipos_cadete: num,
    jugadores_benjamin: num,
    jugadores_alevin: num,
    jugadores_infantil: num,
    jugadores_cadete: num,
    staff_benjamin: num,
    staff_alevin: num,
    staff_infantil: num,
    staff_cadete: num,
    alojamiento: txt(120),
    noches: opt(120),
    familias: txt(160),
    mensaje: opt(5000),
  }),
]);

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { web, ...data } = parsed.data;

  if (data.tipo === "solicitud_julio") {
    const teams = (["benjamin", "alevin", "infantil", "cadete"] as const).reduce(
      (s, c) => s + (data[`equipos_${c}`] ?? 0),
      0,
    );
    if (teams < 1) return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  if (isMockMode()) {
    console.info("[forms:mock]", data.tipo, data.email);
    return NextResponse.json({ ok: true });
  }

  const res = await fetch(wpUrl("/campus/v1/contact"), {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-campus-secret": process.env.CONTACT_SHARED_SECRET ?? "" },
    body: JSON.stringify(data),
    cache: "no-store",
  }).catch(() => null);

  if (!res?.ok) return NextResponse.json({ error: "upstream" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
