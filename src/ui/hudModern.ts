// HUD-1 bis HUD-5 (HUD modernisieren, 20.12.2026): Statusblock mit Rang und XP, Ortsteilanzeige, Tacho, Entfernungsangabe
// und Symbole der Bedientasten. Reine Darstellung: Spielregeln, Tastenbelegung und testids der bisherigen Elemente bleiben.
import type { AreaSpec } from '../world/spec/types';
import { nextRank, rankFor } from '../progress';

/** HUD-1: Anzeigenamen der Ortsteile (AreaKind der Weltbeschreibung). */
export const ORTSTEIL_NAMEN: Readonly<Record<AreaSpec['kind'], string>> = {
  altstadt: 'Altstadt',
  schul_wohnviertel: 'Schulviertel',
  gewerbegebiet: 'Gewerbegebiet',
  freizeit_sport: 'Sport und Freizeit',
  gruener_ortsrand: 'Grüner Ortsrand',
};

/** HUD-1: Ortsteil an einer Weltposition (erstes Gebiet, dessen Rechtecke den Punkt enthalten), sonst null. */
export function ortsteilAn(areas: readonly AreaSpec[] | undefined, x: number, y: number): string | null {
  for (const a of areas ?? []) {
    if (a.rects.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)) return a.name ?? ORTSTEIL_NAMEN[a.kind];
  }
  return null;
}

/**
 * Spielinterner Maßstab für Tacho und Entfernung (HUD-4/HUD-5): 20 Weltpixel entsprechen 1 m. Damit fährt das Auto höchstens
 * knapp 50 km/h (innerorts), der Traktor etwa 20 km/h und das Fahrrad gut 30 km/h.
 */
export const PX_PRO_METER = 20;

/** Geschwindigkeit in Weltpixeln je Sekunde → ganze km/h (Betrag; rückwärts ebenfalls positiv). */
export function kmh(pxProSekunde: number): number {
  return Math.round((Math.abs(pxProSekunde) / PX_PRO_METER) * 3.6);
}

/** HUD-5: Weglänge in Weltpixeln → kurze Entfernungsangabe („noch 140 m“), auf 10 m gerundet, unter 10 m „gleich da“. */
export function entfernungText(weglaenge: number | null): string {
  if (weglaenge === null) return '';
  const m = weglaenge / PX_PRO_METER;
  if (m < 10) return 'gleich da';
  return `noch ${Math.round(m / 10) * 10} m`;
}

/** HUD-1: Rangdaten für den Statusblock. */
export interface RangStand {
  readonly nummer: number;
  readonly titel: string;
  /** 0 bis 1: Fortschritt bis zum nächsten Rang (1 beim höchsten Rang). */
  readonly anteil: number;
  readonly text: string;
}

export function rangStand(xp: number): RangStand {
  const r = rankFor(xp);
  const n = nextRank(xp);
  const anteil = n ? (xp - r.abXp) / (n.abXp - r.abXp) : 1;
  return { nummer: r.nummer, titel: r.titel, anteil: Math.max(0, Math.min(1, anteil)), text: n ? `${xp} / ${n.abXp} XP` : `${xp} XP` };
}

// Symbole im Stil der Pixel-UI: 16 × 16-Raster, harte Kanten (shape-rendering crispEdges), Farbe über currentColor.
const svg = (inhalt: string): string =>
  `<svg class="hud-symbol" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges" fill="currentColor">${inhalt}</svg>`;

export const SYMBOLE = {
  menue: svg('<rect x="2" y="3" width="12" height="2"/><rect x="2" y="7" width="12" height="2"/><rect x="2" y="11" width="12" height="2"/>'),
  buch: svg('<rect x="1" y="3" width="6" height="10"/><rect x="9" y="3" width="6" height="10"/><rect x="7" y="4" width="2" height="10"/><rect x="2" y="2" width="4" height="1"/><rect x="10" y="2" width="4" height="1"/><rect x="2" y="5" width="4" height="1" fill="#6b7178"/><rect x="2" y="7" width="4" height="1" fill="#6b7178"/><rect x="2" y="9" width="3" height="1" fill="#6b7178"/><rect x="10" y="5" width="4" height="1" fill="#6b7178"/><rect x="10" y="7" width="4" height="1" fill="#6b7178"/><rect x="10" y="9" width="3" height="1" fill="#6b7178"/><rect x="11" y="3" width="2" height="5" fill="#f5b731"/>'),
  sprechen: svg('<rect x="2" y="2" width="12" height="8"/><rect x="1" y="3" width="1" height="6"/><rect x="14" y="3" width="1" height="6"/><rect x="4" y="10" width="3" height="2"/><rect x="4" y="12" width="1" height="2"/><rect x="4" y="5" width="2" height="2" fill="#f5b731"/><rect x="7" y="5" width="2" height="2" fill="#f5b731"/><rect x="10" y="5" width="2" height="2" fill="#f5b731"/>'),
  einsteigen: svg('<rect x="3" y="4" width="10" height="3"/><rect x="2" y="7" width="12" height="4"/><rect x="5" y="5" width="6" height="2" fill="#f5b731"/><rect x="3" y="11" width="3" height="2"/><rect x="10" y="11" width="3" height="2"/>'),
  aussteigen: svg('<rect x="2" y="2" width="7" height="12"/><rect x="3" y="3" width="5" height="10" fill="#f5b731"/><rect x="9" y="7" width="5" height="2"/><rect x="12" y="5" width="1" height="6"/><rect x="11" y="6" width="1" height="4"/>'),
  gas: svg('<rect x="4" y="1" width="8" height="12"/><rect x="5" y="3" width="6" height="1" fill="#f5b731"/><rect x="5" y="6" width="6" height="1" fill="#f5b731"/><rect x="5" y="9" width="6" height="1" fill="#f5b731"/><rect x="7" y="13" width="2" height="2"/>'),
  bremse: svg('<rect x="2" y="4" width="12" height="7"/><rect x="3" y="6" width="10" height="1" fill="#f5b731"/><rect x="3" y="8" width="10" height="1" fill="#f5b731"/><rect x="7" y="11" width="2" height="3"/>'),
  rueckwaerts: svg('<rect x="6" y="3" width="2" height="10"/><rect x="4" y="5" width="2" height="2"/><rect x="2" y="7" width="2" height="2"/><rect x="4" y="9" width="2" height="2"/><rect x="8" y="7" width="6" height="2"/>'),
  untersuchen: svg('<rect x="3" y="2" width="6" height="2"/><rect x="2" y="4" width="2" height="5"/><rect x="8" y="4" width="2" height="5"/><rect x="3" y="9" width="6" height="2"/><rect x="9" y="10" width="2" height="2"/><rect x="11" y="12" width="3" height="2"/>'),
} as const;

/** Symbol einer Kontextaktion nach ihrer Beschriftung (unbekannte Beschriftung: kein Symbol). */
export function aktionsSymbol(label: string): string {
  switch (label) {
    case 'Sprechen':
      return SYMBOLE.sprechen;
    case 'Einsteigen':
      return SYMBOLE.einsteigen;
    case 'Aussteigen':
      return SYMBOLE.aussteigen;
    case 'Beschleunigen':
      return SYMBOLE.gas;
    case 'Bremsen':
      return SYMBOLE.bremse;
    case 'Rückwärts':
      return SYMBOLE.rueckwaerts;
    case 'Öffnen':
    case 'Untersuchen':
      return SYMBOLE.untersuchen;
    default:
      return '';
  }
}
