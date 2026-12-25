// KS-1: Ankleidezimmer – Ausstattung der Spielfigur, Freispielen, Block im Spielstandscode (Version 5), Zeichnung und Looks.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BEDINGUNGEN, completeBegebenheit, decodeProgress, emptyProgress, encodeProgress, encodeProgressRaw, istNeuesSpiel, neuFrei, sameProgress, scoreGoal, setFigur,
  teilFrei, figurFrei, bedingungFuer, type ProgressState,
} from '../../src/progress';
import {
  ALLE_WAHLFELDER, AUSSTATTUNG_ANZAHL, AUSSTATTUNG_BITS, AUSSTATTUNG_BLOCK, AUSSTATTUNG_FELDER, figurSchluessel, gleicheFigur, gueltigeFigur, hatAusstattung,
  normaleFigur, STANDARD_FIGUR, wahlAnzahl, wahlWert, zufallsFigur, type AusstattungFeld, type FigurWahl,
} from '../../src/progress/figur';
import {
  SPIELER_AKZENTE, SPIELER_BRILLEN, SPIELER_HALS, SPIELER_KOPF, SPIELER_MUSTER, SPIELER_RUECKEN, SPIELER_SCHNITTE, spielerAussehen,
} from '../../src/scenes/glatt/figurAussehen';
import { bildListe, SPIELER_RAND, zeichneFigur, type Zeichenflaeche } from '../../src/scenes/glatt/figurGlatt';
import { hutVonOben } from '../../src/scenes/glatt/figurZubehoer';
import { rahmenGroesse, zeichneFahrzeug } from '../../src/scenes/glatt/fahrzeugGlatt';
import { LOOKS, lookAnziehen, lookGetragen } from '../../src/ui/figurLooks';

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Canvas-Attrappe: größte Überschreitung des Rahmens durch Pfadpunkte (Verschiebung und Skalierung berücksichtigt). */
function messen(malen: (c: Zeichenflaeche) => void, r: { x0: number; y0: number; x1: number; y1: number }): { ueber: number; offen: number } {
  let [tx, ty, sx] = [0, 0, 1];
  let ueber = 0;
  let clip = 0;
  const stapel: [number, number, number, number][] = [];
  const pruefe = (x: number, y: number): void => {
    if (clip) return;
    const ax = tx + x * sx;
    const ay = ty + y;
    ueber = Math.max(ueber, r.x0 - ax, ax - r.x1, r.y0 - ay, ay - r.y1);
  };
  const methoden: Record<string, (...a: number[]) => unknown> = {
    save: () => stapel.push([tx, ty, sx, clip]),
    restore: () => ([tx, ty, sx, clip] = stapel.pop()!),
    translate: (x, y) => { tx += x! * sx; ty += y!; },
    scale: (x) => { sx *= x!; },
    clip: () => { clip = 1; },
    moveTo: (x, y) => pruefe(x!, y!),
    lineTo: (x, y) => pruefe(x!, y!),
    quadraticCurveTo: (_a, _b, x, y) => pruefe(x!, y!),
    arc: (x, y, q, a, b) => { if (b! - a! > 6) { pruefe(x! - q!, y! - q!); pruefe(x! + q!, y! + q!); } else pruefe(x!, y! - q!); },
    ellipse: (x, y, a, b) => { pruefe(x! - a!, y! - b!); pruefe(x! + a!, y! + b!); },
    createLinearGradient: () => ({ addColorStop: () => undefined }),
  };
  const c = new Proxy({} as Record<string, unknown>, { get: (t, k: string) => t[k] ?? methoden[k] ?? (() => undefined), set: (t, k: string, v) => ((t[k] = v), true) });
  malen(c as unknown as Zeichenflaeche);
  return { ueber, offen: stapel.length };
}

const listen = { kopf: SPIELER_KOPF, brille: SPIELER_BRILLEN, muster: SPIELER_MUSTER, hals: SPIELER_HALS, ruecken: SPIELER_RUECKEN, schnitt: SPIELER_SCHNITTE, akzent: SPIELER_AKZENTE };
const FREI: FigurWahl = { ...STANDARD_FIGUR, frisur: 5, kopf: 5, brille: 1, muster: 8, hals: 2, ruecken: 3, schnitt: 2, akzent: 6 };

/** Stand, in dem alles freigespielt ist. */
function allesFrei(): ProgressState {
  const s = emptyProgress();
  const teachers = Object.fromEntries(Object.keys(s.teachers).map((id) => [id, { found: true, stars: [true, true, true], special: true }])) as unknown as ProgressState['teachers'];
  return { ...s, xp: 40000, teachers, volltreffer: true, begebenheiten: ['minka', 'strolch', 'ball', 'paket', 'brief', 'drachen'], medaillen: { 'parcours-acker': 3 } };
}

describe('KS-1 Modell', () => {
  it('Anzahlen, Bitbreiten und Listen passen zusammen', () => {
    for (const f of AUSSTATTUNG_FELDER) {
      expect(listen[f], f).toHaveLength(AUSSTATTUNG_ANZAHL[f]);
      expect(2 ** AUSSTATTUNG_BITS[f], f).toBeGreaterThanOrEqual(AUSSTATTUNG_ANZAHL[f]);
    }
    expect(AUSSTATTUNG_FELDER.reduce((n, f) => n + AUSSTATTUNG_BITS[f], 0)).toBeLessThanOrEqual(AUSSTATTUNG_BLOCK);
  });

  it('fehlende und leere Ausstattung sind gleich; Schlüssel der bisherigen Figuren unverändert', () => {
    expect(figurSchluessel({ ...STANDARD_FIGUR, kopf: 0, akzent: 3 })).toBe('0-0-2-1-0-0-0');
    expect(gleicheFigur({ ...STANDARD_FIGUR, kopf: 0 }, undefined)).toBe(true);
    expect(normaleFigur({ ...STANDARD_FIGUR, akzent: 3, brille: 2 })).toEqual({ ...STANDARD_FIGUR, brille: 2 });
    expect(figurSchluessel(FREI)).toBe('0-5-2-1-0-0-0_5-1-8-2-3-2-6');
    expect(gueltigeFigur({ ...FREI, kopf: 13 })).toBe(false);
  });

  it('Zufall zieht nur freie Teile', () => {
    const r = rng(3);
    const leer = emptyProgress();
    let mit = 0;
    for (let i = 0; i < 500; i++) {
      const w = zufallsFigur(r, (f, x) => teilFrei(leer, f, x));
      expect(gueltigeFigur(w)).toBe(true);
      expect(figurFrei(leer, w)).toBe(true);
      if (hatAusstattung(w)) mit++;
    }
    expect(mit).toBeGreaterThan(400);
  });
});

describe('KS-1 Freispielen', () => {
  it('zu Beginn ist alles außer den elf besonderen Teilen frei, am Ende alles', () => {
    expect(BEDINGUNGEN).toHaveLength(11);
    const voll = allesFrei();
    for (const f of ALLE_WAHLFELDER) {
      for (let i = 0; i < wahlAnzahl(f); i++) {
        expect(teilFrei(emptyProgress(), f, i), `${f} ${i}`).toBe(!bedingungFuer(f, i));
        if (!(f === 'kopf' && i >= 11)) expect(teilFrei(voll, f, i), `${f} ${i}`).toBe(true);
      }
    }
  });

  it('verschlossene Teile lassen sich nicht setzen', () => {
    const w = { ...STANDARD_FIGUR, muster: 9 };
    expect(setFigur(emptyProgress(), w).state).toEqual(emptyProgress());
    expect(setFigur({ ...emptyProgress(), volltreffer: true }, w).state.figur).toEqual(w);
  });

  it('meldet neu freigespielte Teile genau beim Erreichen', () => {
    const leer = emptyProgress();
    const tor = scoreGoal(leer).state;
    expect(neuFrei(leer, tor).map((b) => [b.feld, b.wert])).toEqual([['muster', 9]]);
    expect(neuFrei(tor, scoreGoal(tor).state)).toEqual([]);
    let s = leer;
    const gemeldet: string[] = [];
    for (const id of ['minka', 'strolch', 'ball', 'paket', 'brief', 'drachen']) {
      const n = completeBegebenheit(s, id).state;
      gemeldet.push(neuFrei(s, n).map((b) => b.feld).join());
      s = n;
    }
    expect(gemeldet).toEqual(['', '', 'brille', '', '', 'ruecken']);
  });
});

describe('KS-1 Spielstandscode', () => {
  it('Figur ohne Ausstattung behält Version 4 mit 28 Zeichen; mit Ausstattung 32 Zeichen', () => {
    const ohne = { ...emptyProgress(), figur: { ...STANDARD_FIGUR, oberteil: 3 } };
    expect(encodeProgressRaw(ohne)).toHaveLength(28);
    const mit = setFigur(emptyProgress(), FREI).state;
    expect(encodeProgressRaw(mit)).toHaveLength(32);
    expect(decodeProgress(encodeProgress(mit))).toEqual({ ok: true, state: mit });
    expect(istNeuesSpiel(mit)).toBe(true);
    expect(sameProgress(mit, emptyProgress())).toBe(false);
  });

  it('Hin- und Rückweg mit zufälligen Figuren und Fortschritt in mehreren Welten', () => {
    const r = rng(8);
    const voll = allesFrei();
    for (let i = 0; i < 300; i++) {
      const basis: ProgressState = r() < 0.4 ? voll : r() < 0.5 ? emptyProgress() : { ...emptyProgress(), xp: 900, geschichten: undefined, begebenheiten: ['ball'] };
      if (basis.geschichten === undefined) delete (basis as { geschichten?: unknown }).geschichten;
      const state = { ...basis, figur: zufallsFigur(r, () => true) };
      expect(decodeProgress(encodeProgress(state))).toEqual({ ok: true, state });
    }
  });

  it('Standardfigur mit Zubehör geht nicht verloren', () => {
    const state = { ...emptyProgress(), figur: { ...STANDARD_FIGUR, brille: 3 } };
    expect(decodeProgress(encodeProgress(state))).toEqual({ ok: true, state });
  });

  it('erkennt jedes falsche Einzelzeichen', () => {
    const raw = encodeProgressRaw({ ...emptyProgress(), xp: 77, figur: FREI });
    for (let i = 0; i < raw.length; i++) for (const ch of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (ch !== raw[i]) expect(decodeProgress(raw.slice(0, i) + ch + raw.slice(i + 1)).ok, `${i}${ch}`).toBe(false);
  });
});

describe('KS-1 Zeichnung', () => {
  it('nur Farben der Palette v2', () => {
    const palette = new Set([...readFileSync('art/palette/zahlenheim.gpl', 'utf8').matchAll(/#([0-9A-Fa-f]{6})/g)].map((m) => `#${m[1]!.toLowerCase()}`));
    for (const datei of ['src/scenes/glatt/figurZubehoer.ts', 'src/ui/ankleidezimmer.ts']) {
      for (const m of readFileSync(datei, 'utf8').matchAll(/#[0-9a-f]{6}/g)) expect(palette.has(m[0]), `${datei} ${m[0]}`).toBe(true);
    }
  });

  it('jedes Teil in allen Bildern im Rahmen der Spielertextur, Zeichenzustand ausgeglichen', () => {
    const rahmen = { x0: -SPIELER_RAND.seite, y0: -SPIELER_RAND.oben, x1: 20 + SPIELER_RAND.seite, y1: 30 };
    for (const f of AUSSTATTUNG_FELDER as readonly AusstattungFeld[]) {
      for (let i = 1; i < AUSSTATTUNG_ANZAHL[f]; i++) {
        for (const b of bildListe()) {
          const m = messen((c) => zeichneFigur(c, spielerAussehen({ ...STANDARD_FIGUR, muster: 1, [f]: i }), b.pose), rahmen);
          expect(m.ueber, `${f} ${i} ${b.name}`).toBeLessThanOrEqual(0);
          expect(m.offen).toBe(0);
        }
      }
    }
  });

  it('Fahrrad zeigt Hut und Rucksack innerhalb seines Rahmens', () => {
    const { w, h } = rahmenGroesse('fahrrad');
    for (const o of SPIELER_KOPF) {
      const hut = o.teil && hutVonOben(o.teil, SPIELER_AKZENTE[0]!.farbe);
      const a = spielerAussehen();
      const m = messen((c) => zeichneFahrzeug(c, 'fahrrad', undefined, { jacke: a.jacke, haare: a.haare, muetze: false, ...(hut ? { hut } : {}), ruecken: '#dc3132' }), { x0: 0, y0: 0, x1: w, y1: h });
      expect(m.ueber, o.name).toBeLessThanOrEqual(0.5);
    }
  });
});

describe('KS-1 Looks', () => {
  it('gültig, verschieden; neun zu Beginn frei; Körper und Haare bleiben', () => {
    const w: FigurWahl = { ...STANDARD_FIGUR, geschlecht: 1, frisur: 6, haut: 0, haar: 4 };
    expect(new Set(LOOKS.map((l) => figurSchluessel(lookAnziehen(w, l)))).size).toBe(LOOKS.length);
    for (const l of LOOKS) {
      const x = lookAnziehen(w, l);
      expect(gueltigeFigur(x), l.name).toBe(true);
      expect(['geschlecht', 'frisur', 'haut', 'haar'].map((f) => wahlWert(x, f as 'haut'))).toEqual([1, 6, 0, 4]);
      expect(lookGetragen(x, l)).toBe(true);
    }
    expect(LOOKS.filter((l) => figurFrei(emptyProgress(), lookAnziehen(w, l))).length).toBe(9);
  });
});
