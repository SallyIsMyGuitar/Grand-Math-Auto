// BS-2, Achsenburg: Ballonjagd zu Fuß auf dem Jahrmarkt. 60 Sekunden lang so viele entflogene Luftballons wie möglich fangen; für jeden
// gefangenen steigt sofort ein neuer auf. Goldene zählen dreifach, sind aber schnell und nach kurzer Zeit weg.
import { createRandom, type RandomSource } from '../../math/random';
import { stufe } from '../../ton/klaenge';
import { medailleFuer, zeitText, type EigeneMeldung, type EigenerLauf, type EigenesSpiel, type LaufSchritt, type Punkt } from '../spielart';

export const BALLON_DAUER = 60;
export const BALLON_ANZAHL = 7;
/** Fangabstand zwischen Spielfigur und Schnurende (px). */
export const FANG_RADIUS = 22;
export const GOLD_PUNKTE = 3;
/** Ein goldener Ballon erscheint alle … Sekunden und bleibt … Sekunden. */
export const GOLD_ABSTAND = 11;
export const GOLD_DAUER = 9;
const TEMPO = [12, 26] as const;
const GOLD_TEMPO = 45;

/** Freie Flächen, über denen die Ballons treiben (ohne Buden und Fahrgeschäfte). */
export const FLUGFELDER = [
  { x: 1120, y: 1980, w: 640, h: 50 },
  { x: 1150, y: 2130, w: 140, h: 390 },
  { x: 1545, y: 2145, w: 205, h: 95 },
  { x: 1545, y: 2442, w: 255, h: 80 },
  { x: 1200, y: 2592, w: 600, h: 46 },
] as const;

export interface Ballon extends Punkt {
  readonly nr: number;
  readonly gold: boolean;
  /** Farbnummer der gewöhnlichen Ballons. */
  readonly farbe: number;
  /** Restzeit in Sekunden (nur goldene, sonst Infinity). */
  readonly rest: number;
}
interface Flug {
  nr: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  feld: number;
  gold: boolean;
  farbe: number;
  rest: number;
}

/** Kurz sichtbarer Fang (Konfetti und Punktzahl). */
export interface Fang extends Punkt {
  readonly punkte: number;
  /** Alter in Sekunden. */
  alter: number;
}
export const FANG_DAUER = 0.8;
/** Höchstens so viele Sekunden zwischen zwei Fängen einer Serie (nur Tonhöhe). */
const SERIE_S = 3;

export class BallonLauf implements EigenerLauf {
  zeit = 0;
  punkte = 0;
  private flug: Flug[] = [];
  private readonly rand: RandomSource;
  private naechsteNr = 0;
  private serie = 0;
  private letzterFang = -Infinity;
  private goldUhr = GOLD_ABSTAND / 2;
  readonly faenge: Fang[] = [];

  constructor(seed: string, private readonly medaillen: readonly [number, number, number]) {
    this.rand = createRandom(`ballonjagd-${seed}`);
    for (let i = 0; i < BALLON_ANZAHL; i++) this.neuerBallon(false, i % FLUGFELDER.length);
  }

  get ballons(): readonly Ballon[] {
    return this.flug;
  }

  get ziele(): readonly Punkt[] {
    // Grob gerastert: Die Marken der Minimap müssen dem Treiben nicht bildgenau folgen.
    return this.flug.map((b) => ({ x: Math.round(b.x / 16) * 16, y: Math.round(b.y / 16) * 16 }));
  }

  get anzeige(): string {
    return `${this.punkte} ${this.punkte === 1 ? 'Punkt' : 'Punkte'} · noch ${zeitText(Math.max(0, BALLON_DAUER - this.zeit))}`;
  }

  schritt({ dt, x, y }: LaufSchritt): EigeneMeldung[] {
    const out: EigeneMeldung[] = [];
    const vorher = this.zeit;
    this.zeit += dt;
    for (const f of this.faenge) f.alter += dt;
    while (this.faenge[0] && this.faenge[0].alter >= FANG_DAUER) this.faenge.shift();
    for (const b of this.flug) this.treiben(b, dt);
    this.flug = this.flug.filter((b) => b.rest > 0);

    for (const b of this.flug.filter((q) => Math.hypot(q.x - x, q.y - y) <= FANG_RADIUS)) {
      const punkte = b.gold ? GOLD_PUNKTE : 1;
      this.punkte += punkte;
      this.faenge.push({ x: b.x, y: b.y, punkte, alter: 0 });
      this.flug.splice(this.flug.indexOf(b), 1);
      // Schnell nacheinander Gefangenes klingt immer höher.
      this.serie = this.zeit - this.letzterFang < SERIE_S ? this.serie + 1 : 0;
      this.letzterFang = this.zeit;
      out.push({ art: 'zwischen', klang: 'ballon', tempo: stufe(this.serie), ...(b.gold ? { text: 'Goldener Ballon!', zusatz: `+${GOLD_PUNKTE} Punkte` } : {}) });
      // Der Nachfolger steigt woanders auf, damit Stehenbleiben nichts bringt.
      if (!b.gold) this.neuerBallon(false, (b.feld + this.rand.int(1, FLUGFELDER.length - 1)) % FLUGFELDER.length);
    }
    this.goldUhr -= dt;
    if (this.goldUhr <= 0) {
      this.goldUhr += GOLD_ABSTAND;
      this.neuerBallon(true, this.rand.int(0, FLUGFELDER.length - 1));
    }
    const rest = Math.ceil(BALLON_DAUER - this.zeit);
    if (rest > 0 && rest <= 10 && rest < Math.ceil(BALLON_DAUER - vorher)) out.push({ art: 'zwischen', klang: 'zeitKnapp', ...(rest === 10 ? { text: 'Noch 10 Sekunden!' } : {}) });
    if (this.zeit >= BALLON_DAUER) {
      const [g, s, b] = this.medaillen;
      out.push({ art: 'ende', ergebnis: `Zeit um! ${this.punkte} ${this.punkte === 1 ? 'Punkt' : 'Punkte'}`, medaille: medailleFuer([-g, -s, -b], -this.punkte), wert: this.punkte });
    }
    return out;
  }

  private neuerBallon(gold: boolean, feld: number): void {
    const f = FLUGFELDER[feld]!;
    const tempo = gold ? GOLD_TEMPO : this.rand.int(TEMPO[0], TEMPO[1]);
    const winkel = (this.rand.int(0, 359) * Math.PI) / 180;
    this.flug.push({
      nr: this.naechsteNr++, feld, gold, farbe: this.rand.int(0, 3), rest: gold ? GOLD_DAUER : Infinity,
      x: this.rand.int(f.x, f.x + f.w), y: this.rand.int(f.y, f.y + f.h), vx: Math.cos(winkel) * tempo, vy: Math.sin(winkel) * tempo,
    });
  }

  private treiben(b: Flug, dt: number): void {
    const f = FLUGFELDER[b.feld]!;
    b.rest -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < f.x || b.x > f.x + f.w) {
      b.vx = -b.vx;
      b.x = Math.min(f.x + f.w, Math.max(f.x, b.x));
    }
    if (b.y < f.y || b.y > f.y + f.h) {
      b.vy = -b.vy;
      b.y = Math.min(f.y + f.h, Math.max(f.y, b.y));
    }
  }
}

/** Mindestpunkte für Gold, Silber, Bronze (Richtwert: Testfahrer, docs/spiel/BELOHNUNGSSPIELE.md 8). */
export const BALLON_MEDAILLEN = [22, 16, 9] as const;
let versuch = 0;

export const BALLONJAGD: EigenesSpiel = {
  art: 'eigen',
  id: 'achsenburg-ballonjagd',
  fahrzeug: null,
  postenName: 'Ballonverkauf',
  ort: 'Jahrmarkt, westlich des Karussells',
  posten: { x: 1262, y: 2150 },
  start: { x: 1230, y: 2190, heading: Math.PI / 2 },
  einleitung: 'Oh nein, der Wind hat mir alle Luftballons losgerissen! Fang in einer Minute so viele, wie du kannst. Die goldenen sind besonders flink.',
  startText: 'Lauf zu den Ballons, um sie zu fangen. Goldene zählen dreifach.',
  regeln: [
    `${BALLON_DAUER} Sekunden Zeit, jeder Ballon 1 Punkt, goldene ${GOLD_PUNKTE} Punkte`,
    `Gold ab ${BALLON_MEDAILLEN[0]} Punkten, Silber ab ${BALLON_MEDAILLEN[1]}, Bronze ab ${BALLON_MEDAILLEN[2]}`,
  ],
  bestwert: { besser: 'gross', text: (w) => `${w} ${w === 1 ? 'Punkt' : 'Punkte'}` },
  neuerLauf: () => new BallonLauf(String(versuch++), BALLON_MEDAILLEN),
};
