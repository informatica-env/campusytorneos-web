import "server-only";
import type { Product, Quote, QuoteLine } from "@/types/commerce";
import { getProductForCheckout } from "./catalog";

type LineRef = { key: string; productId: number; variationId?: number };

/**
 * Comprueba cada linea contra el catalogo actual (sin cache): que exista, que
 * la variacion pertenezca al producto y que haya stock. Devuelve el precio
 * vigente. Lo usan el carrito (/api/cart/quote) y el checkout.
 *
 * Nota de stock: varias lineas pueden apuntar a la misma variacion (un
 * hermano y una hermana en el mismo turno); se descuentan entre si.
 */
export async function quoteLines(items: LineRef[]): Promise<Quote> {
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = new Map<number, Product | null>();
  await Promise.all(ids.map(async (id) => products.set(id, await getProductForCheckout(id))));

  const used = new Map<string, number>();
  const lines: QuoteLine[] = items.map((item) => {
    const p = products.get(item.productId);
    const base = { key: item.key, productId: item.productId, variationId: item.variationId };
    if (!p) return { ...base, name: "", price: 0, available: false, issue: "not_found" };

    let price = p.price;
    let stock: number | null = p.stockQuantity;
    let status = p.stockStatus;
    let name = p.name;

    if (p.type === "variable") {
      const v = p.variations.find((x) => x.id === item.variationId);
      if (!v) return { ...base, name, price: 0, available: false, issue: "variation" };
      price = v.price;
      stock = v.stockQuantity;
      status = v.stockStatus;
      name = `${p.name} – ${Object.values(v.attributes).join(" · ")}`;
    } else if (item.variationId) {
      return { ...base, name, price: 0, available: false, issue: "variation" };
    }

    if (status === "outofstock") return { ...base, name, price, available: false, issue: "out_of_stock" };

    const stockKey = `${item.productId}:${item.variationId ?? 0}`;
    const count = (used.get(stockKey) ?? 0) + 1;
    used.set(stockKey, count);
    if (stock !== null && status !== "onbackorder" && count > stock) {
      return { ...base, name, price, available: false, issue: "out_of_stock" };
    }

    return { ...base, name, price, available: true };
  });

  const subtotal = lines.filter((l) => l.available).reduce((s, l) => s + l.price, 0);
  return {
    lines,
    subtotal,
    total: subtotal,
    valid: lines.length > 0 && lines.every((l) => l.available),
  };
}
