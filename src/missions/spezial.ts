// Spezialmissionen (SP-6, SPIELSYSTEM.md 7, S-E5, S-E6): feste Folge von Schritten in der Welt. Der Motor ist unabhängig
// von Phaser und DOM: Die Szene meldet die Position, das HUD startet Aufgabenschritte im gewohnten Aufgabenoverlay.
// Nichts wird gespeichert (N87): Ein Abbruch oder Neuladen beginnt die Mission von vorn.
import type { TeacherId } from '../progress/model';
import type { MissionDefinition, RecipeEntry } from './types';
import { Missionsziele, type MissionsZiel } from './ziele';

export type SchrittArt = 'liefern' | 'suchen' | 'erkunden' | 'raetsel' | 'mathematik';

/** Ein Punkt in der Welt: Kartenort (`ort`), Lehrkraft (`lehrkraft`) oder feste Koordinate. */
export type Ortsangabe = { readonly ort: string } | { readonly lehrkraft: true } | { readonly x: number; readonly y: number };

export interface SpezialSchritt {
  readonly id: string;
  readonly art: SchrittArt;
  /** Auftrag in einem Satz, z. B. „Hol die Lieferliste beim Kiosk ab.“ */
  readonly auftrag: string;
  /** Kurzer Name des Ziels für Marken und Bildschirmleser. */
  readonly zielName: string;
  readonly ziel: Ortsangabe;
  /** Nur `liefern`: Abholort; danach führt der Schritt zum Ziel. */
  readonly abholen?: Ortsangabe;
  readonly abholName?: string;
  /** Nur `suchen`: Name des Gegenstands, der am Ziel liegt und beim Hinkommen gefunden wird. */
  readonly gegenstand?: string;
  /** Nur `raetsel` und `mathematik`: Aufgaben der Stufe 1. */
  readonly aufgaben?: { readonly pool: readonly RecipeEntry[]; readonly anzahl: number };
}

export interface Spezialmission {
  readonly id: string;
  readonly lehrkraft: TeacherId;
  readonly titel: string;
  /** Satz der Lehrkraft beim Angebot. */
  readonly einleitung: string;
  /** Satz beim Abschluss. */
  readonly abschluss: string;
  readonly schritte: readonly SpezialSchritt[];
  /** Erst nach fachlicher Abnahme durch den Game Director angeboten (wie Rezepte, M-E5). */
  readonly offered: boolean;
}

/** Umkreis, in dem ein Ziel als erreicht gilt (zu Fuß oder im Auto). */
export const ZIEL_RADIUS = 56;
/** Suchkreis auf Minimap und Karte (S-E5). */
export const SUCH_RADIUS = 200;

export interface Punkt {
  readonly x: number;
  readonly y: number;
}

/** Löst eine Ortsangabe auf; null, wenn der Ort fehlt. */
export type OrtsAufloeser = (angabe: Ortsangabe, lehrkraft: TeacherId) => Punkt | null;

export type SpezialMeldung =
  | { readonly art: 'start'; readonly mission: Spezialmission }
  | { readonly art: 'schritt'; readonly mission: Spezialmission; readonly index: number; readonly text: string }
  | { readonly art: 'abgeholt'; readonly mission: Spezialmission; readonly text: string }
  | { readonly art: 'gefunden'; readonly mission: Spezialmission; readonly text: string }
  | { readonly art: 'aufgaben'; readonly mission: Spezialmission; readonly definition: MissionDefinition; readonly providerId: string }
  | { readonly art: 'abgeschlossen'; readonly mission: Spezialmission }
  | { readonly art: 'abgebrochen'; readonly mission: Spezialmission };

interface Lauf {
  readonly mission: Spezialmission;
  index: number;
  /** `liefern`: erst abholen, dann abgeben. */
  abgeholt: boolean;
  /** Position im Zielumkreis beim letzten Aufruf (Aufgaben starten nur beim Hineinkommen, nicht dauernd). */
  imZiel: boolean;
  /** Aufgabenoverlay für den aktuellen Schritt läuft. */
  aufgabenLaufen: boolean;
}

/** Versatz des Suchkreises gegenüber dem Fundort: fest je Schritt, damit der Gegenstand nicht in der Mitte liegt. */
export function suchVersatz(schrittId: string): Punkt {
  let h = 0;
  for (const c of schrittId) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const winkel = ((h % 360) * Math.PI) / 180;
  const abstand = SUCH_RADIUS * 0.45;
  return { x: Math.round(Math.cos(winkel) * abstand), y: Math.round(Math.sin(winkel) * abstand) };
}

/** Anbieter-ID der Aufgabenschritte (für den MissionController). */
export const spezialAnbieter = (missionId: string): string => `spezial:${missionId}`;

export class SpezialMotor {
  readonly ziele = new Missionsziele();
  private lauf: Lauf | null = null;
  private readonly hoerer = new Set<(m: SpezialMeldung) => void>();

  constructor(
    private readonly katalog: readonly Spezialmission[],
    private readonly aufloesen: OrtsAufloeser,
  ) {}

  /** Angebotene Spezialmission der Lehrkraft (höchstens eine). */
  angebot(lehrkraft: string): Spezialmission | null {
    return this.katalog.find((m) => m.lehrkraft === lehrkraft && m.offered) ?? null;
  }

  get aktiv(): Spezialmission | null {
    return this.lauf?.mission ?? null;
  }

  get schrittIndex(): number {
    return this.lauf?.index ?? -1;
  }

  /** Aktueller Auftragstext (für Menü und Dialog) oder null. */
  get aktuellerAuftrag(): string | null {
    const l = this.lauf;
    if (!l) return null;
    const s = l.mission.schritte[l.index]!;
    return this.auftragText(s, l.abgeholt);
  }

  get gegenstaende(): readonly (Punkt & { readonly name: string })[] {
    const l = this.lauf;
    if (!l) return [];
    const s = l.mission.schritte[l.index]!;
    if (s.art !== 'suchen') return [];
    const p = this.aufloesen(s.ziel, l.mission.lehrkraft);
    return p ? [{ ...p, name: s.gegenstand ?? 'Gegenstand' }] : [];
  }

  onMeldung(h: (m: SpezialMeldung) => void): () => void {
    this.hoerer.add(h);
    return () => this.hoerer.delete(h);
  }

  starten(mission: Spezialmission): boolean {
    if (this.lauf || mission.schritte.length === 0) return false;
    this.lauf = { mission, index: 0, abgeholt: false, imZiel: false, aufgabenLaufen: false };
    this.melden({ art: 'start', mission });
    this.schrittBeginnen();
    return true;
  }

  abbrechen(): void {
    const l = this.lauf;
    if (!l) return;
    this.lauf = null;
    this.ziele.leeren();
    this.melden({ art: 'abgebrochen', mission: l.mission });
  }

  /**
   * Position der Figur (je Bild, nur wenn die Welt läuft und keine Aufgabenfolge offen ist, Missionszustand `idle`). Erreicht sie das aktuelle
   * Ziel, geht der Schritt weiter oder die Aufgaben starten.
   */
  update(x: number, y: number): void {
    const l = this.lauf;
    if (!l) return;
    // Aufgerufen wird nur ohne laufende Aufgabenfolge: Steht der Schritt noch auf „Aufgaben laufen“, wurden sie
    // abgebrochen. Neu gestartet wird erst beim nächsten Hineinkommen (`imZiel` bleibt gesetzt).
    if (l.aufgabenLaufen) {
      l.aufgabenLaufen = false;
      return;
    }
    const s = l.mission.schritte[l.index]!;
    const ziel = this.aufloesen(s.art === 'liefern' && !l.abgeholt ? (s.abholen ?? s.ziel) : s.ziel, l.mission.lehrkraft);
    if (!ziel) return;
    const drin = Math.hypot(ziel.x - x, ziel.y - y) <= ZIEL_RADIUS;
    const neu = drin && !l.imZiel;
    l.imZiel = drin;
    if (!neu) return;
    if (s.art === 'liefern' && !l.abgeholt) {
      l.abgeholt = true;
      l.imZiel = false;
      this.melden({ art: 'abgeholt', mission: l.mission, text: this.auftragText(s, true) });
      this.zieleSetzen();
      return;
    }
    if (s.art === 'suchen') this.melden({ art: 'gefunden', mission: l.mission, text: `Gefunden: ${s.gegenstand ?? 'Gegenstand'}` });
    if (s.aufgaben) {
      l.aufgabenLaufen = true;
      this.melden({ art: 'aufgaben', mission: l.mission, providerId: spezialAnbieter(l.mission.id), definition: this.definition(l.mission, s) });
      return;
    }
    this.weiter();
  }

  /** Das HUD konnte die Aufgaben nicht öffnen oder sie wurden abgebrochen: beim nächsten Hineinkommen erneut. */
  aufgabenNichtErledigt(): void {
    const l = this.lauf;
    if (!l) return;
    l.aufgabenLaufen = false;
  }

  /** Aufgabenfolge des aktuellen Schritts vollständig bearbeitet (Zustand `completed`). */
  aufgabenErledigt(): void {
    const l = this.lauf;
    if (!l || !l.aufgabenLaufen) return;
    l.aufgabenLaufen = false;
    this.weiter();
  }

  private weiter(): void {
    const l = this.lauf!;
    if (l.index + 1 >= l.mission.schritte.length) {
      this.lauf = null;
      this.ziele.leeren();
      this.melden({ art: 'abgeschlossen', mission: l.mission });
      return;
    }
    l.index++;
    l.abgeholt = false;
    l.imZiel = false;
    this.schrittBeginnen();
  }

  private schrittBeginnen(): void {
    const l = this.lauf!;
    this.zieleSetzen();
    this.melden({ art: 'schritt', mission: l.mission, index: l.index, text: this.auftragText(l.mission.schritte[l.index]!, false) });
  }

  private auftragText(s: SpezialSchritt, abgeholt: boolean): string {
    if (s.art === 'liefern' && abgeholt) return `Bring es jetzt zu: ${s.zielName}.`;
    return s.auftrag;
  }

  private zieleSetzen(): void {
    const l = this.lauf!;
    const s = l.mission.schritte[l.index]!;
    const liste: MissionsZiel[] = [];
    if (s.art === 'liefern' && !l.abgeholt) {
      const p = this.aufloesen(s.abholen ?? s.ziel, l.mission.lehrkraft);
      if (p) liste.push({ id: `${s.id}-abholen`, art: 'abholen', x: p.x, y: p.y, titel: `Abholen: ${s.abholName ?? s.zielName}` });
    } else {
      const p = this.aufloesen(s.ziel, l.mission.lehrkraft);
      if (p && s.art === 'suchen') {
        const v = suchVersatz(s.id);
        liste.push({ id: s.id, art: 'suchen', x: p.x + v.x, y: p.y + v.y, radius: SUCH_RADIUS, titel: `Suchen: ${s.gegenstand ?? s.zielName}` });
      } else if (p) {
        const art = s.art === 'liefern' ? 'abgeben' : s.art === 'raetsel' ? 'raetsel' : 'erkunden';
        liste.push({ id: s.id, art, x: p.x, y: p.y, titel: s.zielName });
      }
    }
    this.ziele.setzen(liste);
  }

  private definition(m: Spezialmission, s: SpezialSchritt): MissionDefinition {
    const a = s.aufgaben!;
    return {
      id: `${m.id}:${s.id}`,
      type: 'math_challenge',
      providerId: spezialAnbieter(m.id),
      topicId: null,
      title: `${m.titel}: ${s.zielName}`,
      description: s.auftrag,
      stage: 1,
      pool: a.pool,
      distinctGenerators: false,
      offered: false,
      awardsStar: false,
      zweck: 'spezial',
      taskCount: a.anzahl,
    };
  }

  private melden(m: SpezialMeldung): void {
    for (const h of [...this.hoerer]) h(m);
  }
}
