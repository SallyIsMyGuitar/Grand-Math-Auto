// EZ-4: Wurzelburgs gemalte Personen und die Himmelsrichtungen in den Hinweisen.
import { describe, expect, it } from 'vitest';
import { GESPRAECHE } from '../../src/characters/gespraeche';
import { PLAYER } from '../../src/config';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { ORTE_WELTEN } from '../../src/interiors/orteWelten';
import { STATISTEN_WURZELBURG } from '../../src/leben/statistenWurzelburg';
import { circleOverlapsAny } from '../../src/world/collision';
import { MAP_REGISTRY } from '../../src/world/maps';

const core = new GameCore(MAP_REGISTRY.find((e) => e.key === 'wurzelburg')!.load(), { leben: true });
const spec = core.map.spec!;
const g = GESPRAECHE['wurzelburg']!;

/** Rolle → Motiv und Ausführung (Schild) der Kulisse, zu der sie gehört. Alle übrigen festen Personen stehen in bewegten Szenen. */
const MOTIV: readonly (readonly [RegExp, string, number?])[] = [
  [/^Obststand/, 'warenstand', 0], [/^Käsestand/, 'warenstand', 1], [/^Blumenstand/, 'warenstand', 2], [/^Pilzstand/, 'warenstand', 3], [/^Honigstand/, 'warenstand', 4], [/^Töpferstand/, 'warenstand', 5],
  [/^Zuckerwattebude/, 'bude', 0], [/^Waffelbude/, 'bude', 1], [/^Herzenbude/, 'bude', 2], [/^Dosenwurfbude/, 'bude', 3], [/^Popcornbude/, 'bude', 4], [/^Limonadenbude/, 'bude', 5],
  [/^Schmied/, 'schmiede'], [/Ritterlager/, 'ritterbude'], [/^Bagger/, 'bagger'], [/^Fischstand/, 'fischstand', 0], [/^Fischsemmelstand/, 'fischstand', 1],
  [/am Turm$/, 'wachturm'], [/^Eiswagen/, 'eiswagen'], [/^Zeitungskiosk/, 'kiosk', 0], [/^Brezenkiosk/, 'kiosk', 1],
  [/^Zwei /, 'wartehaus'], [/Platte/, 'tischtennis'], [/rampolin/, 'trampolin'], [/Hüpfen/, 'huepfspiel'],
];

describe('EZ-4 Wurzelburg', () => {
  it('jede gemalte Person steht bei der Kulisse, von der sie spricht', () => {
    const fehler = g.feste.flatMap((r, i) => {
      const treffer = MOTIV.find(([re]) => re.test(r.name));
      if (!treffer) return [];
      const [, motiv, schild] = treffer;
      const { x, y } = STATISTEN_WURZELBURG[i]!;
      const da = spec.decorations!.some((d) => d.motiv === motiv && (schild === undefined || (d.variant ?? 0) === schild) && x >= d.rect.x - 20 && x <= d.rect.x + d.rect.w + 20 && y >= d.rect.y - 4 && y <= d.rect.y + d.rect.h + 4);
      return da ? [] : [`${r.name} ohne ${motiv}`];
    });
    expect(fehler).toEqual([]);
    // Jeder Stand mit gemalter Person hat eine Stimme.
    for (const motiv of ['warenstand', 'bude', 'fischstand', 'kiosk', 'eiswagen', 'wachturm', 'wartehaus', 'schmiede', 'ritterbude', 'bagger']) {
      for (const { rect: q } of spec.decorations!.filter((d) => d.motiv === motiv)) {
        expect(STATISTEN_WURZELBURG.some((s) => s.x >= q.x && s.x <= q.x + q.w && s.y >= q.y && s.y <= q.y + q.h), `${motiv} ${q.x}/${q.y}`).toBe(true);
      }
    }
  });

  it('gemalte Personen sind keine zusätzlichen Hindernisse', () => {
    const { x, y } = STATISTEN_WURZELBURG[8]!;
    expect(core.leben!.kreise().some((k) => k.x === x && k.y === y)).toBe(false);
  });

  it('am Marktstand über die Theke hinweg: erst der eine, dann der andere Satz', () => {
    const { x } = STATISTEN_WURZELBURG[0]!;
    core.player.x = x;
    core.player.y = 2908 + 60 + PLAYER.radius + 1;
    expect(circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, core.map.playerColliders)).toBe(false);
    const sagt = (): string | undefined => {
      core.step(1 / 60, { ...NO_INPUT, action1Pressed: true });
      return core.takeInteraction()?.provider.greeting;
    };
    expect([sagt(), sagt()]).toEqual(g.feste[0]!.saetze);
  });

  it('Himmelsrichtungen „im Norden“, „im Osten“ … stimmen vom Wurzelplatz aus', () => {
    const richtung = { Norden: [0, -1], Süden: [0, 1], Osten: [1, 0], Westen: [-1, 0], Nordosten: [1, -1], Südwesten: [-1, 1] } as const;
    const ziele = [...core.providers, ...spec.places!];
    let geprueft = 0;
    for (const [id, text] of [...Object.entries(g.lehrkraefte), ...Object.entries(g.orte)]) {
      const m = /\b[Ii]m (Nordosten|Südwesten|Norden|Süden|Osten|Westen)\b(?! vom)/.exec(text);
      if (!m) continue;
      const z = ziele.find((q) => q.id === id)!;
      const [rx, ry] = richtung[m[1] as keyof typeof richtung];
      const [dx, dy] = [z.x - spec.playerStart.x, z.y - spec.playerStart.y];
      expect((dx * rx + dy * ry) / Math.hypot(dx, dy) / Math.hypot(rx, ry), `${id}: ${text}`).toBeGreaterThan(Math.cos(Math.PI / 5));
      geprueft++;
    }
    expect(geprueft).toBeGreaterThanOrEqual(5);
  });

  it('Begrüßungen der Personen in Gebäuden bleiben kurz', () => {
    for (const o of ORTE_WELTEN.filter((q) => q.welt === 'wurzelburg')) for (const p of [o.person, o.gast]) expect(p.text.length, `${p.name}: ${p.text}`).toBeLessThanOrEqual(200);
  });
});
