import { z } from "zod";
import { LOCALES } from "@/lib/locale";

/**
 * Inscripcion de equipos (AC CUP). Mismos campos que el formulario actual
 * (inscripcion-2027), mas la forma de pago.
 * Compartido por el formulario (cliente) y /api/inscripcion (servidor).
 */

export const teamSchema = z.object({
  categoryId: z.string().min(1).max(60),
  name: z.string().trim().min(1, "v_nombres").max(80),
  players: z.number().int().min(1, "e_players_team").max(40, "e_players_team"),
  staff: z.number().int().min(0).max(3, "e_staff"),
});

export const registrationSchema = z.object({
  locale: z.enum(LOCALES as unknown as [string, ...string[]]),
  week: z.enum(["1", "2", "ambas"], { message: "v_sem" }),
  convenido: z.boolean({ message: "v_conv" }),
  clubId: z.string().max(20).optional(),
  club: z.string().trim().min(1, "club").max(160),
  cif: z.string().trim().min(1, "cif").max(20),
  address: z.string().trim().min(1, "dir").max(200),
  country: z.string().trim().min(1, "pais").max(80),
  postcode: z.string().trim().regex(/^[0-9A-Za-z ]{3,10}$/, "e_postal"),
  responsible: z.string().trim().min(1, "resp").max(160),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/, "tel"),
  email: z.string().trim().email("email").max(160),
  province: z.string().trim().min(1, "v_prov").max(80),
  crestUrl: z.string().url().max(500).optional(),
  crestLater: z.boolean().default(false),
  arrival: z.record(z.string(), z.string().max(20)).default({}),
  preferredTime: z.string().trim().max(20).optional(),
  teams: z.array(teamSchema).min(1, "v_jug").max(60),
  packs: z.tuple([z.number().int().min(0), z.number().int().min(0), z.number().int().min(0)]),
  notes: z.string().trim().max(2000).optional(),
  consents: z.object({
    privacy: z.literal(true, { message: "v_cons" }),
    data: z.literal(true, { message: "v_cons" }),
    image: z.literal(true, { message: "v_cons" }),
  }),
  acceptMarketing: z.boolean().default(false),
  paymentMethod: z.string().min(1).max(64),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
