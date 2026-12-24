/**
 * WL – Bewegte Szenen Wurzelburgs. Reine Daten und Bewegungsformeln: Alles hängt nur von den Simulationsschritten ab
 * (kein Zufall), steht in Pausen still und hat keine Kollision; feste Sockel liefert die Karte (`maps/wurzelburg/belebung.ts`).
 */

/** Umlauf des Kettenkarussells (Schritte) mit Anfahren und Auslaufen. */
export const KETTEN_UMLAUF = 60 * 40;

/** Drehwinkel und Schwung (0 = Sitze hängen, 1 = volle Fahrt) des Kettenkarussells. */
export function kettenkarussell(steps: number): { winkel: number; schwung: number } {
  const t = (((steps % KETTEN_UMLAUF) + KETTEN_UMLAUF) % KETTEN_UMLAUF) / KETTEN_UMLAUF;
  // 10 % Halt, 20 % Anfahren, 50 % Fahrt, 20 % Auslaufen; die Winkelgeschwindigkeit ist das Trapez, der Winkel sein Integral.
  const [a, b, c] = [0.1, 0.3, 0.8];
  const schwung = t < a ? 0 : t < b ? (t - a) / (b - a) : t < c ? 1 : (1 - t) / (1 - c);
  const weg = t < a ? 0 : t < b ? (t - a) ** 2 / (2 * (b - a)) : t < c ? (b - a) / 2 + (t - b) : (b - a) / 2 + (c - b) + (1 - c) / 2 - (1 - t) ** 2 / (2 * (1 - c));
  // Ganze Zahl von Umdrehungen, damit der Umlauf ohne Sprung schließt.
  return { winkel: (weg / 0.7) * 2 * Math.PI * 7, schwung };
}

export const SCOOTER = 6;
/** Autoscooter i auf seiner Bahn (Mitte 0|0, Halbachsen a und b); alle fahren im selben Sinn und behalten Abstand. */
export function scooter(steps: number, i: number, a: number, b: number): { x: number; y: number; winkel: number } {
  const ort = (s: number): [number, number] => {
    const p = (s / (60 * 13)) * 2 * Math.PI + (i / SCOOTER) * 2 * Math.PI;
    const q = 0.8 + 0.2 * Math.sin(p * 3 + 1);
    return [Math.cos(p) * a * q, Math.sin(p) * b * q];
  };
  const [x, y] = ort(steps);
  const [x1, y1] = ort(steps + 4);
  return { x, y, winkel: Math.atan2(y1 - y, x1 - x) };
}

/** Schiffschaukel: Ausschlag (rad) mit auf- und abschwellender Weite. */
export const schiffsWinkel = (steps: number): number => Math.sin(steps / 48) * (0.32 + 0.3 * Math.sin(steps / 620));

/** Hau den Lukas: Höhe des Schlittens (0 unten, 1 Glocke); jeder dritte Schlag trifft. */
export function lukasHoehe(steps: number): { hoehe: number; treffer: boolean } {
  const T = 300;
  const n = Math.floor(steps / T);
  const max = [0.55, 0.8, 1][((n % 3) + 3) % 3]!;
  const t = (steps - n * T) / 90;
  const hoehe = t >= 2 ? 0 : max * (1 - (t - 1) ** 2);
  return { hoehe, treffer: max === 1 && t > 0.9 && t < 2.6 };
}

/** Pendelfahrt zwischen 0 und `weg` mit weichem Anfahren; `halt` = Anteil der Umlaufzeit, der an jedem Ende gewartet wird. */
export function pendel(steps: number, weg: number, dauer: number, halt: number): number {
  const p = (((steps % dauer) + dauer) % dauer) / dauer;
  const fahrt = 0.5 - halt;
  const f = p < fahrt ? p / fahrt : p < 0.5 ? 1 : p < 0.5 + fahrt ? 1 - (p - 0.5) / fahrt : 0;
  return weg * f * f * (3 - 2 * f);
}

/** Ausflugsdampfer: x-Lage zwischen Badesteg und Ostufer, wendet nur im Stand. */
export function dampferLage(steps: number): { x: number; nachOsten: boolean } {
  const dauer = 60 * 90;
  return { x: 4290 + pendel(steps, 1540, dauer, 0.06), nachOsten: ((steps % dauer) + dauer) % dauer < dauer * 0.47 };
}

/** Volleyball: Ball fliegt der Reihe nach von Person zu Person; `schlag` springt gerade ab. */
export function volleyball(steps: number, orte: readonly (readonly [number, number])[]): { x: number; y: number; hoehe: number; schlag: number; sprung: number } {
  const T = 78;
  const n = Math.floor(steps / T);
  const f = (steps - n * T) / T;
  const von = ((n % 4) + 4) % 4;
  const nach = (von + 1) % 4;
  const [[x0, y0], [x1, y1]] = [orte[von]!, orte[nach]!];
  return { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, hoehe: Math.sin(f * Math.PI) * 42, schlag: f < 0.25 ? von : nach, sprung: f < 0.25 ? 0.5 + f * 2 : f > 0.75 ? (f - 0.75) * 2 : 0 };
}

/** Tischtennis: `f` 0–1 über die Platte, `seite` −1–1, `hoehe` mit einem Aufsetzer je Schlag. */
export function pingpong(steps: number): { f: number; seite: number; hoehe: number } {
  const p = (((steps % 96) + 96) % 96) / 48;
  const f = p < 1 ? p : 2 - p;
  const q = p % 1;
  return { f, seite: Math.sin(steps / 70), hoehe: Math.abs(Math.cos(q * Math.PI * 1.4)) };
}

/** Huhn i: läuft auf einer ruhigen Bahn (−1 bis 1) und pickt zwischendurch. */
export function huhn(steps: number, i: number): { x: number; y: number; links: boolean; picken: number } {
  const w = steps / (520 + i * 40) + i * 1.9;
  const pick = Math.sin(steps / 9 + i * 2);
  return { x: Math.sin(w), y: Math.sin(w * 1.7 + i), links: Math.cos(w) < 0, picken: Math.sin(steps / 130 + i * 1.3) > 0.2 ? Math.max(0, pick) : 0 };
}
