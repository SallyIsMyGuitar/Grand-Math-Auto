// OV-2/OV-3: glatter Stil – Stilwahl, Figurenbilder, Aussehen, Chunk-Darstellung ohne DOM.
import { describe, expect, it } from 'vitest';
import { stilWahl } from '../../src/scenes/glatt/stil';
import { bildListe, lehrkraftBilder, zeichneFigur, FIGUR_H, FIGUR_W, type Zeichenflaeche } from '../../src/scenes/glatt/figurGlatt';
import { LEHRKRAFT_AUSSEHEN, SPIELER, passantAussehen, fussballAussehen } from '../../src/scenes/glatt/figurAussehen';
import { glattSpielerBild } from '../../src/scenes/glatt/figurGlatt';
import { TEACHERS } from '../../src/characters/teachers';
import { paintChunk, type PaintContext } from '../../src/scenes/chunks/chunkPainter';
import { loadWorld } from '../../src/world/loadWorld';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';

/** Zählende Attrappe der Canvas-API (alle Methoden als No-op, Koordinaten werden auf den Rahmen geprüft). */
function attrappe(): { ctx: Zeichenflaeche & PaintContext; aufrufe: Record<string, number>; ausserhalb: number } {
  const aufrufe: Record<string, number> = {};
  const st = { ausserhalb: 0 };
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get(t, k: string) {
      if (k in t) return t[k];
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradient;
      if (k === 'createPattern' || k === 'drawImage' || k === 'fillText') return undefined;
      return (...a: number[]) => {
        aufrufe[k] = (aufrufe[k] ?? 0) + 1;
        if ((k === 'arc' || k === 'moveTo' || k === 'lineTo') && (a[0]! < -1 || a[1]! < -1)) st.ausserhalb++;
      };
    },
    set(t, k: string, v) {
      t[k] = v;
      return true;
    },
  });
  return { ctx: ctx as unknown as Zeichenflaeche & PaintContext, aufrufe, get ausserhalb() { return st.ausserhalb; } };
}

describe('OV-E1 Stilwahl', () => {
  it('Standard glatt, im E2E-Build pixel, Parameter überschreibt', () => {
    expect(stilWahl('', false)).toBe('glatt');
    expect(stilWahl('', true)).toBe('pixel');
    expect(stilWahl('?stil=pixel', false)).toBe('pixel');
    expect(stilWahl('?stil=glatt', true)).toBe('glatt');
    expect(stilWahl('?stil=quatsch', false)).toBe('glatt');
  });
});

describe('OV-2 Figuren', () => {
  it('liefert 4 Richtungen × (4 Lauf + 2 Ruhe) mit den Namen der Pixel-Sprites', () => {
    const namen = bildListe().map((b) => b.name);
    expect(namen).toHaveLength(24);
    for (const r of ['o', 's', 'w', 'n']) {
      for (let i = 0; i < 4; i++) expect(namen).toContain(`lauf-${r}-${i}`);
      for (let i = 0; i < 2; i++) expect(namen).toContain(`idle-${r}-${i}`);
    }
    expect(lehrkraftBilder().map((b) => b.name)).toEqual(['0', '1', '2', '3']);
  });

  it('ordnet Spielerbilder (auch Diagonalen der Erprobung) zu', () => {
    expect(glattSpielerBild('shared_fig_spieler_lauf-s-2')).toBe('lauf-s-2');
    expect(glattSpielerBild('shared_fig_spieler-v8_idle-so-1')).toBe('idle-o-1');
    expect(glattSpielerBild('shared_fig_spieler-v8_lauf-nw-0')).toBe('lauf-w-0');
  });

  it('jede Lehrkraft des Katalogs hat ein Aussehen mit Kennzeichen; nur die Spielfigur trägt Rot A2', () => {
    for (const t of TEACHERS) {
      const a = LEHRKRAFT_AUSSEHEN[t.id];
      expect(a, t.id).toBeDefined();
      expect(a!.kennzeichen, t.id).toBe(t.look.accessory);
      expect(a!.jacke).not.toContain('#dc3132');
    }
    expect(SPIELER.jacke).toContain('#dc3132');
    for (let v = 0; v < 16; v++) expect(passantAussehen(v).jacke).not.toContain('#dc3132');
    expect(fussballAussehen(0, 0).jacke).not.toEqual(fussballAussehen(0, 1).jacke);
  });

  it('zeichnet alle Bilder ohne Fehler innerhalb des Rahmens', () => {
    for (const a of [SPIELER, ...Object.values(LEHRKRAFT_AUSSEHEN), passantAussehen(3)]) {
      for (const b of [...bildListe(), ...lehrkraftBilder()]) {
        const m = attrappe();
        zeichneFigur(m.ctx, a, b.pose);
        expect(m.aufrufe.fill ?? 0).toBeGreaterThan(5);
        expect(m.ausserhalb).toBe(0);
      }
    }
    expect(FIGUR_W).toBe(20);
    expect(FIGUR_H).toBe(30);
  });
});

describe('OV-3 Chunk-Darstellung glatt', () => {
  it('zeichnet einen Chunk der Karte ohne DOM (Attrappe) und nutzt Kreise statt Pixelspannen', () => {
    const map = loadWorld(buildZahlenheimSpec());
    const m = attrappe();
    const n = paintChunk(m.ctx, map.renderModel!, { x: 2560, y: 1536, w: 514, h: 514 }, [], 'glatt');
    expect(n).toBeGreaterThan(20);
    expect(m.aufrufe.arc ?? 0).toBeGreaterThan(0);
  });
});
