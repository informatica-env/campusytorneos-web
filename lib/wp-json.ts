/**
 * Lectura del JSON que devuelve la API REST de WordPress.
 *
 * Elementor imprime su CSS inline (<style id="elementor-post-…">) ANTES del
 * JSON en las respuestas que renderizan contenido de Elementor, asi que
 * res.json() falla y la pagina acaba en "No se pudo cargar el contenido".
 * Aqui se quitan esos <style> iniciales (y cualquier otro ruido previo) antes
 * de parsear.
 */

/** Igual que JSON.parse, pero tolera el <style> de Elementor delante. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseWpJson(raw: string): any {
  let body = raw.replace(/^(\s*<style\b[^>]*>[\s\S]*?<\/style>)+/i, "").trim();
  if (body && body[0] !== "[" && body[0] !== "{") {
    const start = body.search(/[[{]/);
    if (start > 0) body = body.slice(start);
  }
  return JSON.parse(body);
}

/** Sustituto de res.json() para respuestas de WordPress. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function readWpJson(res: Response): Promise<any> {
  return parseWpJson(await res.text());
}
