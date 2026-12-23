// FA-1: Figurenauswahl – Auswahlmodell, Spielstandscode Version 4, Aussehen und Zeichnung der Spielfigur.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  decodeProgress, emptyProgress, encodeProgress, encodeProgressRaw, istNeuesSpiel, normalizeCode, ProgressStore, sameProgress, setFigur,
  type ProgressState,
} from '../../src/progress';
import {
  eigeneFigur, FIGUR_ANZAHL, FIGUR_BITS, FIGUR_FELDER, figurSchluessel, gleicheFigur, gueltigeFigur, STANDARD_FIGUR, zufallsFigur, type FigurWahl,
} from '../../src/progress/figur';
import {
  SPIELER, SPIELER_FRISUREN, SPIELER_HAARE, SPIELER_HAUT, SPIELER_HOSEN, SPIELER_OBERTEILE, SPIELER_SCHUHE, spielerAussehen,
} from '../../src/scenes/glatt/figurAussehen';
import { bildListe, zeichneFigur, type Zeichenflaeche } from '../../src/scenes/glatt/figurGlatt';
import { rahmenGroesse, zeichneFahrzeug, STANDARD_FAHRER } from '../../src/scenes/glatt/fahrzeugGlatt';
import { HOSEN, JACKEN } from '../../src/scenes/pixelArt/passanten';

const EIGENE: FigurWahl = { geschlecht: 1, frisur: 6, haut: 0, haar: 4, oberteil: 5, hose: 1, schuhe: 7 };
const MAX: FigurWahl = { geschlecht: 1, frisur: 7, haut: 3, haar: 5, oberteil: 7, hose: 7, schuhe: 7 };

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Zählende Canvas-Attrappe; prüft Punkte gegen den Rahmen (mit Verschiebung). */
function attrappe(w: number, h: number): { ctx: Zeichenflaeche; ausserhalb: number; fuellungen: number; farben: Set<string> } {
  const st = { ausserhalb: 0, fuellungen: 0, tx: 0, ty: 0, sx: 1, stapel: [] as [number, number, number][], farben: new Set<string>() };
  const pruefe = (x: number, y: number): void => {
    const ax = st.tx + x * st.sx, ay = st.ty + y;
    // Oben 2,5 px Spielraum: der Dutt der Lehrkräfte ragt im Laufbild seit OV-2 knapp über den Rahmen (unverändert).
    if (ax < -0.5 || ay < -2.5 || ax > w + 0.5 || ay > h + 0.5) st.ausserhalb++;
  };
  const gradient = { addColorStop: (_o: number, c: string) => st.farben.add(c) };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(t, k: string) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient') return () => gradient;
      if (k === 'save') return () => st.stapel.push([st.tx, st.ty, st.sx]);
      if (k === 'restore') return () => ([st.tx, st.ty, st.sx] = st.stapel.pop() ?? [0, 0, 1]);
      if (k === 'translate') return (x: number, y: number) => { st.tx += x * st.sx; st.ty += y; };
      if (k === 'scale') return (x: number) => { st.sx *= x; };
      if (k === 'fill') return () => { st.fuellungen++; if (typeof t.fillStyle === 'string') st.farben.add(t.fillStyle as string); };
      if (k === 'moveTo' || k === 'lineTo') return (x: number, y: number) => pruefe(x, y);
      if (k === 'quadraticCurveTo') return (_cx: number, _cy: number, x: number, y: number) => pruefe(x, y);
      if (k === 'arc') return (x: number, y: number, r: number) => { pruefe(x - r, y - r); pruefe(x + r, y + r); };
      if (k === 'ellipse') return (x: number, y: number, rx: number, ry: number) => { pruefe(x - rx, y - ry); pruefe(x + rx, y + ry); };
      return () => undefined;
    },
    set(t, k: string, v) {
      t[k] = v;
      return true;
    },
  });
  return { ctx: ctx as unknown as Zeichenflaeche, get ausserhalb() { return st.ausserhalb; }, get fuellungen() { return st.fuellungen; }, farben: st.farben };
}

describe('FA-1 Auswahlmodell', () => {
  it('Felder, Anzahlen und Bitbreiten passen zusammen (18 Bit)', () => {
    expect(FIGUR_FELDER).toEqual(['geschlecht', 'frisur', 'haut', 'haar', 'oberteil', 'hose', 'schuhe']);
    for (const f of FIGUR_FELDER) expect(2 ** FIGUR_BITS[f], f).toBeGreaterThanOrEqual(FIGUR_ANZAHL[f]);
    expect(FIGUR_FELDER.reduce((n, f) => n + FIGUR_BITS[f], 0)).toBe(18);
  });

  it('Standardfigur, Gültigkeit, Vergleich, Schlüssel und Zufall', () => {
    expect(gueltigeFigur(STANDARD_FIGUR)).toBe(true);
    expect(gueltigeFigur({ ...STANDARD_FIGUR, haar: 6 })).toBe(false);
    expect(gueltigeFigur({ ...STANDARD_FIGUR, frisur: -1 })).toBe(false);
    expect(gueltigeFigur({ ...STANDARD_FIGUR, hose: 1.5 })).toBe(false);
    expect(gleicheFigur(undefined, STANDARD_FIGUR)).toBe(true);
    expect(eigeneFigur(undefined)).toBe(false);
    expect(eigeneFigur(EIGENE)).toBe(true);
    expect(figurSchluessel(undefined)).toBe('0-0-2-1-0-0-0');
    expect(figurSchluessel(EIGENE)).toBe('1-6-0-4-5-1-7');
    const r = rng(11);
    for (let i = 0; i < 500; i++) expect(gueltigeFigur(zufallsFigur(r))).toBe(true);
    expect(zufallsFigur(() => 0.999999)).toEqual(MAX);
  });
});

describe('FA-1 Fortschritt', () => {
  it('setFigur speichert gültige Auswahl ohne XP und Ereignisse, ignoriert ungültige', () => {
    const s = setFigur(emptyProgress(), EIGENE);
    expect(s.events).toEqual([]);
    expect(s.state.figur).toEqual(EIGENE);
    expect(s.state.xp).toBe(0);
    expect(setFigur(emptyProgress(), { ...EIGENE, schuhe: 8 }).state).toEqual(emptyProgress());
  });

  it('Figur zählt als zu sichernder Fortschritt, aber nicht gegen ein neues Spiel', () => {
    const mit = setFigur(emptyProgress(), EIGENE).state;
    expect(sameProgress(mit, emptyProgress())).toBe(false);
    expect(sameProgress(setFigur(emptyProgress(), STANDARD_FIGUR).state, emptyProgress())).toBe(true);
    expect(istNeuesSpiel(mit)).toBe(true);
    expect(istNeuesSpiel({ ...mit, xp: 10 })).toBe(false);
  });

  it('Store meldet die Änderung und markiert sie als ungesichert', () => {
    const store = new ProgressStore();
    const gemeldet: ProgressState[] = [];
    store.onChange((st) => gemeldet.push(st));
    store.setFigur(STANDARD_FIGUR);
    expect(store.unsaved).toBe(false);
    store.setFigur(EIGENE);
    expect(store.unsaved).toBe(true);
    expect(gemeldet.at(-1)?.figur).toEqual(EIGENE);
    store.setFigur(EIGENE); // unverändert: keine weitere Meldung
    expect(gemeldet).toHaveLength(2);
  });
});

describe('FA-1 Spielstandscode Version 4', () => {
  it('Standardfigur behält den kurzen Code (Version 2 bzw. 3)', () => {
    const s = setFigur(emptyProgress(), STANDARD_FIGUR).state;
    expect(encodeProgressRaw(s)).toHaveLength(20);
    expect(encodeProgressRaw({ ...s, medaillen: { 'zeitfahren-ortsrunde': 2 } })).toHaveLength(24);
    expect(decodeProgress(encodeProgress(s))).toEqual({ ok: true, state: emptyProgress() });
  });

  it('eigene Figur: 28 Zeichen, sieben Vierergruppen, Hin- und Rückweg mit allen Feldern', () => {
    const r = rng(5);
    const basis = emptyProgress();
    for (let i = 0; i < 400; i++) {
      const figur = zufallsFigur(r);
      if (!eigeneFigur(figur)) continue;
      const state: ProgressState = {
        ...basis,
        xp: Math.floor(r() * 50000),
        places: ['ort-besonderer-labor'],
        volltreffer: r() < 0.5 ? true : undefined,
        ...(r() < 0.5 ? { begebenheiten: ['strolch'] } : {}),
        ...(r() < 0.5 ? { medaillen: { 'parcours-acker': 3 as const } } : {}),
        figur,
      };
      if (state.volltreffer === undefined) delete (state as { volltreffer?: boolean }).volltreffer;
      const code = encodeProgress(state);
      expect(code).toMatch(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){7}$/);
      expect(decodeProgress(code)).toEqual({ ok: true, state });
    }
    expect(decodeProgress(encodeProgress({ ...basis, figur: MAX }))).toEqual({ ok: true, state: { ...basis, figur: MAX } });
  });

  it('Eingabe mit Präfix und ohne Gliederung; falsche Länge mit Angabe der gezählten Zeichen', () => {
    const raw = encodeProgressRaw({ ...emptyProgress(), figur: EIGENE });
    expect(normalizeCode(`gma ${raw}`)).toBe(raw);
    expect(decodeProgress(raw)).toMatchObject({ ok: true });
    const kurz = decodeProgress(raw.slice(0, 26));
    expect(kurz).toMatchObject({ ok: false, reason: 'length' });
    expect(kurz.ok ? '' : kurz.message).toContain('stehen 26 Zeichen');
  });

  it('erkennt jedes falsche Einzelzeichen und jede Vertauschung benachbarter Zeichen', () => {
    const raw = encodeProgressRaw({ ...emptyProgress(), xp: 1234, figur: EIGENE });
    const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    for (let i = 0; i < raw.length; i++) {
      for (const ch of alphabet) {
        if (ch === raw[i]) continue;
        const falsch = raw.slice(0, i) + ch + raw.slice(i + 1);
        expect(decodeProgress(falsch).ok, `${i}:${ch}`).toBe(false);
      }
    }
    for (let i = 0; i + 1 < raw.length; i++) {
      if (raw[i] === raw[i + 1]) continue;
      const getauscht = raw.slice(0, i) + raw[i + 1] + raw[i] + raw.slice(i + 2);
      expect(decodeProgress(getauscht).ok, `${i}`).toBe(false);
    }
  });
});

describe('FA-1 Aussehen und Zeichnung', () => {
  const palette = new Set(
    readFileSync('art/palette/zahlenheim.gpl', 'utf8')
      .split('\n')
      .map((l) => /#([0-9A-Fa-f]{6})/.exec(l)?.[1]?.toLowerCase())
      .filter((x): x is string => !!x)
      .map((x) => `#${x}`),
  );

  it('Optionen in der Anzahl des Modells, nur Farben der Palette v2', () => {
    expect(SPIELER_FRISUREN).toHaveLength(FIGUR_ANZAHL.frisur);
    expect(SPIELER_HAUT).toHaveLength(FIGUR_ANZAHL.haut);
    expect(SPIELER_HAARE).toHaveLength(FIGUR_ANZAHL.haar);
    expect(SPIELER_OBERTEILE).toHaveLength(FIGUR_ANZAHL.oberteil);
    expect(SPIELER_HOSEN).toHaveLength(FIGUR_ANZAHL.hose);
    expect(SPIELER_SCHUHE).toHaveLength(FIGUR_ANZAHL.schuhe);
    expect(new Set(SPIELER_FRISUREN.map((f) => f.frisur)).size).toBe(8);
    const alle = [SPIELER_HAUT, SPIELER_HAARE, SPIELER_OBERTEILE, SPIELER_HOSEN, SPIELER_SCHUHE].flatMap((l) => l.flatMap((o) => (typeof o.farbe === 'string' ? [o.farbe] : [...o.farbe])));
    for (const c of alle) expect(palette.has(c), c).toBe(true);
  });

  it('Standardauswahl ergibt die bisherige Spielfigur (rote Jacke, braunes Haar, Schirmmütze, männlich)', () => {
    expect(SPIELER.jacke).toEqual(['#9a3324', '#dc3132', '#ea6634']);
    expect(SPIELER.haare).toEqual(['#4e3524', '#7a5434', '#a87c4e']);
    expect(SPIELER.haut).toEqual(['#c68b62', '#ebc09b']);
    expect(SPIELER.hose).toBe('#2e2c36');
    expect(SPIELER.frisur).toBe('muetze');
    expect(SPIELER.koerper).toBe('m');
    expect(STANDARD_FAHRER.jacke).toEqual(SPIELER.jacke);
  });

  it('Oberteile der Spielfigur kommen bei Fußgängern nicht vor (Erkennbarkeit in der Menge)', () => {
    const passanten = new Set(JACKEN.map((j) => j[1]));
    for (const o of SPIELER_OBERTEILE) expect(passanten.has(o.farbe[1]), o.name).toBe(false);
    expect(HOSEN).toContain(SPIELER_HOSEN[0]!.farbe);
  });

  it('jede Frisur, beide Körperformen, alle Bilder: im Rahmen, Schuhfarbe gezeichnet', () => {
    for (let frisur = 0; frisur < FIGUR_ANZAHL.frisur; frisur++) {
      for (const geschlecht of [0, 1]) {
        const a = spielerAussehen({ ...EIGENE, frisur, geschlecht });
        for (const b of bildListe()) {
          const m = attrappe(20, 30);
          zeichneFigur(m.ctx, a, b.pose);
          expect(m.ausserhalb, `${a.frisur}/${geschlecht}/${b.name}`).toBe(0);
          expect(m.fuellungen).toBeGreaterThan(8);
          expect(m.farben.has(a.schuhe!), `${b.name} Schuhe`).toBe(true);
        }
      }
    }
  });

  it('Fahrrad mit Fahrer im Aussehen der Figur bleibt im Rahmen (mit und ohne Mütze)', () => {
    const { w, h } = rahmenGroesse('fahrrad');
    for (const muetze of [true, false]) {
      const m = attrappe(w, h);
      zeichneFahrzeug(m.ctx, 'fahrrad', undefined, { jacke: SPIELER_OBERTEILE[2]!.farbe, haare: SPIELER_HAARE[4]!.farbe, muetze });
      expect(m.ausserhalb).toBe(0);
      expect(m.farben.has(SPIELER_HAARE[4]!.farbe[1])).toBe(true);
    }
  });
});
