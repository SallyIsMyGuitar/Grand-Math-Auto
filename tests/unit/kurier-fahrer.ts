// Testfahrer der Kurierfahrten (TK-1): fährt mit echter Fahrphysik über das Straßennetz der Karte und hält an den Adressen.
// Kein Spielbestandteil; prüft Fahrbarkeit und liefert Richtzeiten für Fristen und Medaillen.
import { NO_INPUT, type GameCore, type InputFrame } from '../../src/game/core';
import { VEHICLE_PARAMS } from '../../src/entities/vehicle';
import { HALTETEMPO, type KurierLauf } from '../../src/belohnung/termstadt/kurier';
import { fahreAuf } from './belohnung-fahrer';

interface P { x: number; y: number }
interface Strasse { id: string; axis: 'h' | 'v'; at: number; from: number; to: number }

/** Mittellinien aller befahrbaren Straßen der Karte. */
export function strassenVon(core: GameCore): Strasse[] {
  return core.map.spec!.roads!.filter((r) => r.roadClass !== 'fussgaenger').map((r) => ({ id: r.id, axis: r.axis, at: r.at, from: r.from, to: r.to }));
}

/** Kürzester Weg über Kreuzungen der Mittellinien (Dijkstra). */
export function strassenweg(strassen: readonly Strasse[], von: P, nach: P): P[] {
  const punkte: P[] = [];
  const auf = strassen.map(() => [] as number[]);
  const punkt = (p: P, s: number[]): void => {
    let i = punkte.findIndex((q) => q.x === p.x && q.y === p.y);
    if (i < 0) i = punkte.push(p) - 1;
    for (const k of s) if (!auf[k]!.includes(i)) auf[k]!.push(i);
  };
  const naechste = (p: P): { p: P; k: number } => {
    let best = { p, k: -1, d: Infinity };
    strassen.forEach((s, k) => {
      const l = Math.max(s.from, Math.min(s.to, s.axis === 'h' ? p.x : p.y));
      const q = s.axis === 'h' ? { x: l, y: s.at } : { x: s.at, y: l };
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < best.d) best = { p: q, k, d };
    });
    return best;
  };
  strassen.forEach((a, i) => strassen.forEach((b, j) => {
    if (a.axis !== 'h' || b.axis !== 'v') return;
    if (b.at >= a.from - 48 && b.at <= a.to + 48 && a.at >= b.from - 48 && a.at <= b.to + 48) punkt({ x: b.at, y: a.at }, [i, j]);
  }));
  const s = naechste(von);
  const z = naechste(nach);
  punkt(s.p, [s.k]);
  punkt(z.p, [z.k]);
  const start = punkte.findIndex((q) => q.x === s.p.x && q.y === s.p.y);
  const ziel = punkte.findIndex((q) => q.x === z.p.x && q.y === z.p.y);
  const dist = punkte.map(() => Infinity);
  const vor = punkte.map(() => -1);
  const fertig = new Set<number>();
  dist[start] = 0;
  for (;;) {
    let u = -1;
    dist.forEach((d, i) => { if (!fertig.has(i) && d < Infinity && (u < 0 || d < dist[u]!)) u = i; });
    if (u < 0 || u === ziel) break;
    fertig.add(u);
    for (const k of auf) if (k.includes(u)) for (const w of k) {
      const d = dist[u]! + Math.hypot(punkte[u]!.x - punkte[w]!.x, punkte[u]!.y - punkte[w]!.y);
      if (d < dist[w]!) { dist[w] = d; vor[w] = u; }
    }
  }
  if (dist[ziel] === Infinity) throw new Error(`kein Weg nach ${nach.x}/${nach.y}`);
  const weg: P[] = [];
  for (let i = ziel; i >= 0; i = vor[i]!) weg.unshift(punkte[i]!);
  return weg;
}

/** Fährt die Adressen in `reihenfolge` (Index) an; −1 steht für einen Halt am Lager. */
export class KurierFahrer {
  private weg: P[] = [];
  private schritt = 0;
  private stand = '';
  private readonly strassen: Strasse[];
  constructor(core: GameCore, private readonly reihenfolge: readonly number[]) {
    this.strassen = strassenVon(core);
  }

  eingabe(core: GameCore, lauf: KurierLauf): InputFrame {
    const v = core.activeVehicle!;
    while (this.schritt < this.reihenfolge.length) {
      const i = this.reihenfolge[this.schritt]!;
      if (i >= 0 ? lauf.geliefert.has(i) : !lauf.kannLaden) this.schritt++;
      else break;
    }
    const i = this.reihenfolge[this.schritt];
    if (i === undefined) return NO_INPUT;
    const ziel = i < 0 ? lauf.spiel.lager : lauf.spiel.lieferungen[i]!;
    if (this.stand !== `${this.schritt}`) {
      this.stand = `${this.schritt}`;
      this.weg = strassenweg(this.strassen, v, ziel);
      this.weg.shift();
      if (this.weg.length === 0) this.weg = [{ x: ziel.x, y: ziel.y }];
    }
    const w = this.weg[0]!;
    const rest = Math.hypot(w.x - v.x, w.y - v.y);
    const letzter = this.weg.length === 1;
    const p = VEHICLE_PARAMS[v.kind];
    if (letzter && rest < 34) return { ...NO_INPUT, action1Held: v.speed > HALTETEMPO * 0.6 };
    if (!letzter && rest < 30) {
      this.weg.shift();
      return this.eingabe(core, lauf);
    }
    const zieltempo = letzter ? 0 : 95;
    const bremsweg = (v.speed * v.speed - zieltempo * zieltempo) / (2 * p.brakeDecel);
    const f = fahreAuf(core, w, 0.6);
    return v.speed > zieltempo && rest - 24 <= bremsweg * 1.25 ? { ...f, action1Held: true, action2Held: false } : f;
  }
}
