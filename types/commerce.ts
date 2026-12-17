/**
 * Tipos del catalogo y de los pedidos.
 * Un "campus" o "torneo" es un producto de WooCommerce (simple o variable).
 * Las variaciones suelen ser turnos/semanas o categorias de edad.
 */

export type ProductType = "simple" | "variable";
export type ProductKind = "campus" | "torneo";
export type StockStatus = "instock" | "outofstock" | "onbackorder";

export interface ProductAttribute {
  /** slug del atributo, p.ej. "pa_turno" o "turno" */
  name: string;
  label: string;
  options: { value: string; label: string }[];
}

export interface ProductVariation {
  id: number;
  /** atributo -> valor (slug) */
  attributes: Record<string, string>;
  price: number;
  regularPrice: number;
  stockStatus: StockStatus;
  stockQuantity: number | null;
  sku?: string;
}

export interface Product {
  id: number;
  slug: string;
  kind: ProductKind;
  type: ProductType;
  name: string;
  shortDescription: string;
  description: string;
  images: { src: string; alt: string }[];
  price: number;
  regularPrice: number;
  /** Precio minimo/maximo en productos variables */
  priceRange?: { min: number; max: number };
  stockStatus: StockStatus;
  stockQuantity: number | null;
  attributes: ProductAttribute[];
  variations: ProductVariation[];
  /** Metadatos del campus (ACF en WordPress) */
  meta: {
    startDate?: string;
    endDate?: string;
    location?: string;
    ages?: string;
    schedule?: string;
    includes?: string[];
    /** Muestra el bloque de financiacion de SeQura */
    sequraEnabled?: boolean;
  };
  categories: { slug: string; name: string }[];
}

/** Datos del jugador/a inscrito. Cada linea del carrito es un participante. */
export interface Participant {
  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  gender?: "M" | "F" | "X";
  shirtSize: string;
  club?: string;
  position?: string;
  medicalNotes?: string;
}

export interface CartItem {
  /** id local de la linea */
  key: string;
  productId: number;
  variationId?: number;
  slug: string;
  name: string;
  variationLabel?: string;
  image?: string;
  /** precio unitario en el momento de anadir (solo informativo) */
  price: number;
  participant: Participant;
}

export interface BillingDetails {
  firstName: string;
  lastName: string;
  dni?: string;
  email: string;
  phone: string;
  address1: string;
  city: string;
  postcode: string;
  state?: string;
  country: string;
}

export type PaymentMethodId = string;

export interface PaymentMethod {
  id: PaymentMethodId;
  title: string;
  description?: string;
  /** determina el icono */
  kind: "card" | "bizum" | "financing" | "transfer" | "other";
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "on-hold"
  | "completed"
  | "cancelled"
  | "refunded"
  | "failed";

export interface OrderSummary {
  id: number;
  number: string;
  key: string;
  status: OrderStatus;
  total: number;
  currency: string;
  paymentMethod: string;
  paymentMethodTitle: string;
  billingEmail: string;
  billingName: string;
  createdAt: string;
  /** URL para (re)intentar el pago si el pedido sigue pendiente */
  paymentUrl?: string;
  lines: { name: string; total: number; meta: { label: string; value: string }[] }[];
}

/** Resultado de crear un pedido: a donde mandar al usuario para pagar */
export interface CheckoutResult {
  orderId: number;
  orderKey: string;
  paymentUrl: string;
}

export interface QuoteLine {
  key: string;
  productId: number;
  variationId?: number;
  name: string;
  price: number;
  available: boolean;
  issue?: string;
}

export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  total: number;
  valid: boolean;
}
