import "server-only";
import { WORDPRESS_URL, REVALIDATE_SECONDS } from "@/lib/config";
import { wpUrl } from "@/lib/wp-api";
import { readWpJson } from "@/lib/wp-json";
import { UpstreamHttpError } from "@/lib/upstream-fetch";

/**
 * Cliente del API REST de WooCommerce (wc/v3), SOLO SERVIDOR.
 *
 * Las claves (WC_CONSUMER_KEY / WC_CONSUMER_SECRET) dan permiso de escritura
 * sobre pedidos: nunca deben llegar al navegador. Por eso este modulo importa
 * "server-only" y las variables NO llevan el prefijo NEXT_PUBLIC_.
 *
 * Autenticacion: Basic Auth sobre HTTPS. Algunos hostings (Apache + CGI)
 * eliminan la cabecera Authorization; en ese caso poner WC_AUTH_QUERY=1 para
 * mandar las claves como parametros de consulta.
 */

type WcRequest = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  params?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  /** segundos de cache (solo GET). false = sin cache */
  revalidate?: number | false;
  tags?: string[];
  timeoutMs?: number;
};

function credentials() {
  const key = process.env.WC_CONSUMER_KEY;
  const secret = process.env.WC_CONSUMER_SECRET;
  if (!WORDPRESS_URL || !key || !secret) {
    throw new Error(
      "WooCommerce no configurado: faltan WORDPRESS_URL, WC_CONSUMER_KEY o WC_CONSUMER_SECRET",
    );
  }
  return { key, secret };
}

export async function wcFetch<T>(route: string, req: WcRequest = {}): Promise<T> {
  const { key, secret } = credentials();
  const method = req.method ?? "GET";
  const useQueryAuth = process.env.WC_AUTH_QUERY === "1";

  const url = wpUrl(`/wc/v3${route.startsWith("/") ? route : "/" + route}`, {
    ...req.params,
    ...(useQueryAuth ? { consumer_key: key, consumer_secret: secret } : {}),
  });

  const headers: Record<string, string> = { Accept: "application/json" };
  if (!useQueryAuth) {
    headers.Authorization = "Basic " + Buffer.from(`${key}:${secret}`).toString("base64");
  }
  if (req.body !== undefined) headers["Content-Type"] = "application/json";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), req.timeoutMs ?? 15000);

  const isRead = method === "GET";
  const revalidate = req.revalidate ?? REVALIDATE_SECONDS;

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: req.body !== undefined ? JSON.stringify(req.body) : undefined,
      signal: controller.signal,
      ...(isRead && revalidate !== false
        ? { next: { revalidate, tags: req.tags } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) {
      const body = await readWpJson(res).catch(() => null);
      const message =
        (body && typeof body === "object" && "message" in body && String(body.message)) ||
        `WooCommerce API error ${res.status}`;
      throw new UpstreamHttpError(res.status, message, body);
    }
    return (await readWpJson(res)) as T;
  } finally {
    clearTimeout(timeout);
  }
}
