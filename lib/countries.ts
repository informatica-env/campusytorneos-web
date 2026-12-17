/** Pais escrito a mano -> codigo ISO para WooCommerce (pasarelas lo necesitan). */
const MAP: Record<string, string> = {
  espana: "ES", spain: "ES", espainia: "ES", espagne: "ES",
  francia: "FR", france: "FR", frantzia: "FR",
  portugal: "PT", italia: "IT", italy: "IT", italie: "IT",
  alemania: "DE", germany: "DE", allemagne: "DE",
  "reino unido": "GB", "united kingdom": "GB", uk: "GB", "royaume-uni": "GB", inglaterra: "GB", england: "GB",
  irlanda: "IE", ireland: "IE", belgica: "BE", belgium: "BE", belgique: "BE",
  "paises bajos": "NL", holanda: "NL", netherlands: "NL", "pays-bas": "NL",
  suiza: "CH", switzerland: "CH", suisse: "CH", andorra: "AD", marruecos: "MA", morocco: "MA", maroc: "MA",
  mexico: "MX", "estados unidos": "US", "united states": "US", usa: "US", "etats-unis": "US",
  noruega: "NO", norway: "NO", suecia: "SE", sweden: "SE", dinamarca: "DK", denmark: "DK",
};

export function countryCode(name: string): string {
  const k = name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/^[a-z]{2}$/.test(k)) return k.toUpperCase();
  return MAP[k] ?? "";
}
