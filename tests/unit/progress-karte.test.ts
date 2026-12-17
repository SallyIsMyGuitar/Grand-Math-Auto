import { describe, expect, it } from 'vitest';
import { emptyProgress, type ProgressState } from '../../src/progress';
import { Missionsziele } from '../../src/missions/ziele';
import { kartenMarken } from '../../src/ui/entdeckerkarte';

const ORTE = [
  { id: 'ort-besonderer-hinterhof', x: 10, y: 10 },
  { id: 'ort-besonderer-labor', x: 20, y: 20 },
  { id: 'ort-entdeckung-weiher', x: 30, y: 30 },
  { id: 'missionsort-baeckerei', x: 40, y: 40 },
];
const ANBIETER = [
  { id: 'frau-bruchmann', kind: 'teacher', x: 1, y: 2 },
  { id: 'herr-winkel', kind: 'teacher', x: 3, y: 4 },
  { id: 'terminal-01', kind: 'terminal', x: 5, y: 6 },
];

describe('Entdeckerkarte (SP-5)', () => {
  it('zeigt nichts Unentdecktes', () => {
    expect(kartenMarken(emptyProgress(), ORTE, ANBIETER)).toEqual([]);
  });

  it('zeigt gefundene Lehrkräfte und entdeckte Orte mit ihrer Art, keine Missionsorte', () => {
    const s = emptyProgress();
    const st: ProgressState = {
      ...s,
      teachers: { ...s.teachers, 'frau-bruchmann': { ...s.teachers['frau-bruchmann'], found: true } },
      places: ['ort-besonderer-hinterhof', 'ort-entdeckung-weiher', 'missionsort-baeckerei'],
    };
    expect(kartenMarken(st, ORTE, ANBIETER)).toEqual([
      { id: 'frau-bruchmann', art: 'lehrkraft', x: 1, y: 2 },
      { id: 'ort-besonderer-hinterhof', art: 'besonderer-ort', x: 10, y: 10 },
      { id: 'ort-entdeckung-weiher', art: 'entdeckung', x: 30, y: 30 },
    ]);
  });
});

describe('Missionsziele', () => {
  it('meldet Änderungen und kopiert die Liste', () => {
    const z = new Missionsziele();
    const gesehen: number[] = [];
    const off = z.onChange((l) => gesehen.push(l.length));
    const liste = [{ id: 'a', art: 'abgeben' as const, x: 1, y: 2, titel: 'Abgeben' }];
    z.setzen(liste);
    expect(z.aktuell).toEqual(liste);
    expect(z.aktuell).not.toBe(liste);
    z.leeren();
    z.leeren();
    off();
    z.setzen(liste);
    expect(gesehen).toEqual([1, 0]);
  });
});
