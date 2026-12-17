import type { RegistrationInput } from "@/lib/registration-schema";
import type { Tariff, TournamentPublic } from "@/lib/tournament";

/**
 * Reglas de negocio de la inscripcion de equipos. Funcion pura: la usa el
 * formulario para mostrar errores/resumen y el servidor para validar de nuevo.
 * Devuelve claves de error de messages/*.json (registration.*).
 */

export interface RegistrationSummary {
  tariff: Tariff;
  players: number;
  staff: number;
  teams: number;
  packs: [number, number, number];
  lines: { pack: 0 | 1 | 2; quantity: number; unit: number; total: number }[];
  total: number;
  errors: string[];
}

export function selectedWeeks(week: RegistrationInput["week"] | undefined): string[] {
  if (week === "ambas") return ["1", "2"];
  return week ? [week] : [];
}

/** Convenido solo si marca "Si" Y elige un club de la lista (no escrito a mano). */
export function resolveTariff(
  t: Pick<TournamentPublic, "clubs">,
  convenido: boolean | undefined,
  clubId: string | undefined,
): Tariff {
  return convenido && clubId && t.clubs.some((c) => c.id === clubId) ? "convenido" : "general";
}

type Draft = Partial<Pick<RegistrationInput, "week" | "convenido" | "clubId" | "teams" | "packs" | "province" | "arrival" | "crestUrl" | "crestLater">>;

export function summarize(t: TournamentPublic, d: Draft): RegistrationSummary {
  const tariff = resolveTariff(t, d.convenido, d.clubId);
  const teams = d.teams ?? [];
  const packs = (d.packs ?? [0, 0, 0]) as [number, number, number];
  const players = teams.reduce((s, x) => s + (x.players || 0), 0);
  const staff = teams.reduce((s, x) => s + (x.staff || 0), 0);
  const prices = t.prices[tariff];
  const lines = ([0, 1, 2] as const)
    .map((pack) => ({ pack, quantity: packs[pack] || 0, unit: prices[pack], total: (packs[pack] || 0) * prices[pack] }))
    .filter((l) => l.quantity > 0);
  const total = lines.reduce((s, l) => s + l.total, 0);

  const errors: string[] = [];
  const weeks = selectedWeeks(d.week);
  if (!weeks.length) errors.push("v_sem");
  if (d.convenido === undefined) errors.push("v_conv");
  if (!d.province) errors.push("v_prov");
  if (!d.crestUrl && !d.crestLater) errors.push("v_esc");

  const validCats = new Map<string, string>();
  for (const w of t.weeks.filter((w) => weeks.includes(w.id))) for (const c of w.categories) validCats.set(c.id, w.id);

  if (teams.some((x) => !validCats.has(x.categoryId))) errors.push("e_cat");
  for (const w of weeks) {
    if (!teams.some((x) => validCats.get(x.categoryId) === w)) {
      errors.push("e_cat_week");
      break;
    }
  }
  if (teams.some((x) => !x.players || x.players < 1 || x.players > 40)) errors.push("e_players_team");
  if (teams.some((x) => x.staff > 3)) errors.push("e_staff");
  if (teams.some((x) => !x.name?.trim())) errors.push("v_nombres");

  const byCat = new Map<string, Set<string>>();
  for (const x of teams) {
    const set = byCat.get(x.categoryId) ?? new Set();
    const key = (x.name ?? "").trim().toLowerCase();
    if (key && set.has(key)) {
      errors.push("v_distintos");
      break;
    }
    set.add(key);
    byCat.set(x.categoryId, set);
  }

  // Equipos de fuera de Bizkaia eligen dia de llegada en cada semana.
  if (d.province && d.province !== "Bizkaia") {
    for (const w of weeks) {
      const week = t.weeks.find((x) => x.id === w);
      const day = d.arrival?.[w];
      if (!day || !week?.arrivalDays.some((a) => a.id === day)) {
        errors.push("v_dia");
        break;
      }
    }
  }

  const packCount = packs[0] + packs[1] + packs[2];
  if (players === 0) errors.push("v_jug");
  if (packCount !== players) errors.push("e_packs_players");

  return { tariff, players, staff, teams: teams.length, packs, lines, total, errors: [...new Set(errors)] };
}
