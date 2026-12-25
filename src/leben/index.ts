import type { Colliders } from '../world/collision';
import type { WorldSpecV2 } from '../world/spec/types';
import type { Rect } from '../world/types';
import { FeldTraktor } from './traktor';
import { TierSim, type HerdenSpec, type TierArt, type WesenArt } from './tiere';
import { ZugSim } from './zug';
import { FischSim, VogelSim } from './voegel';
import { STIMMUNG } from './stimmung';
import { STATISTEN, STATIST_RADIUS } from './kulissen';

export { FeldTraktor } from './traktor';
export { TierSim, TIER_WERTE, type Tier, type TierArt } from './tiere';
export { ZugSim } from './zug';
export { FischSim, VogelSim, SPRUNG_DAUER, type Schwarm, type Vogel } from './voegel';

/**
 * BE-1 – Leben am Ortsrand (Game Director 19.12.2026): Traktor auf dem Acker Ost, Kühe, Schafe, Enten und Hund. Die Gebiete
 * hängen an Geländeflächen bzw. Plätzen der Kartenquelle; fehlt eine Fläche (andere Karten), entfällt der Teil.
 */
export class LebenSim {
  readonly traktoren: FeldTraktor[];
  readonly tiere: TierSim;
  /** IM-3: Festbesuch und Weinlese in den Welten 3 und 4. */
  readonly personen: TierSim;
  /** TB: Personen mit festem Platz als unverrückbare Körper. */
  private readonly statisten: readonly { x: number; y: number; r: number }[];
  /** BE-2: Regionalzug auf dem Bahndamm (null ohne Bahnfläche). */
  readonly zug: ZugSim | null;
  /** BE-3: Vogelschwärme auf Plätzen und Wiesen. */
  readonly voegel: VogelSim;
  /** BE-3: springende Fische im Weiher (null ohne Weiher). */
  readonly fische: FischSim | null;

  constructor(spec: WorldSpecV2, kollision: Colliders, seed = 'zahlenheim-leben') {
    const terr = (id: string): Rect | undefined => spec.terrain?.find((t) => t.id === id)?.rect;
    const platz = (id: string): Rect | undefined => spec.plazas?.find((p) => p.id === id)?.rect;
    const ost1 = terr('gelaende-acker-ost-1');
    const ost2 = terr('gelaende-acker-ost-2');
    this.traktoren = ost1 && ost2 ? [new FeldTraktor('traktor-acker-ost', vereinige(ost1, ost2))] : [];
    const stimmung = STIMMUNG[spec.id];
    if (stimmung?.acker) this.traktoren.push(new FeldTraktor(`traktor-${spec.id}`, stimmung.acker));

    this.statisten = (STATISTEN[spec.id] ?? []).filter((s) => !s.gezeichnet).map(({ x, y }) => ({ x, y, r: STATIST_RADIUS }));

    const herden: HerdenSpec[] = [];
    const huegel = terr('gelaende-huegel');
    if (huegel) herden.push({ id: 'kuh', art: 'kuh', anzahl: 4, gebiet: { x: huegel.x + 32, y: huegel.y + 56, w: 260, h: 150 }, namen: TIER_NAMEN.kuh });
    const park = platz('stadtpark');
    if (park) herden.push({ id: 'schaf', art: 'schaf', anzahl: 6, gebiet: { x: park.x + 240, y: park.y + park.h + 100, w: 440, h: 96 }, namen: TIER_NAMEN.schaf });
    const weiher = terr('gelaende-weiher');
    if (weiher) herden.push({ id: 'ente', art: 'ente', anzahl: 5, gebiet: entenGebiet(spec, weiher) });
    const teich = spec.props?.find((p) => p.id === 'stadtparkteich')?.rect;
    if (teich) herden.push({ id: 'teichente', art: 'ente', anzahl: 3, gebiet: { x: teich.x + 14, y: teich.y + 14, w: teich.w - 28, h: teich.h - 48 } });
    const spielplatz = platz('spielplatz');
    if (spielplatz) herden.push({ id: 'hund', art: 'hund', anzahl: 1, gebiet: spielplatz, namen: TIER_NAMEN.hund });
    herden.push(...(stimmung?.tiere ?? []));
    this.personen = new TierSim(stimmung?.personen ?? [], kollision, `${seed}-personen`);
    this.tiere = new TierSim(herden, kollision, `${seed}-tiere`);
    const bahn = terr('gelaende-bahn');
    const uebergang = spec.roads?.find((r) => r.id === 'ausfall-ost' || r.id === 'bahnuebergang');
    this.zug = bahn && uebergang ? new ZugSim(bahn, uebergang.at) : null;
    // Futterplätze: Plätze und Wiesen ohne Spielgeräte im Weg (Vögel haben keine Kollision).
    const futter = ['markt', 'kirchplatz', 'schulhof', 'bibliotheksgarten', 'stadtpark', 'hinterhof', 'x-platz', 'bahnhofplatz', 'siedlungspark', 'hafenplatz', 'felsenkanzel'].map(platz).filter((r): r is Rect => !!r);
    const wiese = huegel ? [{ x: huegel.x + 330, y: huegel.y + 60, w: 180, h: 120 }] : [];
    const kai = terr('gelaende-kai');
    this.voegel = new VogelSim([...futter, ...wiese, ...(kai ? [kai] : [])], 4, `${seed}-voegel`);
    this.fische = weiher ? new FischSim(weiher, `${seed}-fische`) : null;
  }

  /** `stoerer`: Spielfigur bzw. gesteuertes Fahrzeug, das Vögel aufschreckt (null im Innenraum). */
  step(dt: number, spieler: { x: number; y: number; r: number } | null, hindernisse: readonly { x: number; y: number; r: number }[], stoerer: { x: number; y: number } | null = spieler): void {
    for (const t of this.traktoren) t.step(dt, hindernisse);
    this.tiere.step(dt, spieler);
    this.personen.step(dt, spieler);
    this.zug?.step(dt);
    this.voegel.step(dt, stoerer ? [stoerer] : []);
    this.fische?.step(dt);
  }

  kreise(): { x: number; y: number; r: number }[] {
    return [...this.traktoren.flatMap((t) => t.kreise()), ...this.tiere.kreise(), ...this.personen.kreise(), ...this.statisten];
  }

  rechtecke(): Rect[] {
    return [...this.traktoren.map((t) => t.rechteck()), ...this.tiere.rechtecke(), ...this.personen.rechtecke()];
  }
}

/** IM-2: Auf dem Badesee bleiben die Enten im Nordwesten, damit ihnen die Ruderboote nicht begegnen. */
function entenGebiet(spec: WorldSpecV2, w: Rect): Rect {
  if (spec.id === 'termstadt') return { x: w.x + 14, y: w.y + 14, w: w.w * 0.28, h: w.h * 0.45 };
  return { x: w.x + 14, y: w.y + 14, w: w.w - 28, h: w.h - 28 };
}

function vereinige(a: Rect, b: Rect): Rect {
  const x = Math.min(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const x2 = Math.max(a.x + a.w, b.x + b.w);
  const y2 = Math.min(a.y + a.h, b.y + b.h);
  return { x, y, w: x2 - x, h: y2 - y };
}

/** Namen der ansprechbaren Tiere (Enten sind im Wasser nicht erreichbar). */
export const TIER_NAMEN: Readonly<Partial<Record<TierArt, readonly string[]>>> = {
  kuh: ['Kuh Berta', 'Kuh Lotte', 'Kuh Resi', 'Kuh Emma'],
  schaf: ['Schaf Wolke', 'Schaf Flocke', 'Schaf Bommel', 'Schaf Krause', 'Schaf Lämmchen', 'Schaf Watte'],
  hund: ['Hund Bello'],
};

/** Was beim Ansprechen eines Tiers erscheint (kein Mathematikinhalt). */
export const TIER_SAETZE: Readonly<Record<'kuh' | 'schaf' | 'hund', readonly string[]>> = {
  kuh: [
    'Muuuh! Die Kuh schaut dich an und kaut gemütlich weiter.',
    'Muuh. Die Kuh schnuppert an deinem Ärmel.',
    'Die Kuh wedelt mit dem Schwanz eine Fliege weg. Muuuh!',
    'Muh! Vom Hügel aus hat die Kuh den besten Blick auf Zahlenheim.',
  ],
  schaf: [
    'Mäh! Das Schaf ist ganz schön flauschig.',
    'Määäh. Das Schaf knabbert lieber am Gras unter den Obstbäumen.',
    'Das Schaf schüttelt seine Wolle. Mäh!',
    'Mäh! Ein Apfel liegt im Gras, das Schaf hat ihn schon im Blick.',
    'Määh. Das Schaf blinzelt dich müde an.',
    'Mäh! Das jüngste Schaf hüpft einmal kurz in die Luft.',
  ],
  hund: ['Wuff! Bello wedelt mit dem Schwanz und will spielen.'],
};

export function tierSatz(art: WesenArt, index: number): string {
  if (art === 'ente') return 'Quak!';
  if (art === 'reh' || art === 'person' || art === 'statist') return '';
  const liste = TIER_SAETZE[art];
  return liste[index % liste.length]!;
}
