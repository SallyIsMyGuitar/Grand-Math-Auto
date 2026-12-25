import { describe, expect, it } from 'vitest';
import { GESPRAECHE } from '../../src/characters/gespraeche';
import { MAP_REGISTRY } from '../../src/world/maps';
import { koordinate } from '../../src/world/maps/achsenburg';

const g = GESPRAECHE['achsenburg']!;
const spec = MAP_REGISTRY.find((e) => e.key === 'achsenburg')!.load().spec!;
const personen = [...g.fussgaenger, ...Object.values(g.gruppen).flat()];
const saetze = [...personen.flatMap((r) => r.saetze), ...Object.values(g.viertel).flat(), ...Object.values(g.weitere).flat(), ...Object.values(g.lehrkraefte), ...Object.values(g.orte)];

describe('EZ-3 Achsenburg', () => {
  it('jeder Hinweis auf eine Lehrkraft nennt ihre Koordinate auf der Karte', () => {
    for (const [id, text] of Object.entries(g.lehrkraefte)) {
      const p = spec.places!.find((q) => q.id === `ort-${id}`)!;
      expect(text, id).toContain(koordinate(p.x, p.y));
    }
  });

  it('jede genannte Koordinate gehört zu einem Ort der Karte, kein Platzhalter bleibt stehen', () => {
    const orte = new Set(spec.places!.map((p) => koordinate(p.x, p.y)));
    for (const s of saetze) {
      expect(s, s).not.toMatch(/[{}]/);
      for (const k of s.match(/\([^()]*\|[^()]*\)/g) ?? []) expect(orte.has(k), s).toBe(true);
    }
  });

  it('Klara Lot bleibt eine Nebenfigur: höchstens jede sechste Person erwähnt sie', () => {
    expect(personen.filter((r) => r.saetze.some((s) => s.includes('Klara'))).length).toBeLessThanOrEqual(personen.length / 6);
    expect(saetze.some((s) => s.includes('Klara'))).toBe(true);
  });
});
