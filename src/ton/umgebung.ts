// TO-4: Die klingende Spielwelt rund um die Spielfigur (Z60): Wasser, Wind, Wald, Stimmengewirr, Verkehr, Tiere, Bahn und Fähre.
// Liest nur den Zustand des Spielkerns. Entfernung bestimmt die Lautstärke, die Richtung die Seite.

import { VEHICLE_PARAMS } from '../entities/vehicle';
import type { GameCore } from '../game/core';
import type { TierArt } from '../leben/tiere';
import type { TrafficCar } from '../traffic/simulation';
import type { Vec2 } from '../world/types';
import { LOK_LAENGE, ZUG_LAENGE } from '../leben/zug';
import type { Einzelklang } from './klaenge';
import { Getriebe, MOTOREN } from './motor';
import { abstand, type Raumklang, type Schauplatz } from './schauplatz';
import type { Tonwerk } from './tonwerk';

export type Weltton = Pick<Tonwerk, 'spieleWelt' | 'schleife' | 'schleifeAus'>;

/** Verkehrsfahrzeuge, die zugleich zu hören sind, und ihre Hörweite (px). */
const AUTOS = 3;
const AUTO_WEITE = 330;
/** So lange wartet ein Verkehrsfahrzeug hinter der Spielfigur, bevor es kurz hupt (s; nach fünf Sekunden wendet es). */
export const HUPE_NACH = 2.5;
/** Pause zwischen zwei Rufen (s): in der Stadt, im Grünen. */
const RUF_PAUSE = { stadt: [6, 15], gruen: [2.5, 7] } as const;
const TIERRUF: Readonly<Partial<Record<TierArt, Einzelklang>>> = { kuh: 'kuh', schaf: 'schaf', ente: 'ente', hund: 'hund' };

/** Lautstärke nach Entfernung: nah voll, am Rand der Hörweite null. */
export const naehe = (d: number, weite: number): number => Math.max(0, 1 - d / weite) ** 1.7;
/** Richtung: -0,8 links bis 0,8 rechts; direkt neben der Spielfigur mittig. */
export const seite = (dx: number): number => Math.max(-0.8, Math.min(0.8, dx / 420));

export class Umgebung {
  private readonly getriebe = new Map<string, { readonly g: Getriebe; tempo: number }>();
  private hoerbareAutos = new Set<string>();
  private readonly gehupt = new Set<string>();
  private readonly naechste = new Map<string, number>();
  private zeit = 0;
  private readonly zustand = new Map<string, string>();
  private glockenschlaege = 0;
  private ballTempo = { x: 0, y: 0 };
  private tore: number;
  private sprung: unknown = null;
  private faehre = 0;
  private uebergangWarnt = false;

  constructor(
    private readonly core: GameCore,
    private readonly ort: Schauplatz,
    private readonly ton: Weltton,
    private readonly zufall: () => number,
  ) {
    this.tore = this.torSumme;
    this.faehre = core.fluss?.richtung ?? 0;
  }

  private get torSumme(): number {
    const s = this.core.football?.score;
    return s ? s[0] + s[1] : 0;
  }

  /** Klang an einem Punkt der Welt; außerhalb der Hörweite still. */
  private von(name: Einzelklang, p: Vec2, weite: number, laut = 1): void {
    const h = this.core.player;
    const l = naehe(Math.hypot(p.x - h.x, p.y - h.y), weite) * laut;
    if (l > 0.02) this.ton.spieleWelt(name, { laut: l, seite: seite(p.x - h.x), tempo: 0.97 + 0.06 * this.zufall() });
  }

  /** Ist der Termin `was` fällig? Dann den nächsten nach zufälliger Pause setzen; der erste Termin liegt eine Pause voraus. */
  private faellig(was: string, von: number, bis: number): boolean {
    const t = this.naechste.get(was);
    if (t !== undefined && this.zeit < t) return false;
    this.naechste.set(was, this.zeit + von + this.zufall() * (bis - von));
    return t !== undefined;
  }

  /** Schnelle Ereignisse, in jedem Simulationsschritt: Ballkontakt und Tor. */
  ereignisse(): void {
    const f = this.core.football;
    if (!f) return;
    const { x, y, vx, vy } = f.ball;
    const tore = this.torSumme;
    if (tore !== this.tore) {
      this.tore = tore;
      this.von('jubel', { x, y }, 700);
    } else if (Math.hypot(vx - this.ballTempo.x, vy - this.ballTempo.y) > 60 && Math.hypot(vx, vy) > 40) this.von('ball', { x, y }, 420);
    this.ballTempo = { x: vx, y: vy };
  }

  /** Umgebung im Freien, rund zehnmal je Sekunde. */
  draussen(dt: number, fahrtwind: number): void {
    this.zeit += dt;
    const { x, y } = this.core.player;
    const nah = { fluss: 0, wellen: 0, brunnen: 0, blaetter: 0 };
    const seiten = { fluss: 0, wellen: 0, brunnen: 0, blaetter: 0 };
    for (const q of this.ort.quellen) {
      const l = naehe(abstand(q.rect, x, y), q.weite) * q.laut;
      if (l <= nah[q.art]) continue;
      nah[q.art] = l;
      seiten[q.art] = seite(Math.max(q.rect.x, Math.min(q.rect.x + q.rect.w, x)) - x);
    }
    for (const art of ['fluss', 'wellen', 'brunnen', 'blaetter'] as const) this.ton.schleife(art, art, { laut: nah[art], seite: seiten[art] }, 0.25);
    this.ton.schleife('wind', 'wind', { laut: 0.5 + 0.5 * nah.wellen + 0.9 * fahrtwind, tempo: 1 + 0.35 * fahrtwind }, 0.3);
    this.leute(x, y);
    this.verkehr(dt, x, y);
    this.tiere(x, y);
    this.voegel(x, y, nah.blaetter);
    this.orte(x, y);
    this.bahn(x, y);
    this.wasserfahrt();
  }

  /** Im Innenraum ist die Welt draußen nicht zu hören, nur Gäste. */
  drinnen(dt: number, raum: Raumklang): void {
    this.zeit += dt;
    for (const k of ['fluss', 'wellen', 'brunnen', 'blaetter', 'wind', 'zug', 'faehre', 'seilbahn', 'feld:0', 'feld:1']) this.ton.schleifeAus(k);
    this.autosAus(new Set());
    this.ton.schleife('menge', 'menge', { laut: raum.gaeste }, 0.3);
  }

  /** Stimmengewirr wächst mit der Zahl der Menschen in der Nähe; einzelne Passanten bleiben still. */
  private leute(x: number, y: number): void {
    let n = 0;
    let dx = 0;
    const personen = [this.core.pedestrians?.circles() ?? [], this.core.leben?.personen.tiere ?? [], this.core.marketVendors.map((m) => m.provider)];
    for (const liste of personen) {
      for (const p of liste) {
        const l = naehe(Math.hypot(p.x - x, p.y - y), 300);
        n += l;
        dx += l * (p.x - x);
      }
    }
    this.ton.schleife('menge', 'menge', { laut: Math.min(1, Math.max(0, (n - 1.2) / 5)), seite: n > 0 ? seite(dx / n) * 0.6 : 0 }, 0.5);
  }

  private verkehr(dt: number, x: number, y: number): void {
    const autos = this.core.traffic?.cars ?? [];
    const nah: { readonly c: TrafficCar; readonly l: number }[] = [];
    for (const c of autos) {
      const l = naehe(Math.hypot(c.x - x, c.y - y), AUTO_WEITE);
      if (l > 0.01) nah.push({ c, l });
      if (c.blockedByPlayer < HUPE_NACH) this.gehupt.delete(c.id);
      else if (!this.gehupt.has(c.id)) {
        this.gehupt.add(c.id);
        this.von(MOTOREN[c.kind]?.art === 'lkw' || c.kind === 'traktor' ? 'hupeTief' : 'hupe', c, 500);
      }
    }
    nah.sort((a, b) => b.l - a.l);
    const jetzt = new Set<string>();
    for (const { c, l } of nah.slice(0, AUTOS)) {
      const m = MOTOREN[c.kind];
      if (!m) continue;
      jetzt.add(c.id);
      let g = this.getriebe.get(c.id);
      if (!g) this.getriebe.set(c.id, (g = { g: new Getriebe(m.gaenge), tempo: c.speed }));
      const { drehzahl, last } = g.g.schritt(dt, c.speed / 190, (c.speed - g.tempo) / dt / 90);
      if (m.art === 'lkw' && g.tempo > 4 && c.speed <= 4) this.von('druckluft', c, 300);
      g.tempo = c.speed;
      const art = { seite: seite(c.x - x), tempo: m.tempo * drehzahl };
      this.ton.schleife(`auto:${c.id}:leer`, `${m.art}Leer`, { ...art, laut: 0.75 * l * m.laut * (1 - last) });
      this.ton.schleife(`auto:${c.id}:last`, `${m.art}Last`, { ...art, laut: 0.75 * l * m.laut * last });
    }
    this.autosAus(jetzt);
  }

  private autosAus(bleiben: Set<string>): void {
    for (const id of this.hoerbareAutos) {
      if (bleiben.has(id)) continue;
      this.ton.schleifeAus(`auto:${id}:leer`, 0.15);
      this.ton.schleifeAus(`auto:${id}:last`, 0.15);
      this.getriebe.delete(id);
    }
    this.hoerbareAutos = bleiben;
  }

  private tiere(x: number, y: number): void {
    const leben = this.core.leben;
    if (!leben) return;
    if (this.faellig('tier', 4, 11)) {
      const hoerbar = leben.tiere.tiere.filter((t) => TIERRUF[t.art as TierArt] && Math.hypot(t.x - x, t.y - y) < 380);
      const t = hoerbar[Math.floor(this.zufall() * hoerbar.length)];
      if (t) this.von(TIERRUF[t.art as TierArt]!, t, 460);
    }
    for (const s of leben.voegel.schwaerme) {
      if (s.zustand === 'fliegt' && this.zustand.get(s.id) === 'sitzt') this.von('fluegel', s.voegel[0]!, 320);
      this.zustand.set(s.id, s.zustand);
    }
    const fisch = leben.fische?.spruenge.at(-1) ?? null;
    if (fisch && fisch !== this.sprung) this.von('platsch', fisch, 320, 0.7);
    this.sprung = fisch;
    leben.traktoren.forEach((t, i) => {
      const p = t.kreise()[0]!;
      this.ton.schleife(`feld:${i}`, 'traktorLast', { laut: 0.7 * naehe(Math.hypot(p.x - x, p.y - y), 520), seite: seite(p.x - x), tempo: 0.8 }, 0.25);
    });
  }

  private voegel(x: number, y: number, wald: number): void {
    const gruen = wald > 0.25 || this.ort.untergrund(x, y) !== 'stein';
    const [von, bis] = RUF_PAUSE[gruen ? 'gruen' : 'stadt'];
    if (!this.faellig('vogel', von, bis)) return;
    const see = this.ort.moewen.some((r) => abstand(r, x, y) < 420);
    const rufe: Einzelklang[] = see ? ['moewe', 'moewe', 'spatz'] : wald > 0.25 ? ['amsel', 'buchfink', 'meise', 'kuckuck', 'specht'] : gruen ? ['amsel', 'meise', 'buchfink', 'spatz', 'taube'] : ['spatz', 'spatz', 'taube', 'amsel'];
    const name = rufe[Math.floor(this.zufall() * rufe.length)] ?? 'spatz';
    // Der Vogel sitzt irgendwo in der Nähe, zu sehen ist er meist nicht.
    this.ton.spieleWelt(name, { laut: 0.35 + 0.65 * this.zufall(), seite: 1.5 * this.zufall() - 0.75, tempo: 0.95 + 0.1 * this.zufall() });
  }

  private orte(x: number, y: number): void {
    const kirche = this.ort.kirchen.find((k) => Math.hypot(k.x - x, k.y - y) < 900);
    if (kirche && this.glockenschlaege === 0 && this.faellig('gelaeut', 60, 110)) this.glockenschlaege = 3 + Math.floor(this.zufall() * 3);
    if (this.glockenschlaege > 0 && this.faellig('glocke', 1.9, 1.9)) {
      this.glockenschlaege--;
      if (kirche) this.von('glocke', kirche, 1000);
    }
    const bau = this.ort.baustellen.find((b) => abstand(b, x, y) < 380);
    if (bau && this.faellig('hammer', 3, 8)) this.von('hammer', { x: bau.x + bau.w / 2, y: bau.y + bau.h / 2 }, 520 + Math.max(bau.w, bau.h) / 2);
    if (this.ort.lukas && Math.hypot(this.ort.lukas.x - x, this.ort.lukas.y - y) < 420 && this.faellig('lukas', 9, 16)) this.von('lukas', this.ort.lukas, 460);
  }

  private bahn(x: number, y: number): void {
    const sim = this.core.leben?.zug;
    if (!sim) return;
    const z = sim.zug;
    let laut = 0;
    let dx = 0;
    if (z) {
      const ende = z.spitze - z.richtung * ZUG_LAENGE;
      const dy = Math.max(Math.min(z.spitze, ende) - y, 0, y - Math.max(z.spitze, ende));
      dx = z.x - x;
      laut = naehe(Math.hypot(dx, dy), 750);
    }
    this.ton.schleife('zug', 'zug', { laut, seite: seite(dx), tempo: 1.05 }, 0.2);
    const uebergang = { x: sim.bahn.x + sim.bahn.w / 2, y: sim.uebergangY };
    const warnt = sim.warnung();
    if (warnt && !this.uebergangWarnt && z) this.von('zughorn', { x: z.x, y: z.spitze - (z.richtung * LOK_LAENGE) / 2 }, 1100);
    this.uebergangWarnt = warnt;
    if (warnt && this.faellig('uebergang', 1, 1)) this.von('warnglocke', uebergang, 520);
  }

  private wasserfahrt(): void {
    const { x, y } = this.core.player;
    const fluss = this.core.fluss;
    if (fluss) {
      const f = fluss.faehre();
      const l = naehe(Math.hypot(f.x - x, f.y - y), 420);
      if (fluss.richtung !== 0 && this.faehre === 0) this.von('schiffshorn', f, 700, 0.8);
      this.faehre = fluss.richtung;
      this.ton.schleife('faehre', 'dieselLeer', { laut: l * (fluss.richtung === 0 ? 0.4 : 0.9), seite: seite(f.x - x), tempo: fluss.richtung === 0 ? 0.5 : 0.75 }, 0.3);
    }
    const seil = this.core.seilbahn;
    if (seil) {
      const l = seil.richtung === 0 ? 0 : Math.max(...seil.wagen().map((w) => naehe(Math.hypot(w.x - x, w.y - y), 260)));
      this.ton.schleife('seilbahn', 'zug', { laut: 0.35 * l, tempo: 0.7 }, 0.3);
    }
  }
}

/** Motor, Reifen und Bremsen des gesteuerten Fahrzeugs. */
export class Fahrklang {
  private getriebe: Getriebe | null = null;
  private art: keyof typeof MOTOREN | null = null;
  private tempo = 0;
  private richtung = 0;
  private bisStart = 0;

  constructor(private readonly core: GameCore, private readonly ort: Schauplatz, private readonly ton: Weltton) {}

  /** Eingestiegen: Tür, dann Anlasser; der Motor läuft an, sobald er greift. Beim Losfahren ohne Pause sofort. */
  einsteigen(sofort: boolean): void {
    const v = this.core.activeVehicle!;
    const m = MOTOREN[v.kind];
    this.aussteigen();
    this.art = v.kind;
    this.tempo = v.speed;
    this.richtung = v.heading;
    this.getriebe = m ? new Getriebe(m.gaenge) : null;
    if (!m) {
      this.ton.spieleWelt('klingel');
      return;
    }
    if (m.art !== 'roller' && m.art !== 'quad' && v.kind !== 'traktor') this.ton.spieleWelt('autotuer');
    this.bisStart = sofort ? 0 : 0.75;
  }

  aussteigen(): void {
    for (const k of ['motor:leer', 'motor:last', 'rollen', 'rollenKies', 'quietschen', 'freilauf']) this.ton.schleifeAus(k, 0.08);
    this.art = null;
    this.getriebe = null;
  }

  /** Rund zwanzigmal je Sekunde; liefert den Fahrtwind (0 bis 1). */
  schritt(dt: number): number {
    const v = this.core.activeVehicle;
    if (!v || this.art !== v.kind) return 0;
    const p = VEHICLE_PARAMS[v.kind];
    const m = MOTOREN[v.kind];
    const tempo = Math.abs(v.speed);
    const a = tempo / p.maxSpeed;
    const beschl = (tempo - Math.abs(this.tempo)) / dt;
    const drehung = Math.abs(Math.atan2(Math.sin(v.heading - this.richtung), Math.cos(v.heading - this.richtung))) / dt;
    this.tempo = v.speed;
    this.richtung = v.heading;
    const boden = this.ort.untergrund(v.x, v.y);
    const fest = boden === 'stein' || boden === 'holz';
    const rollen = Math.min(1, tempo / 240);
    this.ton.schleife('rollen', 'rollen', { laut: fest ? rollen * (m ? 0.9 : 0.45) : 0, tempo: 0.7 + 0.6 * rollen });
    this.ton.schleife('rollenKies', 'rollenKies', { laut: fest ? 0 : Math.min(1, tempo / 130) * (boden === 'kies' ? 1 : 0.5), tempo: 0.6 + 0.6 * rollen });
    if (!m) {
      // Fahrrad: Beim Ausrollen tickt der Freilauf, beim Treten ist nur leise die Kette zu hören.
      const rollt = beschl < 20;
      this.ton.schleife('freilauf', 'freilauf', { laut: tempo < 8 ? 0 : rollt ? 0.9 : 0.25, tempo: 0.35 + 1.5 * a });
      return a * 0.5;
    }
    // Reifen: hartes Bremsen oder schnelle, enge Kurven auf festem Boden. Nur Autos quietschen.
    const auto = m.art === 'klein' || m.art === 'sport' || m.art === 'diesel';
    const bremst = -beschl > p.brakeDecel * 0.7 && a > 0.3 ? Math.min(1, a + 0.2) : 0;
    const kurve = Math.max(0, Math.min(1, (drehung * tempo - 430) / 260));
    this.ton.schleife('quietschen', 'quietschen', { laut: auto && fest ? 0.8 * Math.max(bremst, kurve) : 0, tempo: 0.88 + 0.2 * a }, 0.05);

    if (this.bisStart > 0) {
      const vorher = this.bisStart;
      this.bisStart -= dt;
      if (vorher > 0.5 && this.bisStart <= 0.5) this.ton.spieleWelt(['lkw', 'traktor', 'diesel'].includes(m.art) ? 'anlasserDiesel' : 'anlasser');
      // Wer sofort Gas gibt, wartet nicht auf den Klang.
      if (tempo > 25) this.bisStart = 0;
      if (this.bisStart > 0) return 0;
    }
    const { drehzahl, last } = this.getriebe!.schritt(dt, a, beschl / p.accel);
    const laut = m.laut * (0.7 + 0.3 * a);
    this.ton.schleife('motor:leer', `${m.art}Leer`, { laut: laut * (1 - last), tempo: m.tempo * drehzahl }, 0.05);
    this.ton.schleife('motor:last', `${m.art}Last`, { laut: laut * last, tempo: m.tempo * drehzahl }, 0.05);
    return a;
  }
}
