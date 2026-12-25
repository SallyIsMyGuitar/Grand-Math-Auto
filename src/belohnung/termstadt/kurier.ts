// Kurierfahrten in Termstadt (TK-1, docs/spiel/BELOHNUNGSSPIELE.md): reine Logik über Fahrzeugzustand und Simulationszeit, ohne
// Phaser und DOM. Am Lager laden, Adressen in selbst gewählter Reihenfolge anfahren und dort anhalten. Je pünktlicher die
// Lieferung, desto mehr Trinkgeld; jeder Rempler kostet etwas davon. Gewertet wird allein das Trinkgeld.

import type { VehicleKind, VehicleState } from '../../entities/vehicle';
import type { Medaille } from '../../progress/belohnung';
import { zeitText, type EigeneMeldung, type EigenerLauf, type EigenesSpiel, type LaufSchritt, type Punkt, type SpielBasis } from '../spielart';

/** Eine Lieferung mit eigener Frist; alle Fristen laufen ab der ersten Bewegung. */
export interface Lieferung extends Punkt {
  /** Kurzer Ortsname für Anzeige und Karte. */
  readonly name: string;
  /** Bis zu dieser Zeit (Sekunden) gibt es das volle Trinkgeld, bis zum `SPAET_FAKTOR`-fachen das mittlere, danach das kleine. */
  readonly frist: number;
}

export interface KurierSpiel extends SpielBasis {
  readonly fahrzeug: VehicleKind;
  /** Mehrzahl der Ware für die Anzeige, z. B. „Pizzen“. */
  readonly ware: string;
  readonly lager: Punkt & { readonly name: string };
  /** So viele Lieferungen passen zugleich ins Fahrzeug. */
  readonly ladung: number;
  readonly lieferungen: readonly Lieferung[];
  /** Abzug in Euro je Rempler. */
  readonly abzug: number;
  /** Mindestens so viel Trinkgeld (Euro) für Gold, Silber, Bronze. */
  readonly trinkgeld: readonly [gold: number, silber: number, bronze: number];
}

/** Trinkgeld in Euro: pünktlich, etwas spät, sehr spät. */
export const TRINKGELD = [5, 3, 1] as const;
export const SPAET_FAKTOR = 1.5;
/** Halbmesser der Haltezone an Lager und Adressen (px). */
export const HALTEZONE = 46;
/** Unter diesem Tempo (px/s) gilt das Fahrzeug als angehalten. */
export const HALTETEMPO = 14;
/** So lange (Sekunden) muss es in der Zone stehen. */
export const UEBERGABE_S = 0.4;
/** Ein Rempler zählt ab diesem Tempo (px/s) und höchstens einmal je Pause (Sekunden). */
export const REMPLER_TEMPO = 45;
export const REMPLER_PAUSE_S = 1.5;

/** 0 pünktlich, 1 etwas spät, 2 sehr spät. */
export type Puenktlichkeit = 0 | 1 | 2;

export type KurierMeldung =
  | { readonly art: 'los' }
  | { readonly art: 'geliefert'; readonly name: string; readonly euro: number; readonly stufe: Puenktlichkeit; readonly offen: number }
  | { readonly art: 'geladen'; readonly anzahl: number }
  | { readonly art: 'leer' }
  | { readonly art: 'rempler'; readonly abzug: number }
  | { readonly art: 'ziel'; readonly trinkgeld: number; readonly zeit: number; readonly medaille: Medaille | null };

export function puenktlichkeit(l: Lieferung, zeit: number): Puenktlichkeit {
  return zeit <= l.frist ? 0 : zeit <= l.frist * SPAET_FAKTOR ? 1 : 2;
}

export function kurierMedaille(s: KurierSpiel, euro: number): Medaille | null {
  const [gold, silber, bronze] = s.trinkgeld;
  return euro >= gold ? 3 : euro >= silber ? 2 : euro >= bronze ? 1 : null;
}

/** Anteil der laufenden Frist, der noch übrig ist (1 voll … 0 abgelaufen), für die Uhr an der Adresse. */
export function restAnteil(l: Lieferung, zeit: number): number {
  const stufe = puenktlichkeit(l, zeit);
  if (stufe === 0) return 1 - zeit / l.frist;
  if (stufe === 1) return (l.frist * SPAET_FAKTOR - zeit) / (l.frist * (SPAET_FAKTOR - 1));
  return 0;
}

/** So lange (Sekunden) steht ein Ereignis in der Anzeige. */
const HINWEIS_S = 2.2;

export class KurierLauf implements EigenerLauf {
  /** Letzte Lage des Fahrzeugs (für die Wegweiser der Darstellung). */
  x: number;
  y: number;
  zeit = 0;
  gestartet = false;
  fertig = false;
  /** Lieferungen im Fahrzeug. */
  geladen: number;
  trinkgeld = 0;
  rempler = 0;
  /** Bereits belieferte Adressen (Index). */
  readonly geliefert = new Set<number>();
  /** Zeitpunkt der Übergabe je Adresse (Sekunden, nach Index). */
  readonly lieferzeiten: number[] = [];
  /** Letztes Ereignis für die Anzeige und die Zeit, zu der es eintrat. */
  hinweis: { readonly text: string; readonly seit: number } | null = null;
  private haltezeit = 0;
  private letzterRempler = -Infinity;
  private tempoVorher = 0;
  private beruehrtVorher = false;

  constructor(readonly spiel: KurierSpiel) {
    this.geladen = Math.min(spiel.ladung, spiel.lieferungen.length);
    this.x = spiel.start.x;
    this.y = spiel.start.y;
  }

  get offen(): number {
    return this.spiel.lieferungen.length - this.geliefert.size;
  }

  /** Noch nicht belieferte Adressen mit Index. */
  get offeneLieferungen(): readonly { readonly index: number; readonly lieferung: Lieferung }[] {
    return this.spiel.lieferungen.map((lieferung, index) => ({ index, lieferung })).filter(({ index }) => !this.geliefert.has(index));
  }

  /** Muss zuerst am Lager nachgeladen werden? */
  get mussLaden(): boolean {
    return !this.fertig && this.geladen === 0;
  }

  /** Lohnt ein Halt am Lager? (freier Platz und dort noch Ware) */
  get kannLaden(): boolean {
    return this.geladen < Math.min(this.spiel.ladung, this.offen);
  }

  /** Offene Adressen, solange Ware an Bord ist; das Lager, wenn nachgeladen werden muss. */
  get ziele(): readonly (Punkt & { readonly titel: string })[] {
    const marke = (o: Punkt & { readonly name: string }) => ({ x: o.x, y: o.y, titel: o.name });
    return this.mussLaden ? [marke(this.spiel.lager)] : this.offeneLieferungen.map(({ lieferung }) => marke(lieferung));
  }

  get anzeige(): string {
    if (!this.gestartet) return 'Fahr los, dann läuft die Zeit.';
    if (this.hinweis && this.zeit - this.hinweis.seit < HINWEIS_S) return this.hinweis.text;
    const stand = this.mussLaden ? `Hol Nachschub: ${this.spiel.lager.name}` : `An Bord: ${this.geladen} · Offen: ${this.offen}`;
    return `${stand} · ${this.trinkgeld} € · ${zeitText(this.zeit)}`;
  }

  schritt(s: LaufSchritt): readonly EigeneMeldung[] {
    if (!s.fahrzeug) return [];
    return this.fahren(s.dt, s.fahrzeug, s.beruehrt).map((m): EigeneMeldung => {
      switch (m.art) {
        case 'los': return { art: 'zwischen', klang: 'los' };
        case 'rempler': return { art: 'zwischen', klang: 'stoss' };
        case 'leer': return { art: 'zwischen', text: 'Alles ausgeliefert', zusatz: `Hol Nachschub: ${this.spiel.lager.name}` };
        case 'ziel': return { art: 'ende', ergebnis: `Tour geschafft: ${m.trinkgeld} € Trinkgeld`, medaille: m.medaille, wert: m.trinkgeld };
        default: return { art: 'zwischen', klang: 'punkt' };
      }
    });
  }

  /** Ein Simulationsschritt; `beruehrt`: Das Fahrzeug stößt in diesem Schritt an ein Hindernis. */
  fahren(dt: number, v: Pick<VehicleState, 'x' | 'y' | 'speed'>, beruehrt: boolean): KurierMeldung[] {
    if (this.fertig) return [];
    this.x = v.x;
    this.y = v.y;
    const out: KurierMeldung[] = [];
    if (!this.gestartet) {
      if (v.speed === 0) return out;
      this.gestartet = true;
      out.push({ art: 'los' });
    }
    this.zeit += dt;
    this.stoss(v, beruehrt, out);

    const nah = (o: Punkt): boolean => Math.hypot(v.x - o.x, v.y - o.y) <= HALTEZONE;
    const adresse = this.geladen > 0 ? this.offeneLieferungen.find(({ lieferung }) => nah(lieferung)) : undefined;
    const amLager = !adresse && this.kannLaden && nah(this.spiel.lager);
    if ((!adresse && !amLager) || Math.abs(v.speed) > HALTETEMPO) {
      this.haltezeit = 0;
      return out;
    }
    this.haltezeit += dt;
    if (this.haltezeit < UEBERGABE_S - 1e-9) return out;
    this.haltezeit = 0;
    if (adresse) this.liefern(adresse.index, adresse.lieferung, out);
    else {
      this.geladen = Math.min(this.spiel.ladung, this.offen);
      this.merken(`Geladen: ${this.geladen} ${this.spiel.ware}`);
      out.push({ art: 'geladen', anzahl: this.geladen });
    }
    return out;
  }

  private stoss(v: Pick<VehicleState, 'speed'>, beruehrt: boolean, out: KurierMeldung[]): void {
    // Nur ein neuer Aufprall mit Tempo zählt, nicht das Entlangschieben an einer Wand.
    if (beruehrt && !this.beruehrtVorher && this.tempoVorher >= REMPLER_TEMPO && this.zeit - this.letzterRempler >= REMPLER_PAUSE_S) {
      this.letzterRempler = this.zeit;
      this.rempler++;
      const abzug = Math.min(this.spiel.abzug, this.trinkgeld);
      this.trinkgeld -= abzug;
      this.merken(abzug > 0 ? `Rempler! −${abzug} €` : 'Rempler! Vorsicht mit der Ware.');
      out.push({ art: 'rempler', abzug });
    }
    this.beruehrtVorher = beruehrt;
    this.tempoVorher = Math.abs(v.speed);
  }

  private liefern(index: number, l: Lieferung, out: KurierMeldung[]): void {
    const stufe = puenktlichkeit(l, this.zeit);
    const euro = TRINKGELD[stufe];
    this.geliefert.add(index);
    this.lieferzeiten[index] = this.zeit;
    this.geladen--;
    this.trinkgeld += euro;
    this.merken(`${l.name}: +${euro} € ${['Pünktlich!', 'Etwas spät.', 'Sehr spät.'][stufe]}`);
    out.push({ art: 'geliefert', name: l.name, euro, stufe, offen: this.offen });
    if (this.offen === 0) {
      this.fertig = true;
      out.push({ art: 'ziel', trinkgeld: this.trinkgeld, zeit: this.zeit, medaille: kurierMedaille(this.spiel, this.trinkgeld) });
    } else if (this.geladen === 0) out.push({ art: 'leer' });
  }

  private merken(text: string): void {
    this.hinweis = { text, seit: this.zeit };
  }
}

/** Kurierfahrt als Belohnungsspiel (Schnittstelle aller eigenen Spielarten, BS-2). */
export function kurierfahrt(k: KurierSpiel): EigenesSpiel {
  const [gold, silber, bronze] = k.trinkgeld;
  const [puenktlich, spaet, sehrSpaet] = TRINKGELD;
  return {
    ...k,
    art: 'eigen',
    startText: 'Halte bei den bunten Adressen an. Die Reihenfolge bestimmst du.',
    regeln: [
      `${k.lieferungen.length} Lieferungen, ${k.ladung >= k.lieferungen.length ? 'alles passt auf einmal ins Fahrzeug' : `höchstens ${k.ladung} auf einmal`}`,
      `Trinkgeld je Lieferung: pünktlich ${puenktlich} €, etwas spät ${spaet} €, sehr spät ${sehrSpaet} €`,
      `Jeder Rempler kostet ${k.abzug} €`,
      `Gold ab ${gold} €, Silber ab ${silber} €, Bronze ab ${bronze} €`,
    ],
    bestwert: { besser: 'gross', text: (w) => `${w} € Trinkgeld` },
    neuerLauf: () => new KurierLauf(k),
  };
}
