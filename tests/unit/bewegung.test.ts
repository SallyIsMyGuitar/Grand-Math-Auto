// P1 (Spieltest Wurzelburg): Die Spielfigur gleitet an kleinen Hindernissen vorbei, statt daran hängen zu bleiben.
import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { createPlayer, stepPlayer } from '../../src/entities/player';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { InputState } from '../../src/input/InputState';
import { joystickVector } from '../../src/input/joystick';
import { KeyboardSource } from '../../src/input/keyboard';
import { circleOverlapsAny, KLEIN_BREITE, type Colliders } from '../../src/world/collision';
import { weltSelection } from '../../src/world/maps';
import { createColliderSet } from '../../src/world/spatialIndex';
import type { Rect } from '../../src/world/types';
import { WELT_IDS } from '../../src/world/welten';

const DT = 1 / 60;
const R = PLAYER.radius;
const RICHTUNGEN = [
  { taste: 'KeyD', x: 1, y: 0 },
  { taste: 'KeyA', x: -1, y: 0 },
  { taste: 'KeyS', x: 0, y: 1 },
  { taste: 'KeyW', x: 0, y: -1 },
] as const;
type Richtung = (typeof RICHTUNGEN)[number];
type Achse = { x: number; y: number };

const tastatur = (r: Richtung): Achse => {
  const input = new InputState();
  new KeyboardSource(input).handleKey(r.taste, true);
  return input.getAxis();
};
/** Daumen am Joystick, um `grad` gegen die Richtung verdreht. */
const joystick = (r: Richtung, grad: number, auslenkung = 60): Achse => {
  const w = Math.atan2(r.y, r.x) + (grad * Math.PI) / 180;
  return joystickVector(Math.cos(w) * auslenkung, Math.sin(w) * auslenkung, 60);
};

/** Halbe Trefferbreite quer zur Laufrichtung: Bis zu diesem Versatz berührt die Figur das Hindernis. */
const halbeBreite = (h: Rect, r: Richtung): number => (r.x !== 0 ? h.h : h.w) / 2 + R;
const ANLAUF = 12;

const start = (h: Rect, r: Richtung, anteil: number): Achse => {
  const quer = anteil * halbeBreite(h, r);
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  return r.x !== 0
    ? { x: cx - r.x * (h.w / 2 + R + ANLAUF), y: cy + quer }
    : { x: cx + quer, y: cy - r.y * (h.h / 2 + R + ANLAUF) };
};

/** Läuft auf das Hindernis zu. Vorbei ist sie, wenn sie ganz dahinter steht; durchdrungen wird nie etwas. */
function anlaufen(h: Rect, r: Richtung, anteil: number, achse: Achse, colliders: Colliders, spiel = 0.02): { vorbei: boolean; durchdrungen: boolean; zuSchnell: boolean } {
  const s = start(h, r, anteil);
  const p = createPlayer(s.x, s.y);
  const tief = r.x !== 0 ? h.w : h.h;
  const sekunden = ((ANLAUF + tief + 2 * R + 2 * halbeBreite(h, r)) / PLAYER.speed / Math.hypot(achse.x, achse.y)) * 1.5;
  let durchdrungen = false;
  let zuSchnell = false;
  for (let t = 0; t < sekunden; t += DT) {
    const { x, y } = p;
    stepPlayer(p, achse.x, achse.y, DT, colliders);
    if (circleOverlapsAny(p.x, p.y, R - spiel, colliders)) durchdrungen = true;
    if (Math.hypot(p.x - x, p.y - y) > PLAYER.speed * DT + 0.02) zuSchnell = true;
    const weit = r.x !== 0 ? (p.x - (h.x + h.w / 2)) * r.x : (p.y - (h.y + h.h / 2)) * r.y;
    if (weit >= tief / 2 + R) return { vorbei: true, durchdrungen, zuSchnell };
  }
  return { vorbei: false, durchdrungen, zuSchnell };
}

describe('Vorbeigleiten an kleinen Hindernissen (P1)', () => {
  const formen: [string, Rect][] = [
    ['Poller', { x: 500, y: 500, w: 6, h: 6 }],
    ['Baum', { x: 500, y: 500, w: 10, h: 10 }],
    ['Bank', { x: 500, y: 500, w: 34, h: 12 }],
    ['Marktstand', { x: 500, y: 500, w: 44, h: 26 }],
    ['Zelt', { x: 500, y: 500, w: 66, h: 78 }],
    ['größtes kleines Hindernis', { x: 500, y: 500, w: KLEIN_BREITE, h: KLEIN_BREITE }],
  ];
  const versetzt = [-0.95, -0.7, -0.5, -0.35, 0.35, 0.5, 0.7, 0.95];

  it.each(formen)('%s: versetztes Auftreffen führt vorbei, mit Tastatur und Joystick', (_, h) => {
    for (const r of RICHTUNGEN) {
      const achsen = { tastatur: tastatur(r), joystick: joystick(r, 0), 'joystick 7° links': joystick(r, -7), 'joystick 7° rechts': joystick(r, 7), 'joystick halb': joystick(r, 0, 35) };
      for (const [name, achse] of Object.entries(achsen)) {
        for (const anteil of versetzt) {
          expect(anlaufen(h, r, anteil, achse, [h]), `${name} ${r.taste} Versatz ${anteil}`).toEqual({ vorbei: true, durchdrungen: false, zuSchnell: false });
        }
      }
    }
  });

  it.each(formen)('%s: genau frontal bleibt die Figur davor stehen', (_, h) => {
    for (const r of RICHTUNGEN) {
      for (const achse of [tastatur(r), joystick(r, 0)]) expect(anlaufen(h, r, 0, achse, [h])).toEqual({ vorbei: false, durchdrungen: false, zuSchnell: false });
    }
  });

  it('gleitet zur näheren Seite; deutliches Lenken gibt die Seite vor', () => {
    const h: Rect = { x: 500, y: 500, w: 44, h: 44 };
    const seite = (anteil: number, grad: number): number => {
      const r = RICHTUNGEN[0];
      const p = createPlayer(start(h, r, anteil).x, start(h, r, anteil).y);
      const a = joystick(r, grad);
      for (let i = 0; i < 90; i++) stepPlayer(p, a.x, a.y, DT, [h]);
      return Math.sign(p.y - 522);
    };
    expect(seite(0.4, 0)).toBe(1);
    expect(seite(-0.4, 0)).toBe(-1);
    expect(seite(0.4, -15)).toBe(-1);
    expect(seite(-0.4, 15)).toBe(1);
  });

  it('an einer Wand bleibt die Figur stehen, auch neben einer Ecke', () => {
    const wand: Rect = { x: 500, y: 500, w: 20, h: KLEIN_BREITE + 1 };
    for (const anteil of [0, 0.35, 0.6]) {
      const s = start(wand, RICHTUNGEN[0], anteil);
      const p = createPlayer(s.x, s.y);
      for (let i = 0; i < 120; i++) stepPlayer(p, 1, 0, DT, [wand]);
      expect(p.x).toBeCloseTo(500 - R);
      expect(p.y).toBeCloseTo(s.y);
    }
  });

  it('gleitet nicht seitlich, wenn es dahinter nicht weitergeht (Brett an einer Hauswand)', () => {
    const brett: Rect = { x: 500, y: 500, w: 6, h: 34 };
    const wand: Rect = { x: 507, y: 300, w: 20, h: 400 };
    const p = createPlayer(480, 527);
    for (let i = 0; i < 120; i++) stepPlayer(p, 1, 0, DT, [brett, wand]);
    expect(p.y).toBeCloseTo(527);
  });

  it('nebeneinander stehende kleine Hindernisse: kein Zittern, keine Durchdringung, Liste und Index gleich', () => {
    const rects: Rect[] = [];
    for (let i = 0; i < 60; i++) rects.push({ x: 100 + ((i * 97) % 700), y: 100 + ((i * 61) % 500), w: 10 + ((i * 7) % 60), h: 10 + ((i * 11) % 50) });
    const set = createColliderSet(rects, 64);
    for (let y0 = 90; y0 < 640; y0 += 7) {
      const a = createPlayer(60, y0);
      const b = createPlayer(60, y0);
      if (circleOverlapsAny(a.x, a.y, R, rects)) continue;
      let vorher = 0;
      let wechsel = 0;
      for (let i = 0; i < 700; i++) {
        const y = a.y;
        stepPlayer(a, 1, 0, DT, rects);
        stepPlayer(b, 1, 0, DT, set);
        const dy = Math.sign(Math.round((a.y - y) * 100));
        if (dy !== 0 && vorher !== 0 && dy !== vorher) wechsel++;
        if (dy !== 0) vorher = dy;
      }
      expect({ x: b.x, y: b.y }).toEqual({ x: a.x, y: a.y });
      expect(wechsel, `Start y ${y0}`).toBeLessThan(15);
    }
  });
});

describe.each(WELT_IDS)('Vorbeigleiten in der Welt (P1): %s', (welt) => {
  const core = new GameCore(weltSelection(welt)!.load(), {});
  const draussen = core.map.playerColliders;
  const rects = 'rects' in draussen ? draussen.rects : draussen;
  const klein = (h: Rect): boolean => Math.max(h.w, h.h) <= KLEIN_BREITE;
  const orte: { h: Rect; colliders: Colliders }[] = [
    ...rects.filter(klein).map((h) => ({ h, colliders: draussen })),
    ...core.interiors.flatMap((i) => i.furniture.map((f) => f.rect).filter(klein).map((h) => ({ h, colliders: i.colliders }))),
  ];
  /** Freistehend: ringsum Platz für die Figur, davor der Anlauf und dahinter der Austritt. */
  const freistehend = ({ h, colliders }: (typeof orte)[number]): boolean => {
    const liste = 'rects' in colliders ? colliders.rects : colliders;
    const m = 2 * R + ANLAUF;
    return liste.every((o) => o === h || o.x >= h.x + h.w + m || o.x + o.w <= h.x - m || o.y >= h.y + h.h + m || o.y + o.h <= h.y - m);
  };

  it('Versatz ab 35 % führt an jedem freistehenden kleinen Hindernis vorbei, draußen und in Räumen', () => {
    const frei = orte.filter(freistehend);
    expect(frei.length).toBeGreaterThan(50);
    const fehler: string[] = [];
    for (const { h, colliders } of frei) {
      for (const r of RICHTUNGEN) {
        for (const anteil of [-0.9, -0.6, -0.35, 0.35, 0.6, 0.9]) {
          const e = anlaufen(h, r, anteil, tastatur(r), colliders);
          if (!e.vorbei || e.durchdrungen || e.zuSchnell) fehler.push(`${h.x},${h.y} ${h.w}×${h.h} ${r.taste} ${anteil} ${JSON.stringify(e)}`);
        }
      }
    }
    expect(fehler).toEqual([]);
  }, 60_000);

  // In Lücken, die knapp schmaler sind als die Figur, lässt die Kollisionsauflösung seit jeher bis zu 1 px Überlappung zu.
  it('auch zwischen eng stehenden Hindernissen läuft die Figur durch nichts hindurch', () => {
    const fehler: string[] = [];
    for (const { h, colliders } of orte) {
      for (const r of RICHTUNGEN) {
        for (const anteil of [-0.6, -0.2, 0, 0.35, 0.8]) {
          const s = start(h, r, anteil);
          if (circleOverlapsAny(s.x, s.y, R, colliders)) continue;
          const e = anlaufen(h, r, anteil, tastatur(r), colliders, 1.01);
          if (e.durchdrungen) fehler.push(`${h.x},${h.y} ${h.w}×${h.h} ${r.taste} ${anteil}`);
        }
      }
    }
    expect(fehler).toEqual([]);
  }, 60_000);

  it('jede Außentür öffnet beim Draufgehen, auch seitlich versetzt', () => {
    const zu: string[] = [];
    for (const tuer of core.doors) {
      const nx = -Math.cos(tuer.outsideFacing);
      const ny = -Math.sin(tuer.outsideFacing);
      for (const versatz of [-8, -4, 0, 4, 8]) {
        core.interiorId = null;
        core.step(DT, NO_INPUT);
        core.player.x = tuer.outside.x - ny * versatz;
        core.player.y = tuer.outside.y + nx * versatz;
        for (let i = 0; i < 40 && core.interiorId === null; i++) core.step(DT, { ...NO_INPUT, axisX: Math.round(nx), axisY: Math.round(ny) });
        if (core.interiorId !== tuer.interiorId) zu.push(`${tuer.id} ${versatz}`);
      }
    }
    core.interiorId = null;
    expect(zu).toEqual([]);
  }, 60_000);
});
