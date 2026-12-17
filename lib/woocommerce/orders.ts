import "server-only";
import { randomBytes, timingSafeEqual } from "crypto";
import { CURRENCY, SITE_URL, isMockMode } from "@/lib/config";
import type { AppLocale } from "@/lib/locale";
import type { CheckoutResult, OrderStatus, OrderSummary, PaymentMethod } from "@/types/commerce";
import { wcFetch } from "./client";
import { mapWcOrder } from "./mappers";
import type { WcOrder } from "./wc-types";

/**
 * Creacion y lectura de pedidos de WooCommerce.
 *
 * FLUJO DE PAGO (modo WordPress)
 *  1. Next valida los datos y llama a createOrder() -> POST wc/v3/orders en
 *     estado "pending" con la pasarela elegida. WooCommerce calcula totales
 *     con SUS precios: el navegador nunca manda importes.
 *  2. La respuesta trae `payment_url` (pagina order-pay de WooCommerce). El
 *     navegador va alli y el plugin de Redsys / Bizum / seQura hace su parte.
 *  3. La notificacion de la pasarela llega DIRECTAMENTE a WordPress, que
 *     marca el pedido como pagado. Next no recibe notificaciones de pago.
 *  4. El mu-plugin (wordpress/mu-plugins/campus-headless.php) devuelve al
 *     usuario a /{lang}/pedido/confirmacion/ de Next, que lee el estado real
 *     con getOrder().
 *
 * En modo mock los pedidos viven en memoria del servidor y la "pasarela" es
 * /{lang}/pago-simulado/, que permite probar pago correcto y denegado.
 */

export interface OrderLineDraft {
  productId: number;
  variationId?: number;
  quantity: number;
  /** solo para el modo mock (en WooCommerce lo pone la tienda) */
  name: string;
  unitPrice: number;
  /** metadatos visibles en el pedido (admin y emails) */
  meta: { key: string; value: string }[];
}

export interface OrderDraft {
  locale: AppLocale;
  kind: "campus" | "torneo";
  billing: {
    firstName: string;
    lastName: string;
    company?: string;
    email: string;
    phone: string;
    address1: string;
    city?: string;
    postcode: string;
    state?: string;
    country: string;
  };
  lines: OrderLineDraft[];
  /** metadatos internos del pedido (empiezan por _) */
  meta: { key: string; value: string }[];
  notes?: string;
  method: PaymentMethod;
}

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/* ------------------------------ modo mock ------------------------------ */

type MockStore = { seq: number; orders: Map<number, OrderSummary> };
const g = globalThis as unknown as { __campusMockOrders?: MockStore };
const mockStore: MockStore = (g.__campusMockOrders ??= { seq: 5000, orders: new Map() });

function createMockOrder(d: OrderDraft): CheckoutResult {
  const id = ++mockStore.seq;
  const key = "wc_order_" + randomBytes(8).toString("hex");
  const paymentUrl = `/${d.locale}/pago-simulado/?${new URLSearchParams({ order: String(id), key })}`;
  mockStore.orders.set(id, {
    id,
    number: String(id),
    key,
    status: "pending",
    total: d.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0),
    currency: CURRENCY,
    paymentMethod: d.method.id,
    paymentMethodTitle: d.method.title,
    billingEmail: d.billing.email,
    billingName: [d.billing.company, `${d.billing.firstName} ${d.billing.lastName}`.trim()].filter(Boolean).join(" · "),
    createdAt: new Date().toISOString(),
    paymentUrl,
    lines: d.lines.map((l) => ({
      name: l.quantity > 1 ? `${l.name} × ${l.quantity}` : l.name,
      total: l.unitPrice * l.quantity,
      meta: l.meta.map((m) => ({ label: m.key, value: m.value })),
    })),
  });
  return { orderId: id, orderKey: key, paymentUrl };
}

export function setMockOrderStatus(id: number, key: string, status: OrderStatus): OrderSummary | null {
  const order = mockStore.orders.get(id);
  if (!order || !safeEqual(order.key, key)) return null;
  order.status = status;
  return order;
}

/* ------------------------------ API publica ----------------------------- */

export async function createOrder(d: OrderDraft): Promise<CheckoutResult> {
  if (isMockMode()) return createMockOrder(d);

  const b = d.billing;
  const order = await wcFetch<WcOrder>("/orders", {
    method: "POST",
    params: { lang: d.locale },
    body: {
      status: "pending",
      set_paid: false,
      currency: CURRENCY,
      payment_method: d.method.id,
      payment_method_title: d.method.title,
      customer_note: d.notes ?? "",
      billing: {
        first_name: b.firstName,
        last_name: b.lastName,
        company: b.company ?? "",
        address_1: b.address1,
        city: b.city ?? "",
        state: b.state ?? "",
        postcode: b.postcode,
        country: b.country,
        email: b.email,
        phone: b.phone,
      },
      line_items: d.lines.map((l) => ({
        product_id: l.productId,
        ...(l.variationId ? { variation_id: l.variationId } : {}),
        quantity: l.quantity,
        meta_data: l.meta,
      })),
      meta_data: [
        // Marca el pedido como creado desde Next: el mu-plugin lo usa para
        // devolver al usuario a Next y saltar la verificacion por email.
        { key: "_campus_headless", value: "yes" },
        { key: "_campus_tipo", value: d.kind },
        { key: "_campus_locale", value: d.locale },
        { key: "_campus_return_url", value: SITE_URL },
        ...d.meta,
      ],
    },
  });

  if (!order.payment_url) {
    throw new Error("WooCommerce no ha devuelto payment_url para el pedido " + order.id);
  }

  // autopay=1 -> el mu-plugin envia solo el formulario de order-pay con la
  // pasarela ya elegida, para que el usuario no vea una pantalla intermedia.
  const paymentUrl = new URL(order.payment_url);
  paymentUrl.searchParams.set("autopay", "1");
  paymentUrl.searchParams.set("lang", d.locale);

  return { orderId: order.id, orderKey: order.order_key, paymentUrl: paymentUrl.toString() };
}

/**
 * Lee un pedido comprobando su clave (order_key). Sin la clave correcta
 * devuelve null: nadie puede ver un pedido ajeno cambiando el id en la URL.
 */
export async function getOrder(id: number, key: string): Promise<OrderSummary | null> {
  if (!Number.isInteger(id) || id <= 0 || !key) return null;

  if (isMockMode()) {
    const o = mockStore.orders.get(id);
    return o && safeEqual(o.key, key) ? o : null;
  }

  try {
    const order = await wcFetch<WcOrder>(`/orders/${id}`, { revalidate: false });
    return safeEqual(order.order_key, key) ? mapWcOrder(order) : null;
  } catch {
    return null;
  }
}
