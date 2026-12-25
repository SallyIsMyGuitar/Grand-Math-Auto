// BS-2, Achsenburg: Hütchenkurs mit dem Quad am Baggersee. Slalom über den Kiesstrand, über den Damm um den Baum auf der Insel und
// durch das Kieswerk zurück. Jedes Tor besteht aus zwei Hütchen; jedes berührte Hütchen kostet Strafsekunden.
import { VEHICLE_PARAMS, type VehicleState } from '../../entities/vehicle';
import { stufe } from '../../ton/klaenge';
import { medailleFuer, zeitText, type EigeneMeldung, type EigenerLauf, type EigenesSpiel, type LaufSchritt, type Punkt } from '../spielart';

export const STRAFE_S = 2;
export const HUETCHEN_R = 5;

export interface Tor extends Punkt {
  /** Durchfahrtsrichtung in Radiant. */
  readonly heading: number;
  /** Abstand der beiden Hütchen (px). */
  readonly breite: number;
}
const N = -Math.PI / 2;
const S = Math.PI / 2;
const W = Math.PI;
const tor = (x: number, y: number, heading: number, breite = 54): Tor => ({ x, y, heading, breite });

export const TORE: readonly Tor[] = [
  tor(1848, 4600, N), tor(1898, 4515, N), tor(1848, 4430, N), tor(1898, 4345, N), tor(1840, 4260, N - 0.6),
  tor(1690, 4192, W, 50), tor(1540, 4192, W, 50),
  tor(1312, 4196, S, 56), tor(1440, 4192, 0, 50), tor(1610, 4192, 0, 50),
  tor(1832, 4110, N, 50), tor(1810, 4010, N, 60), tor(1940, 3960, 0, 50),
  tor(2026, 4070, S, 50), tor(1965, 4310, S + 0.4), tor(1930, 4460, S, 60),
];

/** Je Tor zwei Hütchen: Nummer 2·i links, 2·i + 1 rechts der Fahrtrichtung. */
export const HUETCHEN: readonly Punkt[] = TORE.flatMap((t) => [-1, 1].map((s) => ({
  x: t.x - Math.sin(t.heading) * s * (t.breite / 2),
  y: t.y + Math.cos(t.heading) * s * (t.breite / 2),
})));

/** Berührt das Fahrzeug (Rechteck) das Hütchen? */
function beruehrt(v: VehicleState, h: Punkt): boolean {
  const p = VEHICLE_PARAMS[v.kind];
  const dx = h.x - v.x;
  const dy = h.y - v.y;
  const laengs = Math.abs(dx * Math.cos(v.heading) + dy * Math.sin(v.heading));
  const quer = Math.abs(-dx * Math.sin(v.heading) + dy * Math.cos(v.heading));
  return Math.hypot(Math.max(0, laengs - p.length / 2), Math.max(0, quer - p.width / 2)) < HUETCHEN_R;
}

export class HuetchenLauf implements EigenerLauf {
  /** Fahrzeit ohne Strafen. */
  fahrzeit = 0;
  gestartet = false;
  naechstes = 0;
  readonly umgefallen = new Set<number>();
  private vorher: Punkt | null = null;

  constructor(private readonly zeiten: readonly [number, number, number]) {}

  /** Gewertete Zeit einschließlich Strafsekunden. */
  get zeit(): number {
    return this.fahrzeit + this.umgefallen.size * STRAFE_S;
  }

  get ziele(): readonly Punkt[] {
    const t = TORE[this.naechstes];
    return t ? [{ x: t.x, y: t.y }] : [];
  }

  get anzeige(): string {
    if (!this.gestartet) return 'Fahr los, dann läuft die Zeit.';
    const strafe = this.umgefallen.size > 0 ? ` (+${this.umgefallen.size * STRAFE_S} s)` : '';
    return `Tor ${Math.min(this.naechstes + 1, TORE.length)} von ${TORE.length} · ${zeitText(this.zeit)}${strafe}`;
  }

  schritt({ dt, fahrzeug: v, x, y }: LaufSchritt): EigeneMeldung[] {
    const out: EigeneMeldung[] = [];
    if (!v) return out;
    if (!this.gestartet) {
      if (v.speed === 0) return out;
      this.gestartet = true;
      out.push({ art: 'zwischen', klang: 'startschuss' });
    }
    this.fahrzeit += dt;
    HUETCHEN.forEach((h, i) => {
      if (this.umgefallen.has(i) || !beruehrt(v, h)) return;
      const erstes = this.umgefallen.size === 0;
      this.umgefallen.add(i);
      out.push({ art: 'zwischen', klang: 'huetchen', ...(erstes ? { text: `Hütchen berührt: +${STRAFE_S} Sekunden` } : {}) });
    });
    const alt = this.vorher ?? { x, y };
    this.vorher = { x, y };
    const t = TORE[this.naechstes];
    if (t && durchfahren(t, alt, { x, y })) {
      this.naechstes++;
      if (this.naechstes < TORE.length) out.push({ art: 'zwischen', klang: 'punkt', tempo: stufe(this.naechstes - 1) });
      else {
        const n = this.umgefallen.size;
        const zusatz = n === 0 ? 'ohne Fehler' : `mit ${n * STRAFE_S} Strafsekunden`;
        out.push({ art: 'ende', ergebnis: `Ziel! ${zeitText(this.zeit)} ${zusatz}`, medaille: medailleFuer(this.zeiten, this.zeit), wert: this.zeit });
      }
    }
    return out;
  }
}

/** Kreuzt die Fahrzeugmitte zwischen zwei Schritten die Torlinie zwischen den Hütchen in Durchfahrtsrichtung? */
export function durchfahren(t: Tor, von: Punkt, nach: Punkt): boolean {
  const c = Math.cos(t.heading);
  const s = Math.sin(t.heading);
  const a = (von.x - t.x) * c + (von.y - t.y) * s;
  const b = (nach.x - t.x) * c + (nach.y - t.y) * s;
  if (a >= 0 || b < 0) return false;
  return Math.abs(-(nach.x - t.x) * s + (nach.y - t.y) * c) <= t.breite / 2;
}

/** Höchstens so viele Sekunden (mit Strafen) für Gold, Silber, Bronze (Richtwert: Testfahrer, docs/spiel/BELOHNUNGSSPIELE.md 8). */
export const HUETCHEN_ZEITEN = [26, 33, 46] as const;

export const HUETCHENKURS: EigenesSpiel = {
  art: 'eigen',
  id: 'achsenburg-huetchenkurs',
  fahrzeug: 'quad',
  postenName: 'Kursleitung',
  ort: 'Kiesstrand am Baggersee, bei der Gärtnerei',
  posten: { x: 1800, y: 4700 },
  start: { x: 1870, y: 4690, heading: N },
  einleitung: 'Mein Hütchenkurs hat es in sich: Slalom am Strand, über den Damm um den Baum auf der Insel und durch das Kieswerk zurück. Schnell ist gut, sauber ist besser!',
  startText: 'Fahr der Reihe nach durch die Tore. Jedes berührte Hütchen kostet 2 Sekunden.',
  regeln: [
    `${TORE.length} Tore der Reihe nach, je berührtes Hütchen ${STRAFE_S} Strafsekunden`,
    `Gold bis ${zeitText(HUETCHEN_ZEITEN[0])}, Silber bis ${zeitText(HUETCHEN_ZEITEN[1])}, Bronze bis ${zeitText(HUETCHEN_ZEITEN[2])}`,
  ],
  bestwert: { besser: 'klein', text: zeitText },
  neuerLauf: () => new HuetchenLauf(HUETCHEN_ZEITEN),
};
