import { z } from "zod";
import { LOCALES } from "@/lib/locale";

/**
 * Esquemas compartidos por el formulario (cliente) y /api/checkout (servidor).
 * El servidor SIEMPRE vuelve a validar: lo que llega del navegador no es fiable.
 * Los mensajes son claves de messages/*.json (checkout.errors.*).
 */

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export const participantSchema = z.object({
  firstName: z.string().trim().min(1, "required").max(80),
  lastName: z.string().trim().min(1, "required").max(120),
  birthDate: z
    .string()
    .regex(isoDate, "date")
    .refine((v) => {
      const d = new Date(v);
      const year = d.getFullYear();
      return !Number.isNaN(d.getTime()) && year > 1990 && d < new Date();
    }, "date"),
  gender: z.enum(["M", "F", "X"]).optional(),
  shirtSize: z.string().trim().min(1, "required").max(20),
  club: z.string().trim().max(120).optional(),
  position: z.string().trim().max(60).optional(),
  medicalNotes: z.string().trim().max(1000).optional(),
});

export const billingSchema = z.object({
  firstName: z.string().trim().min(1, "required").max(80),
  lastName: z.string().trim().min(1, "required").max(120),
  dni: z
    .string()
    .trim()
    .max(20)
    .regex(/^[0-9XYZxyz][0-9]{7}[A-Za-z]$|^$/, "dni")
    .optional(),
  email: z.string().trim().email("email").max(160),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ]{9,15}$/, "phone"),
  address1: z.string().trim().min(1, "required").max(200),
  city: z.string().trim().min(1, "required").max(100),
  postcode: z.string().trim().regex(/^[0-9A-Za-z -]{4,10}$/, "postcode"),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().length(2).default("ES"),
});

export const cartLineSchema = z.object({
  key: z.string().min(1).max(64),
  productId: z.number().int().positive(),
  variationId: z.number().int().positive().optional(),
  participant: participantSchema,
});

export const checkoutSchema = z.object({
  locale: z.enum(LOCALES as unknown as [string, ...string[]]),
  items: z.array(cartLineSchema).min(1).max(20),
  billing: billingSchema,
  paymentMethod: z.string().min(1).max(64),
  notes: z.string().trim().max(1000).optional(),
  acceptTerms: z.literal(true, { message: "terms" }),
  acceptImageRights: z.boolean().default(false),
  acceptMarketing: z.boolean().default(false),
});

export const quoteSchema = z.object({
  items: z
    .array(
      z.object({
        key: z.string().min(1).max(64),
        productId: z.number().int().positive(),
        variationId: z.number().int().positive().optional(),
      }),
    )
    .max(20),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ParticipantInput = z.infer<typeof participantSchema>;
export type BillingInput = z.infer<typeof billingSchema>;
