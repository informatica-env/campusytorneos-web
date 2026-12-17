import { readWpJson } from "@/lib/wp-json";

/**
 * fetch con timeout + reintento para lecturas de WordPress.
 * Copiado de villarrealcf-web (lib/upstream-fetch.ts), sin la "puerta" de
 * Varnish, que es especifica de aquel servidor.
 */

type UpstreamFetchOptions = {
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
  headers?: Record<string, string>;
  next?: { revalidate?: number | false; tags?: string[] };
  cache?: RequestCache;
};

export class UpstreamHttpError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "UpstreamHttpError";
    this.status = status;
    this.body = body;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

function isRetryableError(error: unknown): boolean {
  if (isAbortError(error)) return false;
  if (error instanceof UpstreamHttpError) return error.status >= 500;
  return error instanceof TypeError;
}

export async function fetchUpstreamJson<T>(url: string, options: UpstreamFetchOptions = {}): Promise<T> {
  const {
    timeoutMs = 8000,
    retries = 1,
    retryDelayMs = 250,
    headers = { Accept: "application/json" },
    next,
    cache,
  } = options;

  let attempt = 0;
  while (attempt <= retries) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { headers, next, cache, signal: controller.signal }).finally(() =>
        clearTimeout(timeout),
      );
      if (!response.ok) {
        const body = await readWpJson(response).catch(() => null);
        throw new UpstreamHttpError(response.status, `WordPress API error: ${response.status}`, body);
      }
      return (await readWpJson(response)) as T;
    } catch (error) {
      clearTimeout(timeout);
      if (!isRetryableError(error) || attempt >= retries) throw error;
      await sleep(retryDelayMs * (attempt + 1));
      attempt += 1;
    }
  }
  throw new Error("Unreachable fetch state");
}
