// Spielt eine Welt über die Oberfläche. Gelesen wird der Zustand über `window.__gma`; Teleports und gelaufene Wege zählt das
// Protokoll. Richtige Antworten stammen aus den gestellten Aufgaben, eingegeben werden sie über Tastatur und Schaltflächen.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BrowserContext, Page } from '@playwright/test';
import { PLAYER } from '../../../src/config';
import { GameCore } from '../../../src/game/core';
import { Navi } from '../../../src/game/navi';
import { naviWelt } from '../../../src/game/naviWelt';
import { validateTaskAnswer } from '../../../src/math';
import type { MathTask } from '../../../src/math/types';
import { evaluateMission } from '../../../src/missions/evaluation';
import { XP_REWARD } from '../../../src/missions/balancing';
import { missionRecipes } from '../../../src/missions/definitions';
import { KERN_VARIANTE } from '../../../src/missions/pool';
import { ZIEL_RADIUS, type Spezialmission } from '../../../src/missions/spezial';
import type { ActiveMission, HelpLevel, MissionSize, MissionStage, MissionTask } from '../../../src/missions/types';
import { zugangsAnbieter } from '../../../src/missions/zugang';
import { decodeProgress, encodeProgress, isSpecialPlace, RAETSEL_ORTE, sameProgress, stageUnlocked, WELT_GESCHICHTEN, WELT_LISTEN, type ProgressState } from '../../../src/progress';
import { ALLE_SPEZIALMISSIONEN } from '../../../src/spielverdrahtung';
import { circleOverlapsAny } from '../../../src/world/collision';
import { weltSelection } from '../../../src/world/maps';
import { WELT_IDS, WELT_NAMEN, type WeltId } from '../../../src/world/welten';
import { typedRaw } from '../../unit/overlayTyping';
import { antworten, eingeben } from '../overlay/eingeben';
import { expect } from '../helpers';
import { AUSGABE } from './einstellungen';
import { leeresProtokoll, type MissionsArt, type WeltProtokoll } from './protokoll';

type Punkt = { x: number; y: number };
interface Lage {
  spieler: Punkt;
  raum: string | null;
  dialog: string | null;
  pause: boolean;
  schritte: number;
  overlay: boolean;
  aktiv: string | null;
  schritt: number;
  gespraech: string | null;
  richtung: Punkt | null;
  weglaenge: number | null;
  ziel: (Punkt & { raum?: string }) | null;
  gegenstand: Punkt | null;
}
interface Folge { missionId: string; stufe: number; index: number; aufgaben: MathTask[] }

/** Spielzeit abgelaufen: beendet den laufenden Abschnitt ohne Fehler. */
export class Zeitende extends Error {}

const SEITEN = { Süden: [0, 1], Osten: [1, 0], Westen: [-1, 0], Norden: [0, -1] } as const;
type Seite = keyof typeof SEITEN;
const TASTEN = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as const;
const ADRESSE = '/?verkehr=an&stil=glatt&figur=an&tutorial=an';
const MAX_BILDER_JE_MOTIV = 2;
/** Fehlversuche in Folge, nach denen eine Welt aufgibt. */
const MAX_FEHLER_IN_FOLGE = 5;

/** Was der Spieltest bei einer Aufgabe tut, bevor er sie richtig löst (oder nach der Musterlösung überspringt). */
interface Plan { falsch: boolean; hilfe: HelpLevel }
/** Muster je Auftrag; in jedem bleibt ein Stern möglich. */
const MUSTER: readonly (readonly Plan[])[] = [
  [{ falsch: true, hilfe: 0 }, { falsch: false, hilfe: 1 }, { falsch: false, hilfe: 0 }],
  [{ falsch: false, hilfe: 3 }, { falsch: false, hilfe: 0 }, { falsch: false, hilfe: 2 }],
  [{ falsch: false, hilfe: 0 }, { falsch: false, hilfe: 0 }, { falsch: true, hilfe: 2 }],
];

/** Eine falsche, aber gültige Antwort im Validatorformat; null, wenn keine gefunden wurde. */
export function falscheAntwort(task: MathTask): string | null {
  const richtig = (() => { try { return typedRaw(task); } catch { return ''; } })();
  const e = task.eingabe;
  const kandidaten: string[] = [];
  switch (task.answerType) {
    case 'single_choice': kandidaten.push(...task.choices!.map((c) => c.id)); break;
    case 'number': case 'solution_set': kandidaten.push('98765', '7', '1', '0', '-3'); break;
    case 'fraction': kandidaten.push('987/1', '7/9', '3/4', '1/2', '98765'); break;
    case 'mixed': kandidaten.push('987|1|2', '3|1|4', '5|2|3'); break;
    case 'pair': kandidaten.push('91|92', '7|-8'); break;
    case 'interval': kandidaten.push(']91;92[', '[-7;93]'); break;
    case 'fields': kandidaten.push(richtig.split(';').map(() => '7').join(';'), richtig.split(';').map(() => '98').join(';')); break;
    case 'order': {
      const t = richtig.split(',');
      kandidaten.push([...t].reverse().join(','), [...t.slice(1), t[0]!].join(','));
      break;
    }
    case 'gaps': {
      const t = richtig.split(',');
      if (e?.art === 'luecken') {
        const frei = e.bausteine.map((b) => b.id).filter((id) => !t.includes(id));
        for (const f of frei) kandidaten.push([f, ...t.slice(1)].join(','));
      }
      kandidaten.push([...t].reverse().join(','));
      break;
    }
    case 'grid': {
      const k = task.figure?.kind === 'geo-skizze' ? task.figure.koordinaten : null;
      const p = richtig.split(';').map((s) => s.split('|').map(Number) as [number, number]);
      if (k) for (const d of [1, -1, 2, -2]) if (p.every(([x]) => x + d >= k.xMin && x + d <= k.xMax)) kandidaten.push(p.map(([x, y]) => `${x + d}|${y}`).join(';'));
      break;
    }
  }
  return kandidaten.find((k) => k !== richtig && validateTaskAnswer(k, task).state === 'incorrect') ?? null;
}

export class Spieler {
  readonly protokoll: WeltProtokoll;
  private page!: Page;
  /** Karte ohne Verkehr, nur für Wege und freie Plätze. */
  private readonly karte: GameCore;
  private readonly navi: Navi;
  private readonly gehalten = new Set<string>();
  private sicherung: string | null = null;
  private stand!: ProgressState;
  private bildNr = 0;
  private readonly motive = new Map<string, number>();
  private auftragNr = 0;
  private fehlerInFolge = 0;
  private naechsteSeite = 0;

  constructor(readonly welt: WeltId, private readonly context: BrowserContext, private readonly schluss: number) {
    this.protokoll = leeresProtokoll(welt);
    this.karte = new GameCore(weltSelection(welt)!.load());
    this.navi = new Navi(naviWelt(this.karte));
    this.protokoll.lehrkraefteGesamt = this.lehrkraefte.length;
    this.protokoll.spezialmissionenGesamt = this.lehrkraefte.filter((id) => this.spezialVon(id, false)).length;
    this.protokoll.geschichtenGesamt = WELT_GESCHICHTEN[welt].length;
  }

  get lehrkraefte(): readonly string[] {
    return WELT_LISTEN[this.welt].teachers;
  }
  get abgelaufen(): boolean {
    return Date.now() >= this.schluss;
  }
  /** Zu viele Fehler in Folge: Der Rest der Welt wäre nur Wiederholung desselben Fehlers. */
  get aufgegeben(): boolean {
    return this.fehlerInFolge >= MAX_FEHLER_IN_FOLGE;
  }
  private zeitPruefen(): void {
    if (this.abgelaufen) throw new Zeitende();
  }
  private get minute(): number {
    return Math.round((Date.now() - this.protokoll.start) / 6000) / 10;
  }

  // ---------------------------------------------------------------- Protokoll

  schreiben(): void {
    this.protokoll.ende = Date.now();
    writeFileSync(join(AUSGABE, `welt-${this.welt}.json`), JSON.stringify(this.protokoll, null, 2));
  }

  private hinweis(text: string): void {
    this.protokoll.hinweise.push(`Minute ${this.minute}: ${text}`);
  }

  async bild(motiv: string, immer = false): Promise<string | null> {
    const n = this.motive.get(motiv) ?? 0;
    if (!immer && n >= MAX_BILDER_JE_MOTIV) return null;
    this.motive.set(motiv, n + 1);
    const datei = `bild-${this.welt}-${String(++this.bildNr).padStart(3, '0')}-${motiv}.png`;
    try {
      await this.page.screenshot({ path: join(AUSGABE, datei), timeout: 20_000 });
    } catch {
      return null;
    }
    this.protokoll.bilder.push(datei);
    return datei;
  }

  private async fehler(abschnitt: string, e: unknown): Promise<void> {
    // Playwright-Meldungen enthalten Farbcodes.
    const meldung = (e instanceof Error ? e.message : String(e)).replace(/\u001b\[\d+m/g, '').slice(0, 1200);
    this.protokoll.fehler.push({ minute: this.minute, abschnitt, meldung, bild: await this.bild('fehler', true) });
  }

  /** Führt einen Abschnitt aus. Ein Fehler wird protokolliert; danach geht es in einem neuen Tab mit dem letzten Stand weiter. */
  async abschnitt(name: string, fn: () => Promise<void>): Promise<boolean> {
    if (this.abgelaufen || this.aufgegeben) return false;
    try {
      await fn();
      this.fehlerInFolge = 0;
      return true;
    } catch (e) {
      if (e instanceof Zeitende || this.abgelaufen) {
        this.hinweis(`„${name}“ endete mit der Spielzeit.${e instanceof Zeitende ? '' : ` Letzte Meldung: ${String(e).slice(0, 300)}`}`);
        return false;
      }
      this.fehlerInFolge++;
      await this.fehler(name, e);
      if (this.aufgegeben) this.hinweis(`Welt nach ${MAX_FEHLER_IN_FOLGE} Fehlern in Folge beendet.`);
      else await this.neuerTab().catch((f: unknown) => this.fehler(`${name}: Wiederaufnahme`, f));
      return false;
    } finally {
      this.schreiben();
    }
  }

  // ---------------------------------------------------------------- Seite und Zustand

  private api<T>(name: string, ...args: unknown[]): Promise<T> {
    return this.page.evaluate(([n, a]) => (window as unknown as { __gma: Record<string, (...x: unknown[]) => unknown> }).__gma[n as string]!(...(a as unknown[])), [name, args] as const) as Promise<T>;
  }
  private fortschritt(): Promise<ProgressState> {
    return this.api('fortschritt');
  }
  private lage(): Promise<Lage> {
    return this.page.evaluate(() => {
      const g = (window as unknown as { __gma: any }).__gma;
      const s = g.snapshot();
      const m = g.spezial();
      return {
        spieler: { x: s.player.x, y: s.player.y }, raum: s.interiorId, dialog: s.dialogProviderId, pause: s.paused, schritte: s.simSteps, overlay: s.mission.overlayOpen,
        aktiv: m.aktiv, schritt: m.schritt, gespraech: m.gespraech ? `${m.gespraech.sprecher}: ${m.gespraech.text}` : null,
        richtung: m.navi?.richtung ?? null, weglaenge: m.navi?.weglaenge ?? null, ziel: m.zielpunkt, gegenstand: m.gegenstaende[0] ?? null,
      };
    });
  }
  private t(id: string) {
    return this.page.getByTestId(id);
  }
  private ov(name: string) {
    return this.page.locator(`[data-ov="${name}"]`);
  }
  /** Wartet, bis die Simulation weitergerechnet hat. */
  private async schritte(n: number): Promise<void> {
    const ab = (await this.lage()).schritte;
    await expect.poll(async () => (await this.lage()).schritte, { timeout: 30_000, intervals: [30], message: 'Simulation läuft' }).toBeGreaterThanOrEqual(ab + n);
  }

  private async seiteOeffnen(): Promise<void> {
    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(30_000);
    const melde = (text: string): void => void this.protokoll.konsole.push({ minute: this.minute, text: text.slice(0, 600) });
    this.page.on('pageerror', (e) => melde(`Ausnahme: ${e.message}`));
    this.page.on('crash', () => melde('Seite abgestürzt'));
    this.page.on('console', (m) => {
      if (m.type() === 'error' || /Missionsannahme fehlgeschlagen/.test(m.text())) melde(m.text());
    });
    await this.page.goto(ADRESSE);
    await expect(this.t('weltenauswahl')).toBeVisible({ timeout: 60_000 });
  }

  /** Betritt eine Welt von der Weltenauswahl aus; bei neuem Spiel mit Figurenauswahl, die Einführung wird übersprungen. */
  private async betreten(welt: WeltId): Promise<void> {
    await this.t(`welt-${WELT_IDS.indexOf(welt) + 1}`).click();
    const figur = this.t('figurenauswahl');
    await expect.poll(async () => (await figur.isVisible()) || (await this.laeuft(welt)), { timeout: 90_000, message: `${welt} startet` }).toBe(true);
    if (await figur.isVisible()) {
      await this.t('fa-zufall').click();
      await this.bild('figurenauswahl');
      await this.t('fa-ok').click();
      await expect.poll(() => this.laeuft(welt), { timeout: 90_000, message: `${welt} startet nach der Figurenauswahl` }).toBe(true);
    }
    await expect(this.t('world-label')).toContainText(WELT_NAMEN[welt]);
    // P2: In den Welten 2 bis 4 erscheint kurz nach dem Start die Begrüßung und hält die Welt an.
    const ab = (await this.lage()).schritte;
    await expect.poll(async () => (await this.t('willkommen').isVisible()) || (await this.lage()).schritte >= ab + 60, { timeout: 30_000, intervals: [30], message: 'Simulation läuft' }).toBe(true);
    if (await this.t('willkommen').isVisible()) {
      await this.bild('willkommen');
      await this.t('willkommen-los').click();
      await expect(this.t('willkommen')).toBeHidden();
    }
    if (await this.t('tutorial-ueberspringen').isVisible()) {
      await this.bild('einfuehrung');
      await this.t('tutorial-ueberspringen').click();
      await expect(this.t('tutorial')).toBeHidden();
    }
  }
  private laeuft(welt: WeltId): Promise<boolean> {
    return this.page.evaluate((w) => {
      const g = (window as unknown as { __gma?: any }).__gma;
      if (!g?.isRunning()) return false;
      const s = g.snapshot();
      return s.map.id === w && s.simSteps > 0 && document.querySelector<HTMLElement>('#laden')?.offsetParent == null;
    }, welt);
  }

  /** Neuer Tab wie auf einem anderen Gerät: lädt den letzten Spielstandscode und betritt die Welt. */
  private async neuerTab(): Promise<void> {
    this.gehalten.clear();
    if (this.page && !this.page.isClosed()) {
      const s = await Promise.race([this.fortschritt().catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 5000))]);
      if (s) this.sicherung = encodeProgress(s);
      await this.page.close();
    }
    await this.seiteOeffnen();
    if (this.sicherung) await this.codeLaden(this.sicherung);
    await this.betreten(this.welt);
    this.stand = await this.fortschritt();
  }
  private async codeLaden(code: string): Promise<void> {
    await this.t('wa-laden-knopf').click();
    await this.t('wa-laden-eingabe').fill(code);
    await this.t('wa-laden-ok').click();
    await expect(this.t('wa-laden-status')).toContainText('Spielstand geladen');
  }

  // ---------------------------------------------------------------- Bewegung

  private async tasten(richtung: Punkt | null): Promise<void> {
    const soll = new Set<string>();
    if (richtung) for (const [k, [x, y]] of Object.entries(TASTEN)) if (richtung.x * x + richtung.y * y > 0.38) soll.add(k);
    for (const k of [...this.gehalten]) if (!soll.has(k)) { await this.page.keyboard.up(k); this.gehalten.delete(k); }
    for (const k of soll) if (!this.gehalten.has(k)) { await this.page.keyboard.down(k); this.gehalten.add(k); }
  }

  /** Läuft mit den Pfeiltasten, bis `fertig` gilt. `richtung` null = stehen bleiben. */
  private async laufen(was: string, fertig: (l: Lage) => boolean, richtung: (l: Lage) => Punkt | null): Promise<Lage> {
    let l = await this.lage();
    let anker = { ...l.spieler, raum: l.raum, schritte: l.schritte };
    let versuche = 0;
    try {
      while (!fertig(l)) {
        this.zeitPruefen();
        await this.tasten(richtung(l));
        await this.page.waitForTimeout(40);
        const neu = await this.lage();
        const d = Math.hypot(neu.spieler.x - l.spieler.x, neu.spieler.y - l.spieler.y);
        if (neu.raum === l.raum && d < 200) this.protokoll.laufwegPx += d;
        l = neu;
        if (l.schritte - anker.schritte < 240) continue;
        // Vier Spielsekunden kaum vorangekommen (z. B. Fußgänger im Weg): kurz ausweichen, nach acht Versuchen Fehler.
        if (l.raum === anker.raum && Math.hypot(l.spieler.x - anker.x, l.spieler.y - anker.y) < 10) {
          if (++versuche > 8) throw new Error(`${was}: Figur hängt bei ${Math.round(l.spieler.x)},${Math.round(l.spieler.y)} (${l.raum ?? 'im Freien'})`);
          const a = versuche * 2.4;
          await this.tasten({ x: Math.cos(a), y: Math.sin(a) });
          await this.schritte(25);
        }
        anker = { ...l.spieler, raum: l.raum, schritte: l.schritte };
      }
    } finally {
      await this.tasten(null).catch(() => undefined);
    }
    return l;
  }

  /** Läuft im Freien auf dem Weg des Navis zu einem Punkt. */
  private laufeZu(was: string, ziel: Punkt, nah: number): Promise<Lage> {
    return this.laufen(was, (l) => Math.hypot(ziel.x - l.spieler.x, ziel.y - l.spieler.y) <= nah, (l) => this.weg(ziel, l.spieler).richtung ?? { x: ziel.x - l.spieler.x, y: ziel.y - l.spieler.y });
  }
  private weg(ziel: Punkt, von: Punkt) {
    return this.navi.stand({ x: ziel.x, y: ziel.y }, { ...von, raum: null, karte: von }, 4);
  }
  private frei(p: Punkt): boolean {
    return !circleOverlapsAny(p.x, p.y, PLAYER.radius, this.karte.map.playerColliders);
  }
  private async teleport(p: Punkt): Promise<void> {
    await this.insFreie();
    await this.api('teleportPlayer', p.x, p.y);
    this.protokoll.teleports++;
    await this.schritte(3);
  }
  /** Verlässt einen Innenraum zu Fuß durch die Tür. */
  private async insFreie(): Promise<void> {
    const l = await this.lage();
    if (l.raum === null) return;
    const r = this.karte.interiors.find((i) => i.id === l.raum)!;
    await this.laufen(`Ausgang ${l.raum}`, (x) => x.raum === null, (x) =>
      this.navi.stand({ ...this.karte.map.data.spawn }, { ...x.spieler, raum: r.id, karte: r.doors[0]!.outside }, 4).richtung);
  }
  /** Freier Punkt mit Fußweg zum Ziel, etwa `abstand` px entfernt. */
  private punktVor(ziel: Punkt, abstand: number): Punkt | null {
    for (const d of [abstand, abstand * 1.4, abstand * 0.7]) for (let k = 0; k < 16; k++) {
      const a = ((k * 5) % 16) * (Math.PI / 8);
      const p = { x: Math.round(ziel.x + Math.cos(a) * d), y: Math.round(ziel.y + Math.sin(a) * d) };
      if (!this.frei(p)) continue;
      const w = this.weg(ziel, p).weglaenge;
      if (w !== null && w > 0 && w < d * 2.5) return p;
    }
    return null;
  }

  // ---------------------------------------------------------------- Lehrkräfte

  /** Öffnet den Dialog eines Anbieters; `laufend` läuft von der jetzigen Stelle, sonst Teleport auf eine freie Seite. */
  private async ansprechen(id: string, ort: Punkt, laufend = false): Promise<Seite | 'zu Fuß'> {
    if (laufend) {
      await this.laufeZu(`Weg zu ${id}`, ort, 34);
      if (await this.dialogOeffnen(id)) return 'zu Fuß';
      this.hinweis(`${id}: nach dem Laufweg stand jemand näher; weiter mit Seitenwahl.`);
    }
    const seiten = Object.keys(SEITEN) as Seite[];
    const start = this.naechsteSeite++;
    const plaetze = seiten.map((_, i) => seiten[(start + i) % 4]!).flatMap((s) => {
      const [dx, dy] = SEITEN[s];
      const d = [22, 26, 30, 34, 38].find((k) => this.frei({ x: ort.x + dx * k, y: ort.y + dy * k }));
      return d === undefined ? [] : [{ s, p: { x: ort.x + dx * d, y: ort.y + dy * d } }];
    });
    for (let runde = 0; runde < 3; runde++) for (const { s, p } of plaetze) {
      this.zeitPruefen();
      await this.teleport(p);
      if (await this.dialogOeffnen(id)) return s;
    }
    throw new Error(`${id}: Dialog ließ sich von keiner Seite öffnen`);
  }
  /** Drückt L. true: Dialog der gewünschten Person ist offen; ein anderer Dialog wird geschlossen. */
  private async dialogOeffnen(id: string): Promise<boolean> {
    await expect(this.t('action1')).toBeVisible({ timeout: 3000 }).catch(() => undefined);
    await this.page.keyboard.press('KeyL');
    await expect.poll(async () => (await this.lage()).dialog !== null, { timeout: 4000, intervals: [40] }).toBe(true).catch(() => undefined);
    const { dialog } = await this.lage();
    if (dialog === id) return true;
    // Ohne nähere Person oder näheres Fahrzeug muss es von jedem freien Platz gehen (vgl. lehrkraft-ansprechen.test.ts).
    if (dialog !== null) {
      this.hinweis(`${id}: Taste L sprach die näher stehende Person ${dialog} an.`);
      await this.t('dialog-close').click();
    } else if (!(await this.fahrzeugVerlassen())) this.hinweis(`${id}: Taste L öffnete keinen Dialog.`);
    return false;
  }
  /** Beendet ein versehentlich bestiegenes Fahrzeug (Taste L steigt ein, wenn eines näher steht). */
  private async fahrzeugVerlassen(): Promise<boolean> {
    if ((await this.api<{ mode: string }>('snapshot')).mode !== 'driving') return false;
    this.hinweis('Taste L stieg in ein näher stehendes Fahrzeug ein; wieder ausgestiegen.');
    await this.page.keyboard.press('KeyL');
    await this.schritte(3);
    return true;
  }

  private ortVon(id: string): Punkt {
    const p = this.karte.providers.find((q) => q.id === id)!;
    return { x: p.x, y: p.y };
  }
  private spezialVon(lehrkraft: string, geschichte: boolean): Spezialmission | null {
    return ALLE_SPEZIALMISSIONEN.find((m) => m.lehrkraft === lehrkraft && m.offered && !!m.geschichte === geschichte) ?? null;
  }

  hatGeschichte(lehrkraft: string): boolean {
    return this.spezialVon(lehrkraft, true) !== null;
  }

  private async lehrkraftAnsprechen(id: string, laufend = false): Promise<void> {
    const seite = await this.ansprechen(id, this.ortVon(id), laufend);
    const seiten = (this.protokoll.lehrkraefte[id] ??= []);
    if (!seiten.includes(seite)) seiten.push(seite);
    await expect(this.t('dialog-title')).toHaveText(this.karte.providers.find((p) => p.id === id)!.displayName);
    await expect(this.t('dialog-greeting')).not.toHaveText('');
    // Ersatz-Missionen erkennen: Angeboten sein muss genau die Mission des regulären Katalogs.
    const s = await this.fortschritt();
    const erledigt = s.teachers[id as keyof ProgressState['teachers']].special;
    const m = (erledigt ? this.spezialVon(id, true) : null) ?? this.spezialVon(id, false);
    if (m) await expect(this.t('dialog-spezial-titel'), 'Angebot aus dem regulären Katalog').toHaveText(`${m.geschichte ? 'Geschichte' : 'Spezialmission'}: ${m.titel}`);
    else await expect(this.t('dialog-spezial')).toBeHidden();
  }

  // ---------------------------------------------------------------- Aufgaben

  /** Bearbeitet die offene Aufgabenfolge bis zurück in die Welt und prüft XP und Stern gegen die eigene Buchführung. */
  private async folgeLoesen(art: MissionsArt, titel: string, lehrkraft: string, regulaer: (id: string) => boolean): Promise<void> {
    const beginn = Date.now();
    await expect(this.ov('root')).toHaveCount(1);
    const f = (await this.api<Folge | null>('laufendeAufgaben'))!;
    if (!regulaer(f.missionId)) throw new Error(`Ersatz-Mission statt regulärem Inhalt: ${f.missionId}`);
    const vorher = await this.fortschritt();
    const muster = MUSTER[this.auftragNr++ % MUSTER.length]!;
    const erledigt: MissionTask[] = [];
    for (const [i, task] of f.aufgaben.entries()) {
      this.zeitPruefen();
      // Das Muster gilt für die ersten drei Aufgaben; weitere löst der Spieltest direkt, damit auch bei fünf und zehn Aufgaben ein Stern möglich bleibt.
      const plan = muster[i] ?? { falsch: false, hilfe: 0 };
      await expect(this.ov('prompt')).not.toHaveText('');
      if (i === 0) await this.bild(`aufgabe-${art}`);
      erledigt.push(await this.aufgabeLoesen(task, plan, `${f.missionId}, Aufgabe ${i + 1} (${task.generatorId}/${task.variant})`));
      await this.ov('next').click();
    }
    await expect(this.ov('summary')).toBeVisible();
    await this.bild(`ergebnis-${art}`);
    const zweck = art === 'auftrag' ? undefined : art === 'raetsel' ? 'zugang' as const : 'spezial' as const;
    const mission: ActiveMission = { missionId: f.missionId, stage: f.stufe as MissionStage, tasks: erledigt, currentIndex: erledigt.length - 1, ...(zweck ? { zweck } : {}) };
    const soll = evaluateMission(mission);
    if (art === 'auftrag') {
      await expect(this.ov('result-xp')).toHaveText(`Erhaltene XP: ${soll.xp}`);
      await expect(this.ov('result-star')).toHaveAttribute('data-star', soll.star ? 'yes' : 'no');
      await expect(this.ov('result-first')).toHaveText(`Richtig im ersten Versuch: ${soll.firstAttemptCorrect} von ${soll.taskCount}`);
      const nachher = await this.fortschritt();
      expect(nachher.xp - vorher.xp, `${f.missionId}: gebuchte XP`).toBe(soll.xp);
      const sterne = (s: ProgressState) => s.teachers[lehrkraft as keyof ProgressState['teachers']].stars[f.stufe - 1];
      expect(sterne(nachher), `${f.missionId}: Stern im Spielstand`).toBe(sterne(vorher) || soll.star);
    } else await expect(this.ov('result-zweck')).not.toHaveText('');
    await this.ov('continue').click();
    await expect(this.ov('root')).toHaveCount(0);
    if (art === 'auftrag' || art === 'raetsel') {
      this.eintragen(art, f.missionId, titel, lehrkraft, f.stufe, f.aufgaben, art === 'raetsel' ? XP_REWARD.specialPlace : soll.xp, art === 'auftrag' ? soll.star : null, beginn);
    }
    this.letzteFolge = f.aufgaben;
  }
  private letzteFolge: MathTask[] = [];

  private eintragen(art: MissionsArt, id: string, titel: string, lehrkraft: string, stufe: number, aufgaben: readonly MathTask[], xp: number, stern: boolean | null, beginn: number, ergebnis: 'geschafft' | 'abgebrochen' = 'geschafft'): void {
    this.protokoll.missionen.push({ art, id, titel, lehrkraft, stufe, ergebnis, aufgaben: aufgaben.length, kernaufgaben: aufgaben.filter((a) => a.variant.startsWith(KERN_VARIANTE)).length, xp, stern, sekunden: Math.round((Date.now() - beginn) / 1000) });
  }

  private async eingabe(task: MathTask, raw: string | null): Promise<void> {
    if (task.answerType === 'single_choice') return this.page.locator(`[data-choice-id="${raw ?? task.expectedChoiceId}"]`).click();
    if (raw === null) return antworten(this.page, task);
    return eingeben(this.page, task, raw);
  }

  private async aufgabeLoesen(task: MathTask, plan: Plan, wo: string): Promise<MissionTask> {
    const z = this.protokoll.aufgaben;
    z.gesamt++;
    z.antwortformen[task.answerType] = (z.antwortformen[task.answerType] ?? 0) + 1;
    z.familien[task.generatorId] = (z.familien[task.generatorId] ?? 0) + 1;
    let falsch = 0;
    const raw = plan.falsch ? falscheAntwort(task) : null;
    if (plan.falsch && raw === null) this.hinweis(`${wo}: keine falsche Antwort gefunden (${task.answerType}).`);
    if (raw !== null) {
      await this.eingabe(task, raw);
      await this.ov('check').click();
      await expect(this.ov('feedback'), `${wo}: falsche Antwort ${raw}`).toHaveAttribute('data-state', 'incorrect');
      await expect(this.ov('feedback')).not.toHaveText('');
      await this.bild('falsche-antwort');
      falsch++;
      z.falscheAntworten++;
      // Entf leert jede Eingabeform; Auswahlaufgaben werden einfach neu gewählt.
      if (task.answerType !== 'single_choice') await this.page.keyboard.press('Delete');
    }
    for (let h = 1; h <= plan.hilfe; h++) {
      await this.ov('help-button').click();
      if (h === 3) {
        await expect(this.ov('solution'), `${wo}: Musterlösung`).toBeVisible();
        await expect(this.ov('solution')).not.toHaveText('');
        await this.bild('musterloesung');
        z.musterloesungen++;
      } else {
        await expect(this.ov(`hint${h}`), `${wo}: Hinweis ${h}`).toBeVisible();
        await expect(this.ov(`hint${h}`)).not.toHaveText('');
        await this.bild(`hinweis-${h}`);
        z.hinweise++;
      }
    }
    const fertig = (result: 'solved' | 'skipped'): MissionTask => ({ task, progress: { result, help: plan.hilfe, incorrectAttempts: falsch, needsFormAttempts: 0 } });
    // Nach der Musterlösung geht es ohne eigene Antwort weiter.
    if (plan.hilfe === 3) return fertig('skipped');
    await this.eingabe(task, null);
    await this.ov('check').click();
    await expect(this.ov('feedback'), `${wo}: richtige Antwort ${(() => { try { return typedRaw(task); } catch { return '?'; } })()}`).toHaveAttribute('data-state', 'correct');
    return fertig('solved');
  }

  /** Auftrag bei offenem Dialog annehmen. */
  private async annehmen(stufe: MissionStage, groesse: MissionSize): Promise<string> {
    await this.t(`dialog-stage-${stufe}`).click();
    await this.t(`dialog-size-${groesse}`).click();
    const titel = (await this.t('dialog-offer-title').textContent()) ?? '';
    await this.t('dialog-accept').click();
    await expect(this.ov('root')).toHaveCount(1);
    return titel;
  }

  async auftrag(id: string, stufe: MissionStage, groesse: MissionSize, laufend = false): Promise<void> {
    await this.lehrkraftAnsprechen(id, laufend);
    if (!stageUnlocked(await this.fortschritt(), id, stufe)) throw new Error(`${id}: Stufe ${stufe} ist trotz Stern nicht freigeschaltet`);
    await this.bild('dialog');
    const titel = await this.annehmen(stufe, groesse);
    await this.folgeLoesen('auftrag', titel, id, (m) => missionRecipes.some((r) => r.id === m && r.providerId === id && r.offered));
  }

  /** Auftrag annehmen, eine Aufgabe lösen, abbrechen: ohne XP und Stern, danach neu startbar. */
  async auftragAbbrechen(id: string): Promise<void> {
    const beginn = Date.now();
    await this.lehrkraftAnsprechen(id);
    const vorher = await this.fortschritt();
    const titel = await this.annehmen(1, 5);
    const f = (await this.api<Folge>('laufendeAufgaben'))!;
    await this.aufgabeLoesen(f.aufgaben[0]!, { falsch: false, hilfe: 0 }, `${f.missionId} (Abbruch)`);
    await this.ov('next').click();
    await this.ov('abort').click();
    await this.ov('confirm-stay').click();
    await expect(this.ov('confirm')).toBeHidden();
    await this.ov('abort').click();
    await this.ov('confirm-abort').click();
    await expect(this.ov('root')).toHaveCount(0);
    expect((await this.fortschritt()).xp, 'Abbruch bringt keine XP').toBe(vorher.xp);
    this.eintragen('auftrag', f.missionId, titel, id, 1, f.aufgaben.slice(0, 1), 0, null, beginn, 'abgebrochen');
  }

  // ---------------------------------------------------------------- Spezialmissionen und Geschichten

  private async spezialStarten(m: Spezialmission): Promise<void> {
    await this.lehrkraftAnsprechen(m.lehrkraft);
    await this.t('dialog-spezial-start').click();
    await expect(this.t('dialog')).toBeHidden();
    const { aktiv } = await this.lage();
    if (aktiv !== m.id) throw new Error(`Ersatz-Mission statt „${m.id}“: ${aktiv}`);
  }

  async spezialAbbrechen(lehrkraft: string): Promise<void> {
    const m = this.spezialVon(lehrkraft, false)!;
    const beginn = Date.now();
    await this.spezialStarten(m);
    await this.t('menu-button').click();
    await expect(this.t('menu-spezial-schritt')).toContainText('Schritt 1 von');
    await this.t('menu-spezial-abbrechen').click();
    await expect(this.t('menu')).toBeHidden();
    expect((await this.lage()).aktiv).toBeNull();
    this.eintragen('spezialmission', m.id, m.titel, lehrkraft, 1, [], 0, null, beginn, 'abgebrochen');
  }

  /** Spielt eine Spezialmission oder Geschichte vom Start bis nach dem Finale. `zuFuss`: ohne Teleport, soweit die Wege kurz genug sind. */
  async spezial(lehrkraft: string, geschichte: boolean, zuFuss: boolean): Promise<void> {
    const m = this.spezialVon(lehrkraft, geschichte);
    if (!m) return;
    const art: MissionsArt = geschichte ? 'geschichte' : 'spezialmission';
    const beginn = Date.now();
    await this.spezialStarten(m);
    await expect(this.t('auftrag-text')).not.toHaveText('');
    const vorher = await this.fortschritt();
    const aufgaben: MathTask[] = [];
    let versetztIn = -1;
    for (let runde = 0; ; runde++) {
      this.zeitPruefen();
      if (runde > 200) throw new Error(`${m.id}: kein Fortschritt`);
      let l = await this.lage();
      if (l.aktiv === null) break;
      if (l.overlay) {
        await this.folgeLoesen(art, m.titel, lehrkraft, (id) => id.startsWith(`${m.id}:`));
        aufgaben.push(...this.letzteFolge);
        continue;
      }
      if (l.gespraech) {
        await expect(this.t('spezial-gespraech-text')).toHaveText(l.gespraech.slice(l.gespraech.indexOf(': ') + 2));
        await this.bild(l.schritt >= m.schritte.length - 1 && !l.ziel ? 'finale' : 'gespraech');
        await this.t('spezial-gespraech-weiter').click();
        await expect.poll(async () => (await this.lage()).gespraech, { message: 'nächste Gesprächszeile' }).not.toBe(l.gespraech);
        continue;
      }
      if (!l.ziel && !l.gegenstand) {
        // Finale steht aus: Es erscheint, sobald die Welt läuft.
        await expect.poll(async () => { const n = await this.lage(); return n.aktiv === null || n.gespraech !== null; }, { timeout: 20_000, message: `${m.id}: Finale erscheint` }).toBe(true);
        continue;
      }
      const etappe = l.schritt * 2 + (l.ziel ? 0 : 1);
      const fern = l.weglaenge ?? Infinity;
      if (versetztIn !== etappe && fern > (zuFuss ? 1200 : 260)) {
        await this.versetzen(l);
        versetztIn = etappe;
        l = await this.lage();
      }
      const { schritt } = l;
      const zielId = JSON.stringify(l.ziel);
      const g = m.schritte[schritt]?.art === 'suchen' ? l.gegenstand : null;
      if (g) await this.bild('suchen');
      l = await this.laufen(`${m.id}, Schritt ${schritt + 1}`,
        (x) => x.aktiv === null || x.schritt !== schritt || x.gespraech !== null || x.overlay || JSON.stringify(x.ziel) !== zielId,
        (x) => {
          if (x.richtung) return x.richtung;
          if (g) return { x: Math.sign(Math.round((g.x - x.spieler.x) / 6)), y: Math.sign(Math.round((g.y - x.spieler.y) / 6)) };
          // Am Ziel, aber ohne Eintritt gezählt: kurz weiterlaufen.
          return x.ziel && Math.hypot(x.ziel.x - x.spieler.x, x.ziel.y - x.spieler.y) > ZIEL_RADIUS ? { x: x.ziel.x - x.spieler.x, y: x.ziel.y - x.spieler.y } : null;
        });
    }
    const nachher = await this.fortschritt();
    const neu = nachher.places.filter((p) => !vorher.places.includes(p));
    const orte = neu.reduce((s, p) => s + (isSpecialPlace(p) ? XP_REWARD.specialPlace : XP_REWARD.discoveryPlace), 0);
    const lohn = geschichte ? XP_REWARD.geschichte : XP_REWARD.specialMission;
    expect(nachher.xp - vorher.xp - orte, `${m.id}: XP nach dem Finale`).toBe(lohn);
    if (geschichte) expect(nachher.geschichten).toContain(m.geschichte);
    else expect(nachher.teachers[m.lehrkraft].special).toBe(true);
    await this.bild(`geschafft-${art}`);
    this.eintragen(art, m.id, m.titel, lehrkraft, 1, aufgaben, lohn, null, beginn);
  }

  /** Teleport in die Nähe des laufenden Ziels; das letzte Stück läuft die Figur dem Navi nach. */
  private async versetzen(l: Lage): Promise<void> {
    const raum = l.ziel?.raum;
    const ziel = raum ? this.navi.besteTuer(raum) : (l.ziel ?? l.gegenstand);
    if (!ziel || l.raum === raum) return;
    const p = this.punktVor(ziel, 130);
    if (p) await this.teleport(p);
    else this.hinweis(`kein freier Punkt vor ${Math.round(ziel.x)},${Math.round(ziel.y)}; zu Fuß weiter.`);
  }

  // ---------------------------------------------------------------- Weitere Abschnitte

  async einstieg(): Promise<void> {
    await this.seiteOeffnen();
    await this.bild('weltenauswahl');
    await this.betreten(this.welt);
    this.stand = await this.fortschritt();
    await this.bild('welt');
  }

  /** Vom Startplatz ohne Teleport zur nächstgelegenen Lehrkraft und dort den ersten Auftrag. */
  async ersterWeg(): Promise<string> {
    const { spieler } = await this.lage();
    const id = this.naechsteLehrkraft(spieler);
    await this.auftrag(id, 1, 3, true);
    return id;
  }
  naechsteLehrkraft(von: Punkt = this.karte.map.data.spawn): string {
    const laenge = (id: string): number => this.weg(this.ortVon(id), { x: von.x, y: von.y }).weglaenge ?? Infinity;
    return [...this.lehrkraefte].map((id) => ({ id, d: laenge(id) })).sort((a, b) => a.d - b.d)[0]!.id;
  }

  async nurAnsprechen(id: string): Promise<void> {
    await this.lehrkraftAnsprechen(id);
    await this.t('dialog-close').click();
    await expect(this.t('dialog')).toBeHidden();
    expect((await this.fortschritt()).teachers[id as keyof ProgressState['teachers']].found, `${id} gefunden`).toBe(true);
  }

  /** Abenteuerbuch: XP, Zahlen der Welt und Rückblicke stimmen mit dem Spielstand überein. */
  async buch(): Promise<void> {
    const s = await this.fortschritt();
    await this.page.keyboard.press('KeyP');
    await expect(this.t('buch')).toBeVisible();
    await expect(this.t('buch-xp')).toContainText(`${s.xp} XP`);
    const alle = WELT_LISTEN[this.welt].teachers.map((id) => s.teachers[id]);
    const zahlen = this.t(this.welt === 'zahlenheim' ? 'buch-zahlen' : `buch-zahlen-${this.welt}`);
    await expect(zahlen).toContainText(`Lehrkräfte gefunden: ${alle.filter((t) => t.found).length} von ${alle.length}`);
    await expect(zahlen).toContainText(`Sterne: ${alle.reduce((n, t) => n + t.stars.filter(Boolean).length, 0)} von ${alle.length * 3}`);
    await expect(zahlen).toContainText(`Spezialmissionen: ${alle.filter((t) => t.special).length} von ${alle.length}`);
    await this.bild('buch');
    for (const reiter of await this.page.locator('[data-testid^="buch-tab-"]').all()) {
      await reiter.click();
      await expect(this.t('buch-inhalt')).not.toHaveText('');
      if ((await reiter.getAttribute('data-testid')) === 'buch-tab-lehrkraefte') await this.bild('buch-lehrkraefte');
    }
    await this.t('buch-schliessen').click();
    await expect(this.t('buch')).toBeHidden();
    this.protokoll.buchGeprueft++;
  }

  /** Sichert den Code über das Menü und lädt ihn in einem neuen Tab (eigener Sitzungsspeicher, wie auf einem anderen Gerät). */
  async speichernUndLaden(): Promise<void> {
    const s = await this.fortschritt();
    await this.t('menu-button').click();
    await this.t('menu-save').click();
    const code = ((await this.t('save-code').textContent()) ?? '').trim();
    await this.bild('spielstand');
    await this.t('save-copy').click();
    await expect(this.t('menu-unsaved')).toBeHidden();
    const gelesen = decodeProgress(code);
    if (!gelesen.ok) throw new Error(`Angezeigter Code ist ungültig: ${gelesen.message}`);
    expect(sameProgress(gelesen.state, s), 'Code enthält den ganzen Spielstand').toBe(true);
    await this.page.close();
    this.gehalten.clear();
    this.sicherung = code;
    await this.seiteOeffnen();
    await this.codeLaden(code);
    await this.betreten(this.welt);
    const neu = await this.fortschritt();
    // Am Startplatz kann beim Betreten sofort ein Ort entdeckt werden; alles Gesicherte muss da sein.
    expect(neu.xp).toBeGreaterThanOrEqual(s.xp);
    expect(neu.teachers).toEqual(s.teachers);
    expect(neu.places).toEqual(expect.arrayContaining([...s.places]));
    expect(neu.geschichten ?? []).toEqual(s.geschichten ?? []);
    this.protokoll.spielstandGeladen++;
  }

  /** Wechselt über das Menü in die nächste Welt, spricht dort eine Lehrkraft an und kehrt zurück. */
  async weltwechsel(): Promise<void> {
    const s = await this.fortschritt();
    const andere = WELT_IDS[(WELT_IDS.indexOf(this.welt) + 1 + (this.protokoll.weltwechsel % 3)) % 4]!;
    const wechsel = async (w: WeltId): Promise<void> => {
      await this.t('menu-button').click();
      await this.t('menu-worlds').click();
      await expect(this.t('weltenauswahl')).toBeVisible();
      await this.betreten(w);
    };
    await wechsel(andere);
    expect((await this.fortschritt()).teachers, `Stand in ${andere}`).toEqual(s.teachers);
    await this.bild('andere-welt');
    await wechsel(this.welt);
    const neu = await this.fortschritt();
    expect(neu.teachers).toEqual(s.teachers);
    expect(neu.xp).toBeGreaterThanOrEqual(s.xp);
    this.protokoll.weltwechsel++;
  }

  offeneRaetsel(): string[] {
    return RAETSEL_ORTE.filter((o) => WELT_LISTEN[this.welt].specialPlaces.includes(o) && this.karte.raetselTueren.some((t) => t.id === zugangsAnbieter(o)));
  }
  async raetsel(ort: string): Promise<void> {
    if ((await this.fortschritt()).places.includes(ort)) return;
    const tuer = this.karte.raetselTueren.find((t) => t.id === zugangsAnbieter(ort))!;
    await this.ansprechen(tuer.id, tuer);
    const titel = (await this.t('dialog-offer-title').textContent()) ?? '';
    await this.t('dialog-accept').click();
    await this.folgeLoesen('raetsel', titel, '–', (id) => id === `zugang-${ort}`);
    expect((await this.fortschritt()).places, `${ort} entdeckt`).toContain(ort);
  }

  /** „Neu beginnen“ im Menü: alles gelöscht, danach Start mit neuer Figur. */
  async neuBeginnen(): Promise<void> {
    await this.t('menu-button').click();
    await this.t('menu-neu-beginnen').click();
    await this.t('menu-neu-ja').click();
    await expect(this.t('weltenauswahl')).toBeVisible();
    this.sicherung = null;
    await this.betreten(this.welt);
    this.stand = await this.fortschritt();
    expect(this.stand.teachers[this.lehrkraefte[0] as keyof ProgressState['teachers']].stars).toEqual([false, false, false]);
    this.protokoll.neuBegonnen++;
  }

  async schliessen(): Promise<void> {
    if (this.page && !this.page.isClosed()) {
      await this.bild('ende', true);
      await this.page.close();
    }
    this.protokoll.vollstaendig = !this.aufgegeben;
    this.schreiben();
  }
}
