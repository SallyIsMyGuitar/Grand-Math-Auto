// Zehn feste Ränge (GDD 8.2, N-RANG) mit den Ranggrenzen nach S-E1 (16.12.2026, docs/spiel/SPIELSYSTEM.md 3.2).

export interface Rank {
  /** 1 bis 10. */
  readonly nummer: number;
  readonly titel: string;
  /** Mindest-XP für diesen Rang. */
  readonly abXp: number;
}

export const RANKS: readonly Rank[] = [
  { nummer: 1, titel: 'Neuling', abXp: 0 },
  { nummer: 2, titel: 'Spurensucher', abXp: 100 },
  { nummer: 3, titel: 'Entdecker', abXp: 400 },
  { nummer: 4, titel: 'Abenteurer', abXp: 1000 },
  { nummer: 5, titel: 'Tüftler', abXp: 2200 },
  { nummer: 6, titel: 'Knobler', abXp: 4000 },
  { nummer: 7, titel: 'Könner', abXp: 7000 },
  { nummer: 8, titel: 'Experte', abXp: 12000 },
  { nummer: 9, titel: 'Meister', abXp: 20000 },
  { nummer: 10, titel: 'Legende', abXp: 32000 },
];

/** Rang zu einem XP-Stand (höchster Rang, dessen Grenze erreicht ist). */
export function rankFor(xp: number): Rank {
  let r = RANKS[0]!;
  for (const rank of RANKS) if (xp >= rank.abXp) r = rank;
  return r;
}

/** Nächster Rang oder null beim höchsten Rang. */
export function nextRank(xp: number): Rank | null {
  return RANKS.find((r) => r.abXp > xp) ?? null;
}
