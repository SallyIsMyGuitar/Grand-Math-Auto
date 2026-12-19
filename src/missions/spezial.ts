// Spezialmissionen (SP-6, SPIELSYSTEM.md 7, S-E5, S-E6): feste Folge von Schritten in der Welt. Der Motor ist unabhängig
// von Phaser und DOM: Die Szene meldet die Position, das HUD startet Aufgabenschritte im gewohnten Aufgabenoverlay.
// Nichts wird gespeichert (N87): Ein Abbruch oder Neuladen beginnt die Mission von vorn.
import type { TeacherId } from '../progress/model';
import type { MissionDefinition, RecipeEntry } from './types';
import { Missionsziele, type MissionsZiel } from './ziele';

export type SchrittArt = 'liefern' | 'suchen' | 'erkunden' | 'raetsel' | 'mathematik';

/**
 * Ein Punkt in der Welt: Kartenort (`ort`), Lehrkraft (`lehrkraft`), feste Koordinate oder Person in einem Innenraum (`npc`,
 * Personen-ID aus dem Gebäudekatalog). Ziele in Räumen hängen damit nicht von Einrichtung oder Ausrichtung des Raums ab.
 */
export type Ortsangabe =
  | { readonly ort: string }
  | { readonly lehrkraft: true }
  | { readonly x: number; readonly y: number }
  | { readonly npc: string };

/** Kurzer Text einer Person, der beim Erreichen eines Ziels erscheint (Zwischendialog). */
export interface Gespraech {
  /** Name der sprechenden Person, z. B. „Herr Ziffer“ oder „Lagerist Herr Palette“. */
  readonly sprecher: string;
  readonly text: string;
}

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
  /** Zwischendialog beim Erreichen des Ziels (bei `liefern` beim Abgeben); erst danach starten die Aufgaben. */
  readonly gespraech?: Gespraech;
  /** Nur `liefern`: Zwischendialog beim Abholen. */
  readonly abholGespraech?: Gespraech;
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

/**
 * Aufgelöster Zielpunkt. Liegt er in einem Innenraum, nennt `raum` dessen ID und `karte` den Punkt vor der Außentür: Dort
 * stehen die Marken auf Minimap und Entdeckerkarte, erreicht wird das Ziel aber erst im Raum.
 */
export interface Zielpunkt extends Punkt {
  readonly raum?: string;
  readonly karte?: Punkt;
}

/** Was der Schrittmotor von einem Innenraum braucht (Ausschnitt aus `Interior`). */
export interface RaumAusschnitt {
  readonly id: string;
  readonly people: readonly { readonly provider: { readonly id: string; readonly x: number; readonly y: number } }[];
  readonly doors: readonly { readonly outside: Punkt }[];
}

/** Zielpunkt bei einer Person in einem Innenraum; Marke auf der Karte vor der ersten Außentür. */
export function raumZielpunkt(raeume: readonly RaumAusschnitt[], npc: string): Zielpunkt | null {
  for (const r of raeume) {
    const p = r.people.find((q) => q.provider.id === npc)?.provider;
    if (!p) continue;
    const karte = r.doors[0]?.outside;
    return { x: p.x, y: p.y, raum: r.id, ...(karte ? { karte: { x: karte.x, y: karte.y } } : {}) };
  }
  return null;
}

/** Löst eine Ortsangabe auf; null, wenn der Ort fehlt. */
export type OrtsAufloeser = (angabe: Ortsangabe, lehrkraft: TeacherId) => Zielpunkt | null;

export type SpezialMeldung =
  | { readonly art: 'start'; readonly mission: Spezialmission }
  | { readonly art: 'schritt'; readonly mission: Spezialmission; readonly index: number; readonly text: string }
  | { readonly art: 'abgeholt'; readonly mission: Spezialmission; readonly text: string }
  | { readonly art: 'gefunden'; readonly mission: Spezialmission; readonly text: string }
  | { readonly art: 'gespraech'; readonly mission: Spezialmission; readonly gespraech: Gespraech }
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
  /** Ein Zwischendialog ist offen; der Schritt geht erst mit `gespraechGelesen()` weiter. */
  gespraechOffen: 'abholen' | 'ziel' | null;
  /** Zwischendialog des Ziels schon gezeigt (nach abgebrochenen Aufgaben nicht noch einmal). */
  gespraechGezeigt: boolean;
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

  /** Raum, den der aktuelle Schritt betreten lässt (Ziel oder Abholort in einem Innenraum), sonst null. */
  get zielRaeume(): readonly string[] {
    const l = this.lauf;
    if (!l) return [];
    const s = l.mission.schritte[l.index]!;
    const out: string[] = [];
    for (const a of [s.abholen, s.ziel]) {
      const p = a ? this.aufloesen(a, l.mission.lehrkraft) : null;
      if (p?.raum) out.push(p.raum);
    }
    return out;
  }

  /** Genauer Punkt des aktuellen Ziels (für die Marke in der Welt), sonst null. Suchziele bleiben verborgen. */
  get zielpunkt(): Zielpunkt | null {
    const l = this.lauf;
    if (!l) return null;
    const s = l.mission.schritte[l.index]!;
    if (s.art === 'suchen') return null;
    return this.aufloesen(s.art === 'liefern' && !l.abgeholt ? (s.abholen ?? s.ziel) : s.ziel, l.mission.lehrkraft);
  }

  /**
   * ZW-E1: Ziel für das Navi. Wie `zielpunkt`, aber auch für Suchschritte: im Freien die Mitte des Suchkreises mit Radius
   * (der genaue Fundort bleibt verborgen), im Innenraum die Person.
   */
  get naviZiel(): { readonly x: number; readonly y: number; readonly raum?: string; readonly suchRadius?: number } | null {
    const l = this.lauf;
    if (!l) return null;
    const s = l.mission.schritte[l.index]!;
    if (s.art !== 'suchen') {
      const z = this.zielpunkt;
      return z ? { x: z.x, y: z.y, ...(z.raum ? { raum: z.raum } : {}) } : null;
    }
    const p = this.aufloesen(s.ziel, l.mission.lehrkraft);
    if (!p) return null;
    if (p.raum) return { x: p.x, y: p.y, raum: p.raum };
    const v = suchVersatz(s.id);
    return { x: p.x + v.x, y: p.y + v.y, suchRadius: SUCH_RADIUS };
  }

  get gegenstaende(): readonly (Punkt & { readonly name: string })[] {
    const l = this.lauf;
    if (!l) return [];
    const s = l.mission.schritte[l.index]!;
    if (s.art !== 'suchen') return [];
    const p = this.aufloesen(s.ziel, l.mission.lehrkraft);
    // Im Innenraum liegt der Gegenstand neben der Person, die ihn hat.
    if (p?.raum) return [{ x: p.x + 20, y: p.y + 6, name: s.gegenstand ?? 'Gegenstand' }];
    return p ? [{ ...p, name: s.gegenstand ?? 'Gegenstand' }] : [];
  }

  onMeldung(h: (m: SpezialMeldung) => void): () => void {
    this.hoerer.add(h);
    return () => this.hoerer.delete(h);
  }

  starten(mission: Spezialmission): boolean {
    if (this.lauf || mission.schritte.length === 0) return false;
    this.lauf = { mission, index: 0, abgeholt: false, imZiel: false, aufgabenLaufen: false, gespraechOffen: null, gespraechGezeigt: false };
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
    if (l.gespraechOffen) return;
    const s = l.mission.schritte[l.index]!;
    const ziel = this.aufloesen(s.art === 'liefern' && !l.abgeholt ? (s.abholen ?? s.ziel) : s.ziel, l.mission.lehrkraft);
    if (!ziel) return;
    const drin = Math.hypot(ziel.x - x, ziel.y - y) <= ZIEL_RADIUS;
    const neu = drin && !l.imZiel;
    l.imZiel = drin;
    if (!neu) return;
    if (s.art === 'liefern' && !l.abgeholt) {
      if (s.abholGespraech) {
        l.gespraechOffen = 'abholen';
        this.melden({ art: 'gespraech', mission: l.mission, gespraech: s.abholGespraech });
        return;
      }
      this.abholen();
      return;
    }
    if (s.art === 'suchen') this.melden({ art: 'gefunden', mission: l.mission, text: `Gefunden: ${s.gegenstand ?? 'Gegenstand'}` });
    if (s.gespraech && !l.gespraechGezeigt) {
      l.gespraechOffen = 'ziel';
      l.gespraechGezeigt = true;
      this.melden({ art: 'gespraech', mission: l.mission, gespraech: s.gespraech });
      return;
    }
    this.zielErreicht();
  }

  /** Das HUD hat den Zwischendialog geschlossen: Abholen bzw. Aufgaben oder nächster Schritt. */
  gespraechGelesen(): void {
    const l = this.lauf;
    if (!l || !l.gespraechOffen) return;
    const wo = l.gespraechOffen;
    l.gespraechOffen = null;
    if (wo === 'abholen') this.abholen();
    else this.zielErreicht();
  }

  /** Offener Zwischendialog des laufenden Schritts oder null. */
  get offenesGespraech(): Gespraech | null {
    const l = this.lauf;
    if (!l?.gespraechOffen) return null;
    const s = l.mission.schritte[l.index]!;
    return (l.gespraechOffen === 'abholen' ? s.abholGespraech : s.gespraech) ?? null;
  }

  private abholen(): void {
    const l = this.lauf!;
    const s = l.mission.schritte[l.index]!;
    l.abgeholt = true;
    l.imZiel = false;
    this.melden({ art: 'abgeholt', mission: l.mission, text: this.auftragText(s, true) });
    this.zieleSetzen();
  }

  private zielErreicht(): void {
    const l = this.lauf!;
    const s = l.mission.schritte[l.index]!;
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
    l.gespraechOffen = null;
    l.gespraechGezeigt = false;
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
      const k = p ? (p.karte ?? p) : null;
      if (k) liste.push({ id: `${s.id}-abholen`, art: 'abholen', x: k.x, y: k.y, titel: `Abholen: ${s.abholName ?? s.zielName}` });
    } else {
      const ziel = this.aufloesen(s.ziel, l.mission.lehrkraft);
      // Ziele in Innenräumen: Marke vor der Außentür, ohne Suchkreis (der Raum ist klein genug).
      const p = ziel?.karte ?? ziel;
      if (p && s.art === 'suchen' && !ziel?.karte) {
        const v = suchVersatz(s.id);
        liste.push({ id: s.id, art: 'suchen', x: p.x + v.x, y: p.y + v.y, radius: SUCH_RADIUS, titel: `Suchen: ${s.gegenstand ?? s.zielName}` });
      } else if (p) {
        const art = s.art === 'liefern' ? 'abgeben' : s.art === 'raetsel' ? 'raetsel' : s.art === 'suchen' ? 'suchen' : 'erkunden';
        liste.push({ id: s.id, art, x: p.x, y: p.y, titel: s.art === 'suchen' ? `Suchen: ${s.gegenstand ?? s.zielName}` : s.zielName });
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
