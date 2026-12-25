// BS-2, Achsenburg: Traubenlese mit dem Traktor. Zwölf Kisten stehen an den Terrassen; die Reihenfolge ist frei, die Route also selbst
// zu planen. Sind alle geladen, geht es zur Alten Weinpresse. Die Zeit läuft ab der ersten Bewegung.
import { stufe } from '../../ton/klaenge';
import { medailleFuer, zeitText, type EigeneMeldung, type EigenerLauf, type EigenesSpiel, type LaufSchritt, type Punkt } from '../spielart';

/** Abstand der Traktormitte zur Kiste, ab dem sie geladen ist (px). */
export const KISTEN_RADIUS = 26;
/** So viele Kisten zeigt die Minimap gleichzeitig (die nächstgelegenen). */
const ZIELMARKEN = 5;

export const KISTEN: readonly Punkt[] = [
  { x: 5400, y: 728 }, { x: 5760, y: 728 }, { x: 6120, y: 728 },
  { x: 6290, y: 860 }, { x: 5330, y: 984 }, { x: 5800, y: 1000 },
  { x: 5580, y: 1180 }, { x: 6290, y: 1150 }, { x: 5224, y: 1180 },
  { x: 5900, y: 1304 }, { x: 5400, y: 1288 }, { x: 6270, y: 1470 },
];
export const PRESSE = { x: 5650, y: 1576, r: 40 } as const;

export class TraubenLauf implements EigenerLauf {
  zeit = 0;
  gestartet = false;
  /** Nummern der noch stehenden Kisten. */
  readonly offen = new Set(KISTEN.keys());
  private ort: Punkt = TRAUBENLESE_START;

  constructor(private readonly zeiten: readonly [number, number, number]) {}

  get ziele(): readonly (Punkt & { titel?: string })[] {
    if (this.offen.size === 0) return [{ x: PRESSE.x, y: PRESSE.y, titel: 'Alte Weinpresse' }];
    const { x, y } = this.ort;
    return [...this.offen].map((i) => KISTEN[i]!).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, ZIELMARKEN);
  }

  get anzeige(): string {
    if (!this.gestartet) return 'Fahr los, dann läuft die Zeit.';
    const stand = this.offen.size === 0 ? 'Zur Alten Weinpresse!' : `Kisten: ${KISTEN.length - this.offen.size} von ${KISTEN.length}`;
    return `${stand} · ${zeitText(this.zeit)}`;
  }

  schritt({ dt, fahrzeug, x, y }: LaufSchritt): EigeneMeldung[] {
    this.ort = { x, y };
    const out: EigeneMeldung[] = [];
    if (!this.gestartet) {
      if (!fahrzeug || fahrzeug.speed === 0) return out;
      this.gestartet = true;
      out.push({ art: 'zwischen', klang: 'startschuss' });
    }
    this.zeit += dt;
    if (this.offen.size === 0) {
      if (Math.hypot(x - PRESSE.x, y - PRESSE.y) <= PRESSE.r) out.push({ art: 'ende', ergebnis: `Alle Trauben an der Presse! ${zeitText(this.zeit)}`, medaille: medailleFuer(this.zeiten, this.zeit), wert: this.zeit });
      return out;
    }
    for (const i of [...this.offen]) {
      const k = KISTEN[i]!;
      if (Math.hypot(x - k.x, y - k.y) > KISTEN_RADIUS) continue;
      this.offen.delete(i);
      const tempo = stufe(KISTEN.length - this.offen.size - 1);
      out.push(this.offen.size === 0
        ? { art: 'zwischen', klang: 'einsammeln', tempo, text: 'Alle Kisten geladen!', zusatz: 'Jetzt schnell zur Alten Weinpresse.' }
        : { art: 'zwischen', klang: 'einsammeln', tempo });
    }
    return out;
  }
}

const TRAUBENLESE_START = { x: 5470, y: 1576 } as const;
/** Höchstens so viele Sekunden für Gold, Silber, Bronze (Richtwert: Testfahrer, docs/spiel/BELOHNUNGSSPIELE.md 8). */
export const TRAUBEN_ZEITEN = [70, 88, 120] as const;

export const TRAUBENLESE: EigenesSpiel = {
  art: 'eigen',
  id: 'achsenburg-traubenlese',
  fahrzeug: 'traktor',
  postenName: 'Weinlese-Team',
  ort: 'Alte Weinpresse in den Weinbergen',
  posten: { x: 5500, y: 1540 },
  start: { ...TRAUBENLESE_START, heading: Math.PI },
  einleitung: 'Zwölf Kisten Trauben stehen noch oben an den Terrassen, und die Presse wartet schon. Hilfst du mir? Welche Kiste du zuerst holst, entscheidest du. Eine gute Route spart viel Zeit!',
  startText: 'Lade alle zwölf Kisten in beliebiger Reihenfolge und bring sie zur Alten Weinpresse.',
  regeln: [
    `${KISTEN.length} Kisten in freier Reihenfolge, dann zur Weinpresse`,
    `Gold bis ${zeitText(TRAUBEN_ZEITEN[0])}, Silber bis ${zeitText(TRAUBEN_ZEITEN[1])}, Bronze bis ${zeitText(TRAUBEN_ZEITEN[2])}`,
  ],
  bestwert: { besser: 'klein', text: zeitText },
  neuerLauf: () => new TraubenLauf(TRAUBEN_ZEITEN),
};
