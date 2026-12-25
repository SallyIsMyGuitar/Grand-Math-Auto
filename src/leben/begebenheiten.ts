// BE-4 – Kleine Begebenheiten (Game Director 19.12.2026, Prüfvorlage docs/pruefung/PRUEFVORLAGE_BEGEBENHEITEN.md): sechs kleine
// Erlebnisse ohne Mathematik. Eine Person mit gelbem „!“ bittet um Hilfe, das Ziel erscheint in der Welt und auf der
// Karte, man geht hin und (bei „suchen“) zurück. Jede Begebenheit gibt es einmal; die Belohnung bucht der Fortschritt
// (20 XP, `completeBegebenheit`). Reine Logik ohne Phaser; Zustand nur für die Sitzung, erledigt kommt aus dem Fortschritt.

import { XP_REWARD } from '../missions/balancing';
import { Missionsziele, type MissionsZiel } from '../missions/ziele';
import { WELT_BEGEBENHEITEN } from '../progress/model';
import type { WeltId } from '../world/welten';
import { BEGEBENHEITEN_ACHSENBURG, BEGEBENHEITEN_TERMSTADT, BEGEBENHEITEN_WURZELBURG } from './begebenheitenWelten';

export type BegebenheitId = (typeof WELT_BEGEBENHEITEN)[WeltId][number];
/** Gegenstand oder Tier am Ziel (Darstellung). `paket` und `brief` trägt man selbst. */
export type BegebenheitDing = 'katze' | 'hund' | 'ball' | 'paket' | 'brief' | 'drachen' | 'hut' | 'schluessel' | 'krone' | 'fernglas' | 'laterne' | 'eimer';

export interface Begebenheit {
  readonly id: BegebenheitId;
  readonly titel: string;
  /** Fiktive Person mit festem Standort; `look` wählt die Passantenvariante (bei Kindern 20 + look, s. BegebenheitenView). */
  readonly person: { readonly name: string; readonly x: number; readonly y: number; readonly look: number; readonly kind?: true };
  readonly bitte: string;
  /** Satz, solange man unterwegs ist. */
  readonly erinnerung: string;
  readonly ziel: { readonly x: number; readonly y: number; readonly name: string };
  /** Einblendung am Ziel. */
  readonly amZiel: string;
  /** Dank bei der Rückkehr; null = die Begebenheit endet am Ziel. */
  readonly dank: string | null;
  /** Satz nach dem Erledigen. */
  readonly nachher: string;
  readonly ding: BegebenheitDing;
}

export const BEGEBENHEIT_XP = XP_REWARD.begebenheit;
/** Abstand in Weltpixeln, ab dem das Ziel bzw. die Person als erreicht gilt (wie bei Spezialmissionen). */
export const BEGEBENHEIT_RADIUS = 40;

/**
 * Katalog in Codereihenfolge (`ZAHLENHEIM_BEGEBENHEITEN`). Standorte geprüft in `tests/unit/begebenheiten.test.ts`
 * (frei, zu Fuß erreichbar, nicht auf Türen oder Lehrkräften).
 */
export const BEGEBENHEITEN: readonly Begebenheit[] = [
  {
    id: 'minka',
    titel: 'Minka sitzt fest',
    person: { name: 'Lena', x: 1420, y: 1000, look: 2 },
    bitte: 'Hilfe! Meine Katze Minka ist zur alten Linde am Spielplatz gelaufen und kommt nicht mehr herunter. Kannst du nach ihr schauen?',
    erinnerung: 'Minka sitzt in der alten Linde am Spielplatz. Bitte schau nach ihr!',
    ziel: { x: 1750, y: 1222, name: 'Alte Linde am Spielplatz' },
    amZiel: 'Du rufst leise. Minka klettert herunter und schnurrt. Bring Lena die gute Nachricht!',
    dank: 'Minka ist wieder da! Danke, du bist echt mutig.',
    nachher: 'Minka schläft jetzt in der Sonne. Danke nochmal!',
    ding: 'katze',
  },
  {
    id: 'strolch',
    titel: 'Wo ist Strolch?',
    person: { name: 'Herr Albers', x: 2250, y: 1872, look: 7 },
    bitte: 'Mein Hund Strolch ist ausgebüxt. Er schaut so gern den Schafen zu. Vielleicht ist er auf der Streuobstwiese hinter dem Stadtpark?',
    erinnerung: 'Strolch ist bestimmt auf der Streuobstwiese hinter dem Stadtpark.',
    ziel: { x: 1960, y: 3350, name: 'Streuobstwiese' },
    amZiel: 'Strolch wedelt mit dem Schwanz und läuft dir hinterher.',
    dank: 'Strolch! Da bist du ja. Vielen Dank, dass du ihn zurückgebracht hast.',
    nachher: 'Strolch bleibt jetzt brav bei mir. Danke nochmal!',
    ding: 'hund',
  },
  {
    id: 'ball',
    titel: 'Ball verschossen',
    person: { name: 'Tim', x: 1184, y: 2300, look: 5 },
    bitte: 'Mist, unser Ersatzball ist über den Zaun bis zum Freibad geflogen. Holst du ihn uns?',
    erinnerung: 'Der Ball liegt irgendwo am Weg beim Freibad.',
    ziel: { x: 866, y: 3040, name: 'Weg am Freibad' },
    amZiel: 'Da ist der Ball! Ein bisschen nass, aber heil. Ab zurück zu Tim!',
    dank: 'Super, danke! Jetzt können wir weiterkicken.',
    nachher: 'Der Ball ist wieder im Spiel. Danke nochmal!',
    ding: 'ball',
  },
  {
    id: 'paket',
    titel: 'Ein dringendes Paket',
    person: { name: 'Frau Eilig', x: 2540, y: 1106, look: 8 },
    bitte: 'Puh, so viele Pakete heute! Bringst du dieses hier zur Autowerkstatt? Abgeben kannst du es im Hof.',
    erinnerung: 'Das Paket muss in den Hof der Autowerkstatt.',
    ziel: { x: 3620, y: 1470, name: 'Hof der Autowerkstatt' },
    amZiel: 'Paket abgegeben! In der Werkstatt freut man sich über die Ersatzteile.',
    dank: null,
    nachher: 'Danke nochmal für deine Hilfe mit dem Paket!',
    ding: 'paket',
  },
  {
    id: 'brief',
    titel: 'Post für den Bauernhof',
    person: { name: 'Herr Stempel', x: 2632, y: 1508, look: 9 },
    bitte: 'Ich schaffe meine Runde heute nicht mehr. Bringst du diesen Brief zum Bauernhof? Der Briefkasten hängt am Wohnhaus.',
    erinnerung: 'Der Brief gehört in den Briefkasten am Bauernhof.',
    ziel: { x: 2884, y: 2656, name: 'Briefkasten am Bauernhof' },
    amZiel: 'Der Brief steckt im Briefkasten. Auftrag erledigt!',
    dank: null,
    nachher: 'Danke nochmal, dass du den Brief gebracht hast!',
    ding: 'brief',
  },
  {
    id: 'drachen',
    titel: 'Der Drachen',
    person: { name: 'Ben', x: 3470, y: 2960, look: 11 },
    bitte: 'Mein Drachen ist abgestürzt, irgendwo oben auf dem Aussichtshügel. Allein traue ich mich da nicht hoch. Holst du ihn?',
    erinnerung: 'Mein Drachen liegt oben auf dem Aussichtshügel.',
    ziel: { x: 4200, y: 3120, name: 'Aussichtshügel' },
    amZiel: 'Gefunden! Der Drachen hat nur ein paar Grashalme im Schwanz. Bring ihn Ben!',
    dank: 'Mein Drachen! Und er ist nicht mal kaputt. Danke!',
    nachher: 'Morgen lasse ich ihn wieder steigen. Danke nochmal!',
    ding: 'drachen',
  },
];

/** IM-4: Begebenheiten je Welt in Codereihenfolge. */
export const BEGEBENHEITEN_JE_WELT: Readonly<Record<WeltId, readonly Begebenheit[]>> = {
  zahlenheim: BEGEBENHEITEN,
  termstadt: BEGEBENHEITEN_TERMSTADT,
  achsenburg: BEGEBENHEITEN_ACHSENBURG,
  wurzelburg: BEGEBENHEITEN_WURZELBURG,
};
export const ALLE_BEGEBENHEITEN: readonly Begebenheit[] = Object.values(BEGEBENHEITEN_JE_WELT).flat();

/** offen: Person wartet; laeuft: Ziel aufsuchen; gefunden: zurück zur Person; erledigt: vorbei. */
export type BegebenheitZustand = 'offen' | 'laeuft' | 'gefunden' | 'erledigt';

export type BegebenheitMeldung =
  | { readonly art: 'start'; readonly begebenheit: Begebenheit }
  | { readonly art: 'ziel'; readonly begebenheit: Begebenheit }
  | { readonly art: 'erledigt'; readonly begebenheit: Begebenheit };

export const BEGEBENHEIT_PREFIX = 'beg:';

export class Begebenheiten {
  readonly ziele = new Missionsziele();
  private readonly zustaende = new Map<BegebenheitId, BegebenheitZustand>();
  private meldungen: BegebenheitMeldung[] = [];

  constructor(readonly katalog: readonly Begebenheit[] = BEGEBENHEITEN) {
    for (const b of katalog) this.zustaende.set(b.id, 'offen');
  }

  zustand(id: BegebenheitId): BegebenheitZustand {
    return this.zustaende.get(id) ?? 'erledigt';
  }

  istErledigt(id: string): boolean {
    const b = this.find(id);
    return !!b && this.zustand(b.id) === 'erledigt';
  }

  find(id: string): Begebenheit | undefined {
    return this.katalog.find((b) => b.id === id);
  }

  /** Aus dem Fortschritt (z. B. nach dem Laden eines Codes): diese gelten als erledigt. */
  erledigteSetzen(ids: readonly string[]): void {
    let geaendert = false;
    for (const b of this.katalog) {
      if (ids.includes(b.id) && this.zustand(b.id) !== 'erledigt') {
        this.zustaende.set(b.id, 'erledigt');
        geaendert = true;
      }
    }
    if (geaendert) this.zieleSetzen();
  }

  /** Was die Person gerade sagt (vor dem Ansprechen ermittelt). */
  satz(id: BegebenheitId): string {
    const b = this.find(id)!;
    switch (this.zustand(id)) {
      case 'offen':
        return b.bitte;
      case 'laeuft':
        return b.erinnerung;
      case 'gefunden':
        return b.dank ?? b.nachher;
      default:
        return b.nachher;
    }
  }

  /** Die Person wurde angesprochen: Begebenheit beginnt bzw. endet mit der Rückkehr. */
  angesprochen(id: string): void {
    const b = this.find(id);
    if (!b) return;
    const z = this.zustand(b.id);
    if (z === 'offen') {
      this.zustaende.set(b.id, 'laeuft');
      this.meldungen.push({ art: 'start', begebenheit: b });
      this.zieleSetzen();
    } else if (z === 'gefunden') this.erledigen(b);
  }

  /** Position der Spielfigur (zu Fuß oder im Fahrzeug, nur draußen): erreicht sie ein Ziel, geht es weiter. */
  update(x: number, y: number): void {
    for (const b of this.katalog) {
      if (this.zustand(b.id) !== 'laeuft') continue;
      if (Math.hypot(b.ziel.x - x, b.ziel.y - y) > BEGEBENHEIT_RADIUS) continue;
      this.meldungen.push({ art: 'ziel', begebenheit: b });
      if (b.dank === null) this.erledigen(b);
      else {
        this.zustaende.set(b.id, 'gefunden');
        this.zieleSetzen();
      }
    }
  }

  /** Personen, die etwas zu sagen haben (alle sechs, auch nach dem Erledigen). */
  get personen(): readonly Begebenheit[] {
    return this.katalog;
  }

  /** Meldungen seit dem letzten Aufruf (Einblendungen, Fortschritt). */
  takeMeldungen(): readonly BegebenheitMeldung[] {
    const m = this.meldungen;
    this.meldungen = [];
    return m;
  }

  private erledigen(b: Begebenheit): void {
    this.zustaende.set(b.id, 'erledigt');
    this.meldungen.push({ art: 'erledigt', begebenheit: b });
    this.zieleSetzen();
  }

  private zieleSetzen(): void {
    const liste: MissionsZiel[] = [];
    for (const b of this.katalog) {
      const z = this.zustand(b.id);
      if (z === 'laeuft') liste.push({ id: `${BEGEBENHEIT_PREFIX}${b.id}`, art: b.dank === null ? 'abgeben' : 'erkunden', x: b.ziel.x, y: b.ziel.y, titel: `${b.titel}: ${b.ziel.name}` });
      if (z === 'gefunden') liste.push({ id: `${BEGEBENHEIT_PREFIX}${b.id}`, art: 'abgeben', x: b.person.x, y: b.person.y, titel: `${b.titel}: zurück zu ${b.person.name}` });
    }
    this.ziele.setzen(liste);
  }
}
