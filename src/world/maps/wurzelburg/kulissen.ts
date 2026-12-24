import { BEGEBENHEITEN_WURZELBURG } from '../../../leben/begebenheitenWelten';
import type { RectSpec } from '../../spec/types';
import type { Ausstatter } from '../stadtbau';

/** Maße der Motive (px). `fest`: ganze Fläche oder Teil davon mit Kollision; `false` = begehbar. */
interface Mass {
  readonly w: number;
  readonly h: number;
  readonly fest: boolean | RectSpec;
  /** Darf auf festen Flächen liegen (Fels, Wasser). */
  readonly aufFels?: true;
}

const KIRMES = {
  kettenkarussell: { w: 208, h: 208, fest: true },
  autoscooter: { w: 270, h: 180, fest: true },
  schiffschaukel: { w: 184, h: 132, fest: true },
  festzelt: { w: 330, h: 152, fest: true },
  biertisch: { w: 64, h: 40, fest: true },
  bude: { w: 74, h: 66, fest: true },
  entenangeln: { w: 96, h: 96, fest: true },
  lukas: { w: 44, h: 104, fest: true },
  torpfosten: { w: 20, h: 38, fest: true },
  konfetti: { w: 60, h: 44, fest: false },
} as const satisfies Record<string, Mass>;

const ALTSTADT = {
  warenstand: { w: 72, h: 60, fest: true },
  schirmtisch: { w: 48, h: 48, fest: true },
  fass: { w: 22, h: 26, fest: true },
  blumenbeet: { w: 64, h: 20, fest: false },
  pilze: { w: 34, h: 28, fest: false },
  gitarrenkoffer: { w: 46, h: 20, fest: false },
} as const satisfies Record<string, Mass>;

const WALD = {
  ritterzelt: { w: 66, h: 78, fest: true },
  schmiede: { w: 92, h: 64, fest: true },
  zielscheibe: { w: 30, h: 34, fest: true },
  schilde: { w: 58, h: 34, fest: true },
  ritterbude: { w: 70, h: 58, fest: true },
  fackel: { w: 14, h: 28, fest: true },
  heuballen: { w: 38, h: 28, fest: true },
  felsblock: { w: 44, h: 34, fest: true },
  fels: { w: 62, h: 46, fest: false, aufFels: true },
  stamm: { w: 56, h: 20, fest: true },
  stumpf: { w: 28, h: 26, fest: true },
  farn: { w: 28, h: 24, fest: false },
  wurzelarm: { w: 92, h: 72, fest: false },
  iglu: { w: 62, h: 48, fest: true },
  feuerstelle: { w: 42, h: 36, fest: true },
  bienenstock: { w: 28, h: 36, fest: true },
  hochsitz: { w: 54, h: 72, fest: true },
  waldlaterne: { w: 16, h: 30, fest: true },
  kristall: { w: 34, h: 34, fest: true },
  seerosen: { w: 64, h: 44, fest: false, aufFels: true },
  steg: { w: 28, h: 56, fest: false, aufFels: true },
} as const satisfies Record<string, Mass>;

const BRUCH = {
  steinhaufen: { w: 78, h: 54, fest: true },
  bagger: { w: 74, h: 76, fest: true },
  kipper: { w: 92, h: 46, fest: true },
  warnbake: { w: 16, h: 28, fest: true },
  schienen: { w: 120, h: 24, fest: false, aufFels: true },
  abbauwand: { w: 128, h: 88, fest: false, aufFels: true },
  gelaender: { w: 96, h: 16, fest: false, aufFels: true },
  fernrohr: { w: 26, h: 36, fest: true },
  infotafel: { w: 48, h: 38, fest: true },
  blumenwiese: { w: 64, h: 46, fest: false },
  sonnenblumen: { w: 76, h: 48, fest: false },
  kuerbisse: { w: 56, h: 42, fest: false },
  vogelscheuche: { w: 34, h: 52, fest: true },
  trafo: { w: 50, h: 50, fest: true },
  strommast: { w: 44, h: 72, fest: true },
  werkzeug: { w: 56, h: 34, fest: true },
} as const satisfies Record<string, Mass>;

const SEE = {
  kutter: { w: 128, h: 62, fest: false, aufFels: true },
  segler: { w: 66, h: 66, fest: false, aufFels: true },
  tretboot: { w: 44, h: 32, fest: false, aufFels: true },
  fischstand: { w: 80, h: 62, fest: true },
  kisten: { w: 46, h: 38, fest: true },
  netz: { w: 58, h: 42, fest: false },
  anker: { w: 56, h: 76, fest: true },
  raeucherofen: { w: 36, h: 48, fest: true },
  rettungsring: { w: 20, h: 34, fest: true },
  poller: { w: 32, h: 20, fest: false },
  strandplatz: { w: 60, h: 56, fest: false },
  strandkorb: { w: 38, h: 40, fest: true },
  sandburg: { w: 48, h: 46, fest: true },
  volleyballfeld: { w: 220, h: 120, fest: false },
  wachturm: { w: 50, h: 66, fest: true },
  umkleide: { w: 38, h: 48, fest: true },
  eiswagen: { w: 92, h: 58, fest: true },
  picknick: { w: 58, h: 44, fest: false },
  surfbretter: { w: 62, h: 40, fest: true },
  muscheln: { w: 30, h: 24, fest: false },
} as const satisfies Record<string, Mass>;

const NEUSTADT = {
  wartehaus: { w: 98, h: 54, fest: true },
  bahnhofsuhr: { w: 26, h: 56, fest: true },
  litfass: { w: 32, h: 46, fest: true },
  kiosk: { w: 84, h: 64, fest: true },
  rundbeet: { w: 128, h: 92, fest: true },
  denkmal: { w: 76, h: 88, fest: true },
  gepaeck: { w: 36, h: 28, fest: true },
  briefkasten: { w: 20, h: 32, fest: true },
  einkaufswagen: { w: 66, h: 28, fest: true },
  saurier: { w: 114, h: 66, fest: true },
  theodolit: { w: 28, h: 42, fest: true },
  huepfspiel: { w: 38, h: 118, fest: false },
  tischtennis: { w: 66, h: 38, fest: true },
  korbwand: { w: 38, h: 46, fest: true },
  trampolin: { w: 56, h: 56, fest: true },
  pool: { w: 74, h: 52, fest: true },
  waeschespinne: { w: 48, h: 52, fest: true },
  grill: { w: 28, h: 32, fest: true },
  misthaufen: { w: 56, h: 42, fest: true },
  anhaenger: { w: 78, h: 42, fest: true },
  gemuesebeet: { w: 62, h: 34, fest: false },
} as const satisfies Record<string, Mass>;

export const KULISSEN_MASSE = { ...KIRMES, ...ALTSTADT, ...WALD, ...BRUCH, ...SEE, ...NEUSTADT } as const satisfies Record<string, Mass>;
export type Motiv = keyof typeof KULISSEN_MASSE;

/** Stellt Kulissen auf und merkt sich, was keinen Platz fand (Test). Personen und Ziele der Begebenheiten bleiben frei. */
export class Kulissenbau {
  readonly verworfen: string[] = [];

  constructor(private readonly a: Ausstatter) {}

  setze(motiv: Motiv, x: number, y: number, variant = 0): boolean {
    const { w, h, fest, aufFels }: Mass = KULISSEN_MASSE[motiv];
    const rect = { x, y, w, h };
    const frei = !fest || !FREI.some((f) => f.x < x + w && f.x + f.w > x && f.y < y + h && f.y + f.h > y);
    const ok = frei && this.a.kulisse(motiv, rect, fest, variant, aufFels);
    if (!ok) this.verworfen.push(`${motiv} ${x}/${y}`);
    return ok;
  }

  /** Wie `setze`, aber ein belegter Platz ist kein Fehler (Reihen um Gebäude herum). */
  probiere(motiv: Motiv, x: number, y: number, variant = 0): void {
    if (!this.setze(motiv, x, y, variant)) this.verworfen.pop();
  }

  /** WL-6: Pool, Trampolin, Grill, Wäsche oder Beet in jedem Garten der Häuserblöcke, dort wo noch Platz ist. */
  wohngaerten(): void {
    const arten: readonly Motiv[] = ['pool', 'trampolin', 'waeschespinne', 'grill', 'gemuesebeet'];
    this.a.gartenflaechen.forEach((r, i) => {
      const [m, z] = [arten[i % arten.length]!, arten[(i + 3) % arten.length]!];
      this.probiere(m, r.x + r.w - KULISSEN_MASSE[m].w - 14, r.y + r.h / 2 - 20, i % 8);
      this.probiere(z, r.x + 14, r.y + r.h - KULISSEN_MASSE[z].h - 12, (i + 3) % 8);
    });
  }

  /** Mehrere Stellen; die Variante zählt mit. */
  reihe(motiv: Motiv, ...punkte: readonly (readonly [number, number, number?])[]): void {
    punkte.forEach(([x, y, v], i) => this.setze(motiv, x, y, v ?? i % 10));
  }

  /** Lockere Streuung von Kleinteilen; was keinen Platz findet, entfällt. */
  streue(motiv: Motiv, r: RectSpec, abstand: number, dichte: number, varianten = 4): void {
    const { w, h, fest, aufFels }: Mass = KULISSEN_MASSE[motiv];
    for (let j = 0, y = r.y; y + h <= r.y + r.h; y += abstand, j++) {
      for (let i = 0, x = r.x + (j % 2) * (abstand / 2); x + w <= r.x + r.w; x += abstand, i++) {
        const s = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663)) >>> 0;
        if ((s % 1000) / 1000 >= dichte) continue;
        const [px, py] = [Math.min(x + ((s >>> 10) % 30), r.x + r.w - w), Math.min(y + ((s >>> 15) % 30), r.y + r.h - h)];
        if (fest && FREI.some((f) => f.x < px + w && f.x + f.w > px && f.y < py + h && f.y + f.h > py)) continue;
        this.a.kulisse(motiv, { x: px, y: py, w, h }, fest, (s >>> 5) % varianten, aufFels);
      }
    }
  }
}

const FREI: readonly RectSpec[] = BEGEBENHEITEN_WURZELBURG.flatMap((b) => [b.person, b.ziel]).map((p) => ({ x: p.x - 28, y: p.y - 28, w: 56, h: 56 }));
