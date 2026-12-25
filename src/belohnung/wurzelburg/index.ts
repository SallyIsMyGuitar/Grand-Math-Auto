import { VEHICLE_PARAMS } from '../../entities/vehicle';
import { createRandom } from '../../math/random';
import { stufe } from '../../ton/klaenge';
import { zeitText, type EigenerLauf, type EigenesSpiel, type EigeneMeldung, type LaufSchritt } from '../spielart';
import { Gespensterjagd } from './gespenst';
import { Rennen, type Rennstrecke } from './rennen';
import { ALTSTADTRING, GESPENSTERJAGD, SEERUNDE, WINDPARKRALLYE } from './strecken';

/** Kurzer Hinweis über dem Fahrzeug (Countdown, Turbo, Platzwechsel); `nr` zählt hoch, damit die Darstellung Neues erkennt. */
export interface Zuruf {
  readonly nr: number;
  readonly text: string;
  readonly gross: boolean;
}

abstract class MitZuruf {
  zuruf: Zuruf | null = null;
  protected rufe(text: string, gross = false): void {
    this.zuruf = { nr: (this.zuruf?.nr ?? 0) + 1, text, gross };
  }
}

export class RennLauf extends MitZuruf implements EigenerLauf {
  readonly rennen: Rennen;
  /** Zahl der Turbos in diesem Lauf (steigende Tonhöhe). */
  private turbos = 0;

  constructor(readonly strecke: Rennstrecke) {
    super();
    this.rennen = new Rennen(strecke);
  }

  get ziele(): EigenerLauf['ziele'] {
    const z = this.rennen.ziel;
    return z ? [z] : [];
  }

  get anzeige(): string {
    const r = this.rennen;
    if (r.countdown > 0) return 'Gleich geht es los …';
    const runde = r.strecke.runden > 1 ? `Runde ${r.runde} von ${r.strecke.runden} · ` : '';
    return `Platz ${r.platz} von 4 · ${runde}${zeitText(r.zeit)}${r.imWindschatten ? ' · Windschatten!' : ''}`;
  }

  schritt({ dt, core, fahrzeug }: LaufSchritt): EigeneMeldung[] {
    if (!fahrzeug) return [];
    const r = this.rennen;
    const radius = VEHICLE_PARAMS[this.strecke.fahrzeug].length / 2;
    core.verkehrAnhalten(r.gegner.map((g) => ({ ...r.weg.bei(g.s, g.seite), r: radius })));
    const out: EigeneMeldung[] = [];
    for (const m of r.schritt(dt, fahrzeug)) {
      switch (m.art) {
        case 'countdown':
          this.rufe(String(m.zahl), true);
          // Bei „3“ klingt schon das Startsignal des Belohnungsspiels.
          if (m.zahl < 3) core.klang('countdown');
          break;
        case 'los':
          this.rufe('Los!', true);
          core.klang('startschuss');
          break;
        case 'turbo':
          this.rufe('Turbo!');
          core.klang('einsammeln', { tempo: stufe(this.turbos++) });
          break;
        case 'windschatten':
          this.rufe('Windschatten!');
          break;
        case 'runde':
          this.rufe('Letzte Runde!', true);
          out.push({ art: 'zwischen', klang: 'punkt' });
          break;
        case 'platz':
          if (m.besser) this.rufe(`Platz ${m.platz}!`);
          break;
        case 'ziel':
          out.push({ art: 'ende', ergebnis: `Platz ${m.platz} in ${zeitText(m.zeit)}`, medaille: m.medaille, wert: m.zeit });
      }
    }
    return out;
  }
}

export class GespenstLauf extends MitZuruf implements EigenerLauf {
  readonly jagd: Gespensterjagd;

  /** `startwert` bestimmt die Abzweigungen; jeder Versuch der Sitzung nimmt einen anderen Weg. */
  constructor(startwert: number) {
    super();
    const zufall = createRandom(`gespenst-${startwert}`);
    this.jagd = new Gespensterjagd(GESPENSTERJAGD, () => zufall.int(0, 9999) / 10_000);
  }

  /** Die Zielmarke springt in Schritten von 32 px, nicht mit jedem Bild. */
  get ziele(): EigenerLauf['ziele'] {
    return [{ x: Math.round(this.jagd.x / 32) * 32, y: Math.round(this.jagd.y / 32) * 32, titel: 'Frau Schauder' }];
  }

  get anzeige(): string {
    const j = this.jagd;
    if (!j.gestartet) return 'Fahr los, dann schwebt sie davon.';
    return `Eingefangen: ${Math.floor(j.fang * 100)} % · ${zeitText(j.zeit)}${j.nah ? '' : ' · Näher ran!'}`;
  }

  schritt({ dt, core, fahrzeug }: LaufSchritt): EigeneMeldung[] {
    if (!fahrzeug) return [];
    core.verkehrAnhalten();
    const out: EigeneMeldung[] = [];
    for (const m of this.jagd.schritt(dt, fahrzeug)) {
      if (m.art === 'los') {
        this.rufe('Hinterher!');
        core.klang('gespenst');
      } else if (m.art === 'haken') {
        this.rufe('Buuuh!');
        core.klang('gespenst', { tempo: 1.15 });
      } else if (m.art === 'ziel') out.push({ art: 'ende', ergebnis: `Gefangen in ${zeitText(m.zeit)}`, medaille: m.medaille, wert: m.zeit });
    }
    return out;
  }
}

/** Zählt die Gespensterjagden der Sitzung. */
let versuch = 0;

const BESTZEIT: EigenesSpiel['bestwert'] = { besser: 'klein', text: zeitText };

function rennen(strecke: Rennstrecke, angaben: Pick<EigenesSpiel, 'id' | 'posten' | 'postenName' | 'ort' | 'einleitung'>): EigenesSpiel {
  const namen = strecke.gegner.map((g) => g.name);
  return {
    ...angaben,
    art: 'eigen',
    fahrzeug: strecke.fahrzeug,
    start: new Rennen(strecke).startPose,
    startText: 'Fahr durch die orangefarbenen Ringe. Blaue Pfeile geben Turbo. Aussteigen bricht ab.',
    regeln: [
      `Gegner: ${namen.slice(0, -1).join(', ')} und ${namen.at(-1)}`,
      'Platz 1 Gold, Platz 2 Silber, Platz 3 Bronze',
      'Blaue Pfeile geben Turbo, dicht hinter einem Gegner hilft der Windschatten',
    ],
    bestwert: BESTZEIT,
    neuerLauf: () => new RennLauf(strecke),
  };
}

/** Belohnungsspiele in Wurzelburg, Reihenfolge wie in `WELT_BELOHNUNGEN`. */
export const WURZELBURG_SPIELE: readonly EigenesSpiel[] = [
  rennen(ALTSTADTRING, {
    id: 'wb-rennen-ring', posten: { x: 3300, y: 2072 }, postenName: 'Rennleiterin Altstadtring', ort: 'Buchenweg, nördlich der Altstadt',
    einleitung: 'Willkommen beim Großen Altstadtring! Eine Runde im Cabrio um die ganze Altstadt. Drei Gegner stehen schon am Start, und die Straßen sind für euch gesperrt.',
  }),
  rennen(SEERUNDE, {
    id: 'wb-rennen-see', posten: { x: 3300, y: 4920 }, postenName: 'Rennleiter Seerunde', ort: 'Uferstraße, westlich der Seeallee',
    einleitung: 'Zwei Runden mit dem Motorroller am See entlang! Vier enge Ecken je Runde: Wer hier rechtzeitig vom Gas geht, überholt danach auf der Geraden.',
  }),
  rennen(WINDPARKRALLYE, {
    id: 'wb-rennen-burg', posten: { x: 2360, y: 1096 }, postenName: 'Rallyechefin Windpark', ort: 'Waldstraße, unterhalb der Burg',
    einleitung: 'Die Windpark-Rallye ist unsere schwerste Strecke: mit dem Geländewagen durch Wald und Stadt und zum Schluss den schmalen Windweg hinauf, zwischen den Windrädern hindurch.',
  }),
  {
    id: 'wb-gespenst', art: 'eigen', fahrzeug: GESPENSTERJAGD.fahrzeug, start: GESPENSTERJAGD.start,
    posten: { x: 6780, y: 2800 }, postenName: 'Kassierer der Geisterbahn', ort: 'Neustadtring, am Kirmesplatz',
    einleitung: 'Frau Schauder, unser Gespenst, hat den Schlüssel der Geisterbahn mitgenommen und schwebt damit durch die Neustadt! Bleib mit dem Roller dicht an ihr dran, bis sie aufgibt.',
    startText: 'Bleib im hellen Kreis um das Gespenst. Aussteigen bricht ab.',
    regeln: [
      `Gold bis ${zeitText(GESPENSTERJAGD.zeiten[0])}, Silber bis ${zeitText(GESPENSTERJAGD.zeiten[1])}, Bronze bis ${zeitText(GESPENSTERJAGD.zeiten[2])}`,
      'Im hellen Kreis füllt sich die Anzeige, ganz dicht dran doppelt so schnell',
      'Mit der Zeit wird Frau Schauder müde',
    ],
    bestwert: BESTZEIT,
    neuerLauf: () => new GespenstLauf(++versuch),
  },
];
