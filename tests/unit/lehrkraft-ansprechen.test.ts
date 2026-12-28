// Lehrkräfte von allen vier Seiten ansprechen (Befund Spieltest: Herr Unbekannt in Wurzelburg von Süden stumm). Ursache war ein
// Poller zwischen Figur und Lehrkraft, der das Gespräch wie eine Wand sperrte.
import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { circleOverlapsAny, segmentClear } from '../../src/world/collision';
import { MAP_REGISTRY } from '../../src/world/maps';

const SEITEN = { Süden: [0, 1], Norden: [0, -1], Osten: [1, 0], Westen: [-1, 0] } as const;
const PRESS = { ...NO_INPUT, action1Pressed: true };
const karte = (key: string) => MAP_REGISTRY.find((e) => e.key === key)!.load();

describe.each(MAP_REGISTRY.map((e) => e.key))('Lehrkräfte in %s', (key) => {
  it('sind auf allen vier Seiten von jedem freien Standplatz aus das Ziel der Aktionstaste (ohne Passanten)', () => {
    const map = karte(key);
    const core = new GameCore(map);
    const stumm: string[] = [];
    for (const p of core.providers.filter((q) => q.kind === 'teacher')) {
      let offen = 0;
      for (const [seite, [dx, dy]] of Object.entries(SEITEN)) {
        for (let d = 2 * PLAYER.radius; d <= 40; d++) {
          core.player.x = p.x + dx * d;
          core.player.y = p.y + dy * d;
          if (circleOverlapsAny(core.player.x, core.player.y, PLAYER.radius, map.playerColliders)) continue;
          offen++;
          const t = core.getInteractionTarget();
          if (t?.kind !== 'provider' || t.provider.id !== p.id) stumm.push(`${p.id} ${seite} ${d}`);
        }
      }
      expect(offen, `${p.id}: freie Standplätze`).toBeGreaterThan(0);
    }
    expect(stumm).toEqual([]);
  });
});

describe('Poller zwischen Figur und Lehrkraft', () => {
  // Beide stehen an der Pollerreihe des Wurzelplatzes; südlich davon stehen Marktstände.
  it.each(['wurzelburg-herr-unbekannt', 'wurzelburg-herr-ziffer'])('%s: über den Poller hinweg von Süden ansprechen öffnet den Dialog', (id) => {
    const core = new GameCore(karte('wurzelburg'), { leben: true });
    const p = core.providers.find((q) => q.id === id)!;
    core.player.x = p.x;
    core.player.y = p.y + 30;
    // Der Poller steht auf der Strecke und bleibt für die Figur ein Hindernis.
    expect(segmentClear(core.player, p, PLAYER.radius, core.map.playerColliders)).toBe(false);
    core.step(1 / 60, PRESS);
    expect(core.takeInteraction()?.provider.id).toBe(id);
  });

  it('Wände trennen weiterhin: Herr Unbekannt ist durch das Rathaus hindurch nicht ansprechbar', () => {
    const core = new GameCore(karte('wurzelburg'));
    const p = core.providers.find((q) => q.id === 'wurzelburg-herr-unbekannt')!;
    core.player.x = p.x;
    core.player.y = p.y - 40;
    expect(core.canInteractWith(p)).toBe(false);
  });
});
