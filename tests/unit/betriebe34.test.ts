// GO-1: Räume der weiteren Betriebe in Achsenburg und Wurzelburg. Türen, Personen und Aufträge prüft `world/welten34.test.ts`.
import { describe, expect, it } from 'vitest';
import { NORM, TUERGANG } from '../../src/interiors';
import { ORTE_WELTEN } from '../../src/interiors/orteWelten';
import { RAEUME_BETRIEBE34 } from '../../src/interiors/roomsBetriebe34';
import { SZENEN_BETRIEBE34 } from '../../src/missions/szenen/katalogBetriebe34';

describe('Räume der Betriebe (GO-1)', () => {
  it('Einrichtung liegt im Normrahmen, überschneidet sich nicht und lässt den Gang vor der Tür frei', () => {
    const fehler: string[] = [];
    for (const [id, d] of Object.entries(RAEUME_BETRIEBE34)) {
      const r = d.furniture.map(([kind, x, y, w, h]) => ({ kind, x, y, w, h }));
      r.forEach((f, i) => {
        if (f.x < 0 || f.y < 0 || f.x + f.w > NORM.w || f.y + f.h > NORM.d) fehler.push(`${id} ${f.kind}: außerhalb`);
        if (f.x < TUERGANG.u1 && f.x + f.w > TUERGANG.u0 && f.y + f.h > TUERGANG.v0) fehler.push(`${id} ${f.kind}: im Türgang`);
        for (const b of r.slice(i + 1)) if (f.x < b.x + b.w && b.x < f.x + f.w && f.y < b.y + b.h && b.y < f.y + f.h) fehler.push(`${id}: ${f.kind} auf ${b.kind}`);
      });
    }
    expect(fehler).toEqual([]);
  });

  it('jeder Raum und jede Szene gehört zu einem Betrieb', () => {
    const raeume = new Set(ORTE_WELTEN.map((o) => o.raum));
    const szenen = new Set(ORTE_WELTEN.map((o) => o.auftrag.szene));
    expect(Object.keys(RAEUME_BETRIEBE34).filter((r) => !raeume.has(r))).toEqual([]);
    expect(Object.keys(SZENEN_BETRIEBE34).filter((s) => !szenen.has(s))).toEqual([]);
  });

  it('Gesprächstexte bleiben kurz', () => {
    expect(ORTE_WELTEN.flatMap((o) => [o.person, o.gast]).filter((p) => p.text.length > 190).map((p) => p.id)).toEqual([]);
  });
});
