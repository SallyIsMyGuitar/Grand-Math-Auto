// ZH-22: vorläufige Vektorfiguren der Lehrkräfte (AK-22-1) und deterministische Idle-Animation (AK-22-3), ohne Phaser.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  FIGURE_BOUNDS, POSE_COUNT_MAX, POSE_COUNT_MIN, POSE_STEPS, accessoryOnly, idHash, idlePose, idleRhythm, teacherFigureShapes, type FigureShape,
} from '../../src/characters/figure';
import { teacherOverviewSvg } from '../../src/characters/figureSvg';
import { TEACHERS } from '../../src/characters/teachers';
import { WURZELBURG_TEACHER_CHARACTERS } from '../../src/characters/welten34';
import { TEACHER_ACCESSORIES, type TeacherAccessory } from '../../src/characters/types';

const REST = { bob: 0, sway: 0, blink: false };
const points = (s: FigureShape): { x: number; y: number }[] => {
  switch (s.t) {
    case 'ellipse': return [{ x: s.cx - s.rx, y: s.cy - s.ry }, { x: s.cx + s.rx, y: s.cy + s.ry }];
    case 'rect': return [{ x: s.x, y: s.y }, { x: s.x + s.w, y: s.y + s.h }];
    case 'circle': return [{ x: s.cx - s.r, y: s.cy - s.r }, { x: s.cx + s.r, y: s.cy + s.r }];
    default: return s.pts;
  }
};
/** Farbunabhängige Form (Farben auf eine Konstante gesetzt): die Silhouette allein muss unterscheiden. */
const monochrome = (shapes: FigureShape[]): string =>
  JSON.stringify(shapes, (k, v) => (k === 'fill' || k === 'color' ? 0 : v));

describe('Lehrkraftfiguren: Form und Unterscheidbarkeit (AK-22-1)', () => {
  it('jede der acht Lehrkräfte hat eine Figur aus dem Katalog; keine Assets, nur Formen', () => {
    expect(TEACHERS).toHaveLength(8);
    for (const t of TEACHERS) {
      const shapes = teacherFigureShapes(t.look, REST);
      expect(shapes.length, t.id).toBeGreaterThan(8);
      expect(shapes.every((s) => ['ellipse', 'rect', 'circle', 'poly', 'line'].includes(s.t)), t.id).toBe(true);
    }
  });

  it('alle zwanzig Kennzeichen sind vorhanden, die acht aus Zahlenheim im Katalog je einmal vergeben', () => {
    expect(new Set(TEACHERS.map((t) => t.look.accessory)).size).toBe(8);
    expect(new Set(TEACHER_ACCESSORIES).size).toBe(20);
    for (const a of TEACHER_ACCESSORIES) expect(accessoryOnly(a).length, a).toBeGreaterThan(1);
  });

  it('Farbe ist nie das einzige Merkmal: bei gleicher Farbe unterscheiden sich alle Figurenpaare in der Form', () => {
    const sigs = TEACHERS.map((t) => monochrome(teacherFigureShapes({ ...t.look, color: 0x808080 }, REST)));
    expect(new Set(sigs).size).toBe(8);
    const acc = TEACH_ACC.map((a) => monochrome(accessoryOnly(a)));
    expect(new Set(acc).size).toBe(20);
  });

  it('die Hauptfarben der Figuren sind paarweise verschieden (zusätzliches Merkmal, kein alleiniges)', () => {
    expect(new Set(TEACHERS.map((t) => t.look.color)).size).toBe(8);
  });

  it('alle Formen liegen in den dokumentierten Figurgrenzen, in jeder Pose des Zyklus', () => {
    for (const t of [...TEACHERS, ...WURZELBURG_TEACHER_CHARACTERS]) {
      const { count } = idleRhythm(t.id);
      for (let i = 0; i < count; i++) {
        for (const s of teacherFigureShapes(t.look, idlePose(t.id, i * POSE_STEPS))) {
          for (const p of points(s)) {
            expect(p.x, `${t.id} x`).toBeGreaterThanOrEqual(FIGURE_BOUNDS.minX);
            expect(p.x, `${t.id} x`).toBeLessThanOrEqual(FIGURE_BOUNDS.maxX);
            expect(p.y, `${t.id} y`).toBeGreaterThanOrEqual(FIGURE_BOUNDS.minY);
            expect(p.y, `${t.id} y`).toBeLessThanOrEqual(FIGURE_BOUNDS.maxY);
          }
        }
      }
    }
  });

  it('keine Zahl der Form ist NaN oder unendlich; Farben liegen im RGB-Bereich', () => {
    for (const t of TEACHERS) {
      for (const s of teacherFigureShapes(t.look, idlePose(t.id, 37))) {
        for (const p of points(s)) expect(Number.isFinite(p.x) && Number.isFinite(p.y), t.id).toBe(true);
        const c = s.t === 'line' ? s.color : s.fill;
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThanOrEqual(0xffffff);
      }
    }
  });
});

describe('Idle-Animation: deterministisch und nur aus Simulationsschritten (AK-22-3)', () => {
  it('gleiche Eingabe liefert gleiche Pose und gleiche Formen (reine Funktion)', () => {
    for (const t of TEACHERS) {
      for (const steps of [0, 1, 59, 600, 12345]) {
        expect(idlePose(t.id, steps)).toEqual(idlePose(t.id, steps));
        expect(JSON.stringify(teacherFigureShapes(t.look, idlePose(t.id, steps)))).toBe(JSON.stringify(teacherFigureShapes(t.look, idlePose(t.id, steps))));
      }
    }
  });

  it('die Pose wechselt nur alle POSE_STEPS Schritte und ist periodisch', () => {
    for (const t of TEACHERS) {
      const { count } = idleRhythm(t.id);
      expect(count).toBeGreaterThanOrEqual(POSE_COUNT_MIN);
      expect(count).toBeLessThanOrEqual(POSE_COUNT_MAX);
      const cycle = count * POSE_STEPS;
      for (let s = 0; s < cycle; s += 1) {
        expect(idlePose(t.id, s).index, `${t.id} ${s}`).toBe(idlePose(t.id, s - (s % POSE_STEPS)).index);
        expect(idlePose(t.id, s + cycle)).toEqual(idlePose(t.id, s));
      }
      const indexes = new Set(Array.from({ length: count }, (_, i) => idlePose(t.id, i * POSE_STEPS).index));
      expect(indexes.size).toBe(count); // jede Pose genau einmal je Zyklus
    }
  });

  it('die Bewegung ist wahrnehmbar, aber klein (Atmung ≤ 1,2 px, Pendeln ≤ 1,6 px) und der Lidschlag kommt vor', () => {
    for (const t of TEACHERS) {
      const { count } = idleRhythm(t.id);
      const poses = Array.from({ length: count }, (_, i) => idlePose(t.id, i * POSE_STEPS));
      expect(Math.max(...poses.map((p) => Math.abs(p.bob)))).toBeGreaterThan(0.5);
      expect(Math.max(...poses.map((p) => Math.abs(p.bob)))).toBeLessThanOrEqual(1.2);
      expect(Math.max(...poses.map((p) => Math.abs(p.sway)))).toBeLessThanOrEqual(1.6);
      expect(poses.filter((p) => p.blink).length).toBe(2);
    }
  });

  it('der Rhythmus hängt nur von der Kennung ab (nicht von Katalogreihenfolge oder Reihenfolge der Aufrufe)', () => {
    const forward = TEACHERS.map((t) => idleRhythm(t.id));
    const backward = [...TEACHERS].reverse().map((t) => idleRhythm(t.id)).reverse();
    expect(backward).toEqual(forward);
    expect(idHash('herr-ziffer')).toBe(idHash('herr-ziffer'));
    expect(new Set(TEACHERS.map((t) => idHash(t.id))).size).toBe(8);
  });

  it('die Pose ändert sich ohne neue Schritte nicht (Pause: gleiche Schrittzahl, gleiche Pose)', () => {
    const steps = 777;
    const a = idlePose('frau-kubik', steps);
    for (let i = 0; i < 100; i++) expect(idlePose('frau-kubik', steps)).toEqual(a);
  });

  it('negative oder unsinnige Schrittzahlen werfen nicht', () => {
    expect(() => idlePose('herr-winkel', -5)).not.toThrow();
    expect(idlePose('herr-winkel', -5)).toEqual(idlePose('herr-winkel', 0));
  });

  it('keine Wanduhr und kein Zufall in Figurenmodell und Szenenobjekt (Quelltextprüfung)', () => {
    for (const f of ['src/characters/figure.ts', 'src/scenes/teacherFigure.ts']) {
      const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      expect(code, f).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date|setTimeout|setInterval|requestAnimationFrame|\.tweens|\.time\./);
    }
  });
});

describe('Abnahme-Übersicht', () => {
  it('erzeugt ein wohlgeformtes SVG mit allen acht Namen', () => {
    const svg = teacherOverviewSvg(TEACHERS);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    for (const t of TEACHERS) expect(svg).toContain(t.displayName);
    expect(svg).not.toMatch(/NaN|undefined/);
  });

  const dir = process.env['GMA_FIGURE_DIR'];
  it.skipIf(!dir)('schreibt die Übersicht nach GMA_FIGURE_DIR', () => {
    mkdirSync(dir!, { recursive: true });
    writeFileSync(`${dir}/zh22-lehrkraefte-uebersicht.svg`, teacherOverviewSvg(TEACHERS));
  });
});

const TEACH_ACC: readonly TeacherAccessory[] = TEACHER_ACCESSORIES;
