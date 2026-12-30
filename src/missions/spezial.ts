// Spezialmissionen (SP-6, docs/spiel/SPIELSYSTEM.md 7, S-E5, S-E6): feste Folge von Schritten in der Welt. Der Motor ist unabhängig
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

/**
 * SG-1: Szene aus einer oder mehreren Gesprächszeilen nacheinander (z. B. zwei Personen im Wechsel). Jede Zeile erscheint als
 * eigener Dialog mit „Weiter“.
 */
export type Szene = Gespraech | readonly Gespraech[];

/** Zeilen einer Szene als Liste. */
export function szenenZeilen(s: Szene | undefined): readonly Gespraech[] {
  if (!s) return [];
  return Array.isArray(s) ? (s as readonly Gespraech[]) : [s as Gespraech];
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
  readonly gespraech?: Szene;
  /** Nur `liefern`: Zwischendialog beim Abholen. */
  readonly abholGespraech?: Szene;
}

export interface Spezialmission {
  readonly id: string;
  readonly lehrkraft: TeacherId;
  /** GE-1: Kennung einer weiteren Geschichte (`WELT_GESCHICHTEN`). Fehlt = Spezialmission der Lehrkraft. */
  readonly geschichte?: string;
  readonly titel: string;
  /** Satz der Lehrkraft beim Angebot. */
  readonly einleitung: string;
  /** Satz beim Abschluss (Einblendung nach dem Finale). */
  readonly abschluss: string;
  /**
   * SG-1: Schlussszene nach dem letzten Schritt, bevor die Mission als abgeschlossen gilt (Auflösung der Geschichte). Sie
   * erscheint, sobald die Welt wieder läuft (nach der Ergebnisübersicht der letzten Aufgaben).
   */
  readonly finale?: Szene;
  /** SG-1: Rückblick im Abenteuerbuch nach dem Abschluss (zwei bis drei Sätze, was geschah). */
  readonly rueckblick?: string;
  readonly schritte: readonly SpezialSchritt[];
  /** Erst nach fachlicher Abnahme durch den Game Director angeboten (wie Rezepte, M-E5). */
  readonly offered: boolean;
}

/** GE-1: Bezeichnung für Anzeigen. */
export const missionsArt = (m: Spezialmission): string => (m.geschichte ? 'Geschichte' : 'Spezialmission');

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
  /** P2: Name des Gebäudes, z. B. „Umspannwerk“. */
  readonly raumName?: string;
  readonly karte?: Punkt;
}

/** Was der Schrittmotor von einem Innenraum braucht (Ausschnitt aus `Interior`). */
export interface RaumAusschnitt {
  readonly id: string;
  readonly label?: string;
  readonly people: readonly { readonly provider: { readonly id: string; readonly x: number; readonly y: number } }[];
  readonly doors: readonly { readonly outside: Punkt }[];
}

/** Zielpunkt bei einer Person in einem Innenraum; Marke auf der Karte vor der ersten Außentür. */
export function raumZielpunkt(raeume: readonly RaumAusschnitt[], npc: string): Zielpunkt | null {
  for (const r of raeume) {
    const p = r.people.find((q) => q.provider.id === npc)?.provider;
    if (!p) continue;
    const karte = r.doors[0]?.outside;
    return { x: p.x, y: p.y, raum: r.id, ...(r.label ? { raumName: r.label } : {}), ...(karte ? { karte: { x: karte.x, y: karte.y } } : {}) };
  }
  return null;
}

/** Nennt der Text das Gebäude? Jedes Wort des Namens muss vorkommen, auch gebeugt („in der Alten Werkstatt“); „Stadionwartin“ zählt nicht als „Stadion“. */
export function nenntGebaeude(text: string, gebaeude: string): boolean {
  return gebaeude.split(/[^\p{L}\p{N}]+/u).filter(Boolean).every((w) => new RegExp(`(?<![\\p{L}\\p{N}])${w}(?:s|es|n|en|r|m)?(?![\\p{L}\\p{N}])`, 'iu').test(text));
}

/** P2 (E2): Auftragstext mit dem Gebäude, in dem das Ziel liegt; nennt der Text es schon, bleibt er unverändert. */
export function mitGebaeude(text: string, gebaeude: string | undefined): string {
  return !gebaeude || nenntGebaeude(text, gebaeude) ? text : `${text} Ort: ${gebaeude}.`;
}

/** Löst eine Ortsangabe auf; null, wenn der Ort fehlt. */
export type OrtsAufloeser = (angabe: Ortsangabe, lehrkraft: TeacherId) => Zielpunkt | null;

export type SpezialMeldung =
  | { readonly art: 'start'; readonly mission: Spezialmission }
  | { readonly art: 'schritt'; readonly mission: Spezialmission; readonly index: number; readonly text: string }
  | { readonly art: 'abgeholt'; readonly mission: Spezialmission; readonly text: string }
  | { readonly art: 'gefunden'; readonly mission: Spezialmission; readonly text: string }
  | { readonly art: 'gespraech'; readonly mission: Spezialmission; readonly gespraech: Gespraech; readonly finale?: boolean }
  | { readonly art: 'aufgaben'; readonly mission: Spezialmission; readonly definition: MissionDefinition; readonly providerId: string }
  /** MB-1: Aufgaben des Schritts abgebrochen; sie starten beim nächsten Hineinkommen erneut. */
  | { readonly art: 'aufgaben_abgebrochen'; readonly mission: Spezialmission }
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
  gespraechOffen: 'abholen' | 'ziel' | 'finale' | null;
  /** Zeile der offenen Szene. */
  zeile: number;
  /** SG-1: Alle Schritte erledigt, das Finale erscheint beim nächsten `update` (Welt läuft wieder). */
  finaleFaellig: boolean;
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
    return this.katalog.find((m) => m.lehrkraft === lehrkraft && m.offered && !m.geschichte) ?? null;
  }

  /** GE-1: Angebot im Dialog – nach abgeschlossener Spezialmission die weitere Geschichte der Lehrkraft, falls es eine gibt. */
  dialogAngebot(lehrkraft: string, spezialErledigt: boolean): Spezialmission | null {
    const weitere = spezialErledigt ? this.katalog.find((m) => m.lehrkraft === lehrkraft && m.offered && m.geschichte) : undefined;
    return weitere ?? this.angebot(lehrkraft);
  }

  get aktiv(): Spezialmission | null {
    return this.lauf?.mission ?? null;
  }

  get schrittIndex(): number {
    return this.lauf?.index ?? -1;
  }

  /** SG-1: Alle Schritte erledigt, das Finale steht aus oder läuft (keine Zielmarken mehr). */
  get imFinale(): boolean {
    const l = this.lauf;
    return !!l && (l.finaleFaellig || l.gespraechOffen === 'finale');
  }

  /** Aktueller Auftragstext (für Menü und Dialog) oder null. */
  get aktuellerAuftrag(): string | null {
    const l = this.lauf;
    if (!l) return null;
    if (this.imFinale) return 'Geschafft! Gleich erfährst du, wie die Geschichte ausgeht.';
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
    if (!l || this.imFinale) return null;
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
    if (!l || this.imFinale) return null;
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
    if (!l || this.imFinale) return [];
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
    this.lauf = { mission, index: 0, abgeholt: false, imZiel: false, aufgabenLaufen: false, gespraechOffen: null, zeile: 0, finaleFaellig: false, gespraechGezeigt: false };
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
      this.melden({ art: 'aufgaben_abgebrochen', mission: l.mission });
      return;
    }
    if (l.gespraechOffen) return;
    if (l.finaleFaellig) {
      l.finaleFaellig = false;
      this.szeneOeffnen('finale');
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
      if (szenenZeilen(s.abholGespraech).length) {
        this.szeneOeffnen('abholen');
        return;
      }
      this.abholen();
      return;
    }
    if (s.art === 'suchen') this.melden({ art: 'gefunden', mission: l.mission, text: `Gefunden: ${s.gegenstand ?? 'Gegenstand'}` });
    if (szenenZeilen(s.gespraech).length && !l.gespraechGezeigt) {
      l.gespraechGezeigt = true;
      this.szeneOeffnen('ziel');
      return;
    }
    this.zielErreicht();
  }

  /**
   * Das HUD hat eine Gesprächszeile geschlossen: nächste Zeile der Szene, sonst Abholen bzw. Aufgaben, nächster Schritt
   * oder (nach dem Finale) Abschluss.
   */
  gespraechGelesen(): void {
    const l = this.lauf;
    if (!l || !l.gespraechOffen) return;
    const wo = l.gespraechOffen;
    const zeilen = this.szene(l, wo);
    if (l.zeile + 1 < zeilen.length) {
      l.zeile++;
      this.melden({ art: 'gespraech', mission: l.mission, gespraech: zeilen[l.zeile]!, ...(wo === 'finale' ? { finale: true } : {}) });
      return;
    }
    l.gespraechOffen = null;
    l.zeile = 0;
    if (wo === 'abholen') this.abholen();
    else if (wo === 'finale') this.abschliessen();
    else this.zielErreicht();
  }

  /** Offene Gesprächszeile des laufenden Schritts (oder des Finales) oder null. */
  get offenesGespraech(): Gespraech | null {
    const l = this.lauf;
    if (!l?.gespraechOffen) return null;
    return this.szene(l, l.gespraechOffen)[l.zeile] ?? null;
  }

  private szene(l: Lauf, wo: 'abholen' | 'ziel' | 'finale'): readonly Gespraech[] {
    if (wo === 'finale') return szenenZeilen(l.mission.finale);
    const s = l.mission.schritte[l.index]!;
    return szenenZeilen(wo === 'abholen' ? s.abholGespraech : s.gespraech);
  }

  private szeneOeffnen(wo: 'abholen' | 'ziel' | 'finale'): void {
    const l = this.lauf!;
    const zeilen = this.szene(l, wo);
    l.gespraechOffen = wo;
    l.zeile = 0;
    this.melden({ art: 'gespraech', mission: l.mission, gespraech: zeilen[0]!, ...(wo === 'finale' ? { finale: true } : {}) });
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
      this.ziele.leeren();
      // SG-1: Finale erst, wenn die Welt wieder läuft (nicht über der Ergebnisübersicht der letzten Aufgaben).
      if (szenenZeilen(l.mission.finale).length) l.finaleFaellig = true;
      else this.abschliessen();
      return;
    }
    l.index++;
    l.abgeholt = false;
    l.imZiel = false;
    l.gespraechOffen = null;
    l.zeile = 0;
    l.gespraechGezeigt = false;
    this.schrittBeginnen();
  }

  private abschliessen(): void {
    const l = this.lauf!;
    this.lauf = null;
    this.ziele.leeren();
    this.melden({ art: 'abgeschlossen', mission: l.mission });
  }

  private schrittBeginnen(): void {
    const l = this.lauf!;
    this.zieleSetzen();
    this.melden({ art: 'schritt', mission: l.mission, index: l.index, text: this.auftragText(l.mission.schritte[l.index]!, false) });
  }

  private auftragText(s: SpezialSchritt, abgeholt: boolean): string {
    const bringen = s.art === 'liefern' && abgeholt;
    const ort = this.aufloesen(s.art === 'liefern' && !abgeholt ? (s.abholen ?? s.ziel) : s.ziel, this.lauf!.mission.lehrkraft);
    return mitGebaeude(bringen ? `Bring es jetzt zu: ${s.zielName}.` : s.auftrag, ort?.raumName);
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
