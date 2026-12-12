import { describe, expect, it } from 'vitest';
import { PLAYER, PROVIDER_REACH } from '../../src/config';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import { FixedStepLoop } from '../../src/game/loop';
import { InputState } from '../../src/input/InputState';
import { KeyboardSource } from '../../src/input/keyboard';
import { circleOverlapsAny } from '../../src/world/collision';
import diedorfTest from '../../src/testing/fixtures/diedorf-test.json';
import type { MapData, Provider, Rect } from '../../src/world/types';
import { buildWorldMap, validateMapShape } from '../../src/world/worldMap';

const base = (): MapData => structuredClone(diedorfTest as MapData);
const frame = (p: Partial<InputFrame>): InputFrame => ({ ...NO_INPUT, ...p });
const PRESS = frame({ action1Pressed: true });

const provider = (id: string, kind: Provider['kind'], x: number, y: number): Provider => ({
  id,
  kind,
  displayName: `Test ${id}`,
  x,
  y,
  greeting: 'Hallo',
  offer: { id: `angebot-${id}`, title: 'Vorschau', description: 'Nur Vorschau', preview: true },
});

/** Leere Karte (ohne Gebäude/Hindernisse/Fahrzeuge) mit frei wählbaren Anbietern und Hindernissen. */
function custom(providers: Provider[], opts: { fences?: Rect[]; vehicle?: { x: number; y: number; heading: number } } = {}): GameCore {
  const data: MapData = {
    ...base(),
    buildings: [],
    obstacles: (opts.fences ?? []).map((r) => ({ ...r, kind: 'fence' as const })),
    vehicles: opts.vehicle ? [{ id: 'auto', type: 'car', ...opts.vehicle }] : [],
    providers,
    spawn: { x: 100, y: 100 },
  };
  const core = new GameCore(buildWorldMap(data));
  core.player.x = 400;
  core.player.y = 400;
  return core;
}

const labels = (c: GameCore): string[] => c.getContextActions().map((a) => a.label);

describe('Testkarte: Lehrkraft und Terminal (Daten)', () => {
  const map = buildWorldMap(base());
  const teachers = map.data.providers.filter((p) => p.kind === 'teacher');
  const terminals = map.data.providers.filter((p) => p.kind === 'terminal');

  it('genau eine Lehrkraft und genau ein Terminal mit stabilen IDs', () => {
    expect(map.data.providers).toHaveLength(2);
    expect(teachers.map((p) => p.id)).toEqual(['lehrkraft-01']);
    expect(terminals.map((p) => p.id)).toEqual(['terminal-01']);
  });

  it('liegen innerhalb der Karte und außerhalb von Hindernissen (mit Abstand für die Spielfigur)', () => {
    for (const p of map.data.providers) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(map.data.width);
      expect(p.y).toBeGreaterThan(0);
      expect(p.y).toBeLessThan(map.data.height);
      expect(circleOverlapsAny(p.x, p.y, PLAYER.radius, map.colliders)).toBe(false);
    }
  });

  it('sind vom Spawnpunkt aus zu Fuß erreichbar (Flächensuche mit Radius der Spielfigur)', () => {
    const step = 4;
    const { width, height, spawn } = map.data;
    const cols = Math.floor(width / step) + 1;
    const rows = Math.floor(height / step) + 1;
    const seen = new Uint8Array(cols * rows);
    const free = (cx: number, cy: number): boolean =>
      cx >= 0 && cy >= 0 && cx < cols && cy < rows && !circleOverlapsAny(cx * step, cy * step, PLAYER.radius, map.colliders);
    const start = [Math.round(spawn.x / step), Math.round(spawn.y / step)] as const;
    const stack: (readonly [number, number])[] = [start];
    seen[start[1] * cols + start[0]] = 1;
    while (stack.length > 0) {
      const [cx, cy] = stack.pop()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (free(nx, ny) && !seen[ny * cols + nx]) {
          seen[ny * cols + nx] = 1;
          stack.push([nx, ny]);
        }
      }
    }
    for (const p of map.data.providers) {
      // Interaktionsfläche: ein erreichbarer, freier Punkt innerhalb der Reichweite, mit freier Sichtlinie.
      const core = new GameCore(map);
      let reachableSpot = false;
      for (let cy = 0; cy < rows && !reachableSpot; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          if (!seen[cy * cols + cx]) continue;
          const x = cx * step;
          const y = cy * step;
          if (Math.hypot(x - p.x, y - p.y) > PROVIDER_REACH - 8) continue;
          core.player.x = x;
          core.player.y = y;
          if (core.canInteractWith(p)) {
            reachableSpot = true;
            break;
          }
        }
      }
      expect(reachableSpot, `${p.id} ist von der Spielfigur erreichbar`).toBe(true);
    }
  });

  it('beide tragen nur Vorschauangebote mit eindeutigen IDs und enthalten keine Mathematikaufgaben', () => {
    const offers = map.data.providers.map((p) => p.offer!);
    expect(new Set(offers.map((o) => o.id)).size).toBe(offers.length);
    for (const o of offers) expect(o.preview).toBe(true);
  });

  it('Lehrkraft und Terminal liegen nicht in gegenseitiger Reichweite (kein Dauer-Konflikt)', () => {
    expect(Math.hypot(teachers[0]!.x - terminals[0]!.x, teachers[0]!.y - terminals[0]!.y)).toBeGreaterThan(2 * PROVIDER_REACH);
  });
});

describe('Kartenvalidierung der Anbieter', () => {
  it('lehnt fehlende Liste, doppelte IDs, Angebote ohne Vorschau und Anbieter in Hindernissen ab', () => {
    const noList = base() as unknown as Record<string, unknown>;
    delete noList['providers'];
    expect(validateMapShape(noList).join('\n')).toContain('providers');

    const dupe = base();
    dupe.providers.push({ ...dupe.providers[0]!, offer: { ...dupe.providers[0]!.offer!, id: 'anderes-angebot' } });
    expect(() => buildWorldMap(dupe)).toThrow(/doppelte Anbieter-ID/);

    const dupeOffer = base();
    dupeOffer.providers[1]!.offer!.id = dupeOffer.providers[0]!.offer!.id;
    expect(() => buildWorldMap(dupeOffer)).toThrow(/doppelte Angebots-ID/);

    const real = base() as unknown as { providers: { offer: { preview: boolean } }[] };
    real.providers[0]!.offer.preview = false;
    expect(validateMapShape(real).join('\n')).toContain('preview');

    const inWall = base();
    inWall.providers[0]!.x = 100; // in haus-01 (60..220, 350..470)
    inWall.providers[0]!.y = 400;
    expect(() => buildWorldMap(inWall)).toThrow(/Anbieter lehrkraft-01/);

    const badKind = base() as unknown as { providers: { kind: string }[] };
    badKind.providers[0]!.kind = 'npc';
    expect(validateMapShape(badKind).join('\n')).toContain('kind');
  });
});

describe('R05: Pflichttexte aus Leerzeichen werden abgewiesen', () => {
  type Edit = (d: MapData) => void;
  const cases: [string, string, Edit][] = [
    ['displayName des Anbieters', 'displayName', (d) => { d.providers[0]!.displayName = '  '; }],
    ['greeting des Anbieters', 'greeting', (d) => { d.providers[0]!.greeting = ' \t\n '; }],
    ['offer.title', 'offer', (d) => { d.providers[0]!.offer!.title = '  '; }],
    ['offer.description', 'offer', (d) => { d.providers[1]!.offer!.description = '   '; }],
    ['offer.id', 'offer', (d) => { d.providers[1]!.offer!.id = ' '; }],
    ['Anbieter-ID', 'id', (d) => { d.providers[0]!.id = '  '; }],
    ['displayName der Karte', 'displayName', (d) => { d.displayName = '  '; }],
    ['id der Karte', 'id', (d) => { d.id = '  '; }],
  ];
  for (const [name, needle, edit] of cases) {
    it(`${name}: nur Whitespace ist ungültig`, () => {
      const d = base();
      edit(d);
      expect(validateMapShape(d).join('\n')).toContain(needle);
      expect(() => buildWorldMap(d)).toThrow(/Ungültige Karte/);
    });
  }

  it('leerer String bleibt ungültig, gültige Texte (auch mit Randleerzeichen) bleiben zulässig', () => {
    const empty = base();
    empty.providers[0]!.displayName = '';
    expect(validateMapShape(empty)).not.toEqual([]);
    const ok = base();
    ok.providers[0]!.displayName = ' Frau Beispiel ';
    ok.providers[0]!.offer!.title = 'Titel';
    expect(validateMapShape(ok)).toEqual([]);
    expect(() => buildWorldMap(ok)).not.toThrow();
    expect(validateMapShape(base())).toEqual([]);
  });
});

describe('Reichweite und Beschriftung', () => {
  const teacher = provider('lehrkraft', 'teacher', 400, 400);
  const terminal = provider('terminal', 'terminal', 400, 400);

  it('Lehrkraft: „Sprechen“ innerhalb, nichts außerhalb der Reichweite', () => {
    const c = custom([teacher]);
    c.player.x = 400 + PROVIDER_REACH;
    expect(labels(c)).toEqual(['Sprechen']);
    c.player.x = 400 + PROVIDER_REACH + 0.5;
    expect(labels(c)).toEqual([]);
    expect(c.getInteractionTarget()).toBeNull();
  });

  it('Terminal: „Öffnen“ innerhalb, nichts außerhalb der Reichweite', () => {
    const c = custom([terminal]);
    c.player.x = 400 + 10;
    expect(c.getContextActions()).toEqual([{ slot: 'action1', key: 'L', label: 'Öffnen', enabled: true }]);
    c.player.x = 400 + 200;
    expect(c.getContextActions()).toEqual([]);
  });

  it('außerhalb der Reichweite löst die Aktion nichts aus', () => {
    const c = custom([teacher]);
    c.player.x = 400 + 100;
    c.step(1 / 60, PRESS);
    expect(c.takeInteraction()).toBeNull();
    expect(c.discoveredTeacherIds.size).toBe(0);
  });
});

describe('Hindernisse verhindern die Interaktion', () => {
  const wall: Rect = { x: 380, y: 420, w: 40, h: 4 }; // dünner Zaun zwischen Spielfigur und Anbieter

  it('Zaun zwischen Spielfigur und Anbieter: keine Aktion, kein Dialog', () => {
    for (const kind of ['teacher', 'terminal'] as const) {
      const c = custom([provider('p', kind, 400, 440)], { fences: [wall] });
      c.player.x = 400;
      c.player.y = 405;
      expect(Math.hypot(c.player.x - 400, c.player.y - 440)).toBeLessThan(PROVIDER_REACH);
      expect(c.canInteractWith(c.providers[0]!)).toBe(false);
      expect(c.getContextActions()).toEqual([]);
      c.step(1 / 60, PRESS);
      expect(c.takeInteraction()).toBeNull();
    }
  });

  it('dieselbe Lage ohne Zaun: Interaktion möglich', () => {
    const c = custom([provider('p', 'teacher', 400, 440)]);
    c.player.y = 405;
    expect(labels(c)).toEqual(['Sprechen']);
  });

  it('von der freien Seite des Zauns aus ist die Interaktion möglich', () => {
    const c = custom([provider('p', 'teacher', 400, 440)], { fences: [wall] });
    c.player.x = 400;
    c.player.y = 460;
    expect(labels(c)).toEqual(['Sprechen']);
  });

  it('Testkarte: Baum zwischen Spielfigur und Terminal blockiert, freie Seite nicht', () => {
    const c = new GameCore(buildWorldMap(base()));
    const t = c.providers.find((p) => p.id === 'terminal-01')!;
    c.player.x = t.x;
    c.player.y = t.y - 46; // nördlich des Baums, Abstand < Reichweite
    expect(Math.hypot(c.player.x - t.x, c.player.y - t.y)).toBeLessThan(PROVIDER_REACH);
    expect(c.canInteractWith(t)).toBe(false);
    c.player.y = t.y + 24; // Gehweg, freie Seite
    expect(c.canInteractWith(t)).toBe(true);
  });
});

describe('Bewusste Aktion öffnet genau einen Dialog', () => {
  it('Annäherung allein öffnet nichts, auch über viele Schritte', () => {
    const c = custom([provider('p', 'teacher', 400, 400)]);
    c.player.x = 420;
    for (let i = 0; i < 120; i++) c.step(1 / 60, NO_INPUT);
    expect(c.takeInteraction()).toBeNull();
    expect(c.discoveredTeacherIds.size).toBe(0);
  });

  it('Aktion in Reichweite erzeugt genau eine Anfrage; weitere Schritte und Drücke erzeugen keine zweite', () => {
    const c = custom([provider('p', 'teacher', 400, 400)]);
    c.player.x = 420;
    c.step(1 / 60, PRESS);
    c.step(1 / 60, PRESS); // zweiter Druck, bevor das HUD übernommen hat
    const request = c.takeInteraction();
    expect(request?.provider.id).toBe('p');
    expect(c.takeInteraction()).toBeNull();
  });

  it('Terminal öffnet ebenfalls genau einen Dialog, ohne Entdeckung', () => {
    const c = custom([provider('t', 'terminal', 400, 400)]);
    c.player.x = 420;
    c.step(1 / 60, PRESS);
    const request = c.takeInteraction();
    expect(request?.provider.id).toBe('t');
    expect(request?.firstDiscovery).toBe(false);
    expect(c.discoveredTeacherIds.size).toBe(0);
  });

  it('die Welt steht, solange die Interaktion ansteht; danach läuft sie weiter', () => {
    const c = custom([provider('p', 'teacher', 400, 400)]);
    c.player.x = 420;
    c.step(1 / 60, PRESS);
    const { x, y } = c.player;
    for (let i = 0; i < 30; i++) c.step(1 / 60, frame({ axisX: 1 }));
    expect(c.player).toMatchObject({ x, y });
    c.takeInteraction();
    c.step(1 / 60, frame({ axisX: 1 }));
    expect(c.player.x).toBeGreaterThan(x);
  });

  it('in einem Bild mit mehreren Schritten bewegt sich nach dem Auslösen nichts mehr (FixedStepLoop)', () => {
    const c = custom([provider('p', 'teacher', 400, 400)]);
    c.player.x = 420;
    const input = new InputState();
    input.setAxis('test', 1, 0);
    input.setAction('test', 'action1', true);
    const loop = new FixedStepLoop(c, input);
    loop.update(0, false);
    const steps = loop.update(100, false); // 6 Schritte wären fällig; der erste löst die Interaktion aus
    expect(c.player.x).toBe(420);
    expect(c.takeInteraction()).not.toBeNull();
    // R03: gezählt wird nur, was tatsächlich lief (der auslösende Schritt), nicht die verworfenen Reste.
    expect(steps).toBe(1);
    expect(loop.stepCount).toBe(1);
  });

  it('R03: nach dem Öffnen sammelt sich keine Zeit an; nach dem Schließen gibt es keinen Bewegungssprung', () => {
    const c = custom([provider('p', 'teacher', 400, 400)]);
    c.player.x = 420;
    const input = new InputState();
    input.setAxis('test', 1, 0);
    input.setAction('test', 'action1', true);
    const loop = new FixedStepLoop(c, input);
    loop.update(0, false);
    loop.update(100, false);
    c.takeInteraction();
    // Pause (Dialog offen), danach Fortsetzen mit neutraler Eingabe und einem einzelnen Bild von genau einem Schritt.
    loop.update(116, true);
    input.reset();
    input.setAxis('test', 1, 0);
    expect(loop.update(133, false)).toBe(1);
    expect(loop.stepCount).toBe(2);
  });
});

describe('Erste Entdeckung (nur laufende Sitzung)', () => {
  it('erfasst die Lehrkraft beim ersten Gespräch genau einmal', () => {
    const c = custom([provider('lehrkraft', 'teacher', 400, 400)]);
    c.player.x = 420;
    expect(c.discoveredTeacherIds.size).toBe(0);
    c.step(1 / 60, PRESS);
    expect(c.takeInteraction()?.firstDiscovery).toBe(true);
    expect([...c.discoveredTeacherIds]).toEqual(['lehrkraft']);
    c.step(1 / 60, PRESS);
    expect(c.takeInteraction()?.firstDiscovery).toBe(false);
    expect(c.discoveredTeacherIds.size).toBe(1);
  });

  it('hält keinen Zustand außerhalb des Spielkerns (kein Speicher, keine XP)', () => {
    const c = custom([provider('lehrkraft', 'teacher', 400, 400)]);
    expect(Object.keys(c).filter((k) => /xp|rank|storage|save|mission/i.test(k))).toEqual([]);
  });
});

describe('Fahrzeug: keine Anbieterinteraktion', () => {
  it('im Fahrzeug erscheint keine Anbieteraktion, und L löst keinen Dialog aus', () => {
    const c = custom([provider('p', 'teacher', 400, 400)], { vehicle: { x: 400, y: 440, heading: 0 } });
    c.player.x = 400;
    c.player.y = 410;
    // Zu Fuß zwischen Anbieter und Fahrzeug: der nähere Anbieter gewinnt.
    expect(labels(c)).toEqual(['Sprechen']);
    c.player.y = 428;
    expect(labels(c)).toEqual(['Einsteigen']);
    c.step(1 / 60, PRESS);
    expect(c.mode).toBe('driving');
    expect(c.takeInteraction()).toBeNull();
    // Auto steht neben dem Anbieter: nur „Aussteigen“/„Beschleunigen“/„Rückwärts“, nie Sprechen.
    expect(labels(c)).toEqual(['Aussteigen', 'Beschleunigen', 'Rückwärts']);
    expect(c.getInteractionTarget()).toBeNull();
    expect(c.canInteractWith(c.providers[0]!)).toBe(false);
    c.step(1 / 60, PRESS); // L im Fahrzeug: kein Dialog, kein Ausstieg
    expect(c.mode).toBe('driving');
    expect(c.takeInteraction()).toBeNull();
    c.step(1 / 60, frame({ action3Pressed: true })); // E: Aussteigen, kein Dialog
    expect(c.mode).toBe('onFoot');
    expect(c.takeInteraction()).toBeNull();
  });

  it('fahrend in Reichweite eines Terminals: L bremst, E steigt aus, öffnet nichts', () => {
    const c = custom([provider('t', 'terminal', 400, 400)], { vehicle: { x: 400, y: 440, heading: 0 } });
    c.player.x = 400;
    c.player.y = 440;
    c.tryEnter();
    const v = c.activeVehicle!;
    v.speed = 100;
    c.step(1 / 60, frame({ action1Pressed: true, action1Held: true }));
    expect(c.mode).toBe('driving');
    expect(c.takeInteraction()).toBeNull();
  });
});

describe('Konkurrierende Interaktionen', () => {
  it('der nähere Anbieter gewinnt, unabhängig von der Reihenfolge der Daten', () => {
    const near = provider('b-nah', 'terminal', 410, 400);
    const far = provider('a-fern', 'teacher', 430, 400);
    for (const list of [[near, far], [far, near]]) {
      const c = custom(list);
      expect(c.getInteractionTarget()).toMatchObject({ kind: 'provider', provider: { id: 'b-nah' } });
      expect(labels(c)).toEqual(['Öffnen']);
      c.step(1 / 60, PRESS);
      expect(c.takeInteraction()?.provider.id).toBe('b-nah');
    }
  });

  it('bei exakt gleichem Abstand: Lehrkraft vor Terminal, danach kleinere ID', () => {
    const a = provider('a', 'terminal', 420, 400);
    const b = provider('b', 'teacher', 380, 400);
    for (const list of [[a, b], [b, a]]) {
      expect(custom(list).getInteractionTarget()).toMatchObject({ provider: { id: 'b' } });
    }
    const t1 = provider('t1', 'terminal', 420, 400);
    const t2 = provider('t2', 'terminal', 380, 400);
    for (const list of [[t1, t2], [t2, t1]]) {
      expect(custom(list).getInteractionTarget()).toMatchObject({ provider: { id: 't1' } });
    }
  });

  it('bei exakt gleichem Abstand gewinnt das Fahrzeug vor dem Anbieter', () => {
    const c = custom([provider('p', 'teacher', 400, 380)], { vehicle: { x: 400, y: 420, heading: 0 } });
    expect(c.getInteractionTarget()?.kind).toBe('vehicle');
    expect(labels(c)).toEqual(['Einsteigen']);
  });

  it('ein näherer Anbieter geht vor einem entfernteren Fahrzeug und umgekehrt', () => {
    const c = custom([provider('p', 'teacher', 400, 380)], { vehicle: { x: 400, y: 440, heading: 0 } });
    c.player.y = 388;
    expect(c.getInteractionTarget()?.kind).toBe('provider');
    c.player.y = 430;
    expect(c.getInteractionTarget()?.kind).toBe('vehicle');
  });

  describe('R02: deterministische Fahrzeugauswahl', () => {
    const car = (id: string, x: number, y: number, heading = 0) => ({ id, type: 'car' as const, x, y, heading });
    function withVehicles(vehicles: ReturnType<typeof car>[], providers: Provider[] = [], at = { x: 700, y: 600 }): GameCore {
      const data: MapData = { ...base(), buildings: [], obstacles: [], vehicles, providers, spawn: { x: 100, y: 100 } };
      const core = new GameCore(buildWorldMap(data));
      core.player.x = at.x;
      core.player.y = at.y;
      return core;
    }
    const entered = (c: GameCore): string | null => {
      c.step(1 / 60, PRESS);
      return c.activeVehicleId;
    };

    it('Codex-Konfiguration: Gleichstand 24 px, beide Reihenfolgen steigen in auto-01 ein', () => {
      const a = car('auto-01', 676, 600);
      const b = car('auto-02', 724, 600);
      for (const list of [[a, b], [b, a]]) {
        const c = withVehicles(list);
        expect(c.canEnterVehicle(c.vehicles.find((v) => v.id === 'auto-01')!)).toBe(true);
        expect(c.canEnterVehicle(c.vehicles.find((v) => v.id === 'auto-02')!)).toBe(true);
        expect(labels(c)).toEqual(['Einsteigen']);
        expect(c.nearbyVehicle()?.id).toBe('auto-01');
        expect(c.getInteractionTarget()).toMatchObject({ kind: 'vehicle', vehicle: { id: 'auto-01' } });
        expect(entered(c)).toBe('auto-01');
      }
    });

    it('nächstes erreichbares Fahrzeug gewinnt, unabhängig von Reihenfolge und ID', () => {
      const near = car('auto-02', 680, 600);
      const far = car('auto-01', 730, 600);
      for (const list of [[near, far], [far, near]]) {
        const c = withVehicles(list);
        expect(c.nearbyVehicle()?.id).toBe('auto-02');
        expect(entered(c)).toBe('auto-02');
      }
    });

    it('ein näheres, aber nicht erreichbares Fahrzeug blockiert das erreichbare nicht', () => {
      const blocked = car('auto-01', 700, 566); // näher (34 px), aber ein Zaun liegt dazwischen
      const free = car('auto-02', 740, 600); // 40 px, frei erreichbar
      for (const list of [[blocked, free], [free, blocked]]) {
        const data: MapData = {
          ...base(), buildings: [], vehicles: list, providers: [], spawn: { x: 100, y: 100 },
          obstacles: [{ x: 680, y: 580, w: 40, h: 2, kind: 'fence' }], // Zaun zwischen Spielfigur und auto-01
        };
        const c = new GameCore(buildWorldMap(data));
        c.player.x = 700;
        c.player.y = 600;
        expect(c.canEnterVehicle(c.vehicles.find((v) => v.id === 'auto-01')!)).toBe(false);
        expect(c.nearbyVehicle()?.id).toBe('auto-02');
        expect(entered(c)).toBe('auto-02');
      }
    });

    it('Fahrzeug gleich weit wie Anbieter: Fahrzeug gewinnt; Beschriftung und Aktion stimmen überein', () => {
      const t = provider('lehrkraft-00', 'teacher', 724, 600);
      for (const list of [[car('auto-01', 676, 600), car('auto-02', 700, 624)], [car('auto-02', 700, 624), car('auto-01', 676, 600)]]) {
        const c = withVehicles(list, [t]);
        expect(labels(c)).toEqual(['Einsteigen']);
        expect(entered(c)).toBe('auto-01');
        expect(c.takeInteraction()).toBeNull();
      }
    });

    it('Gleitkomma-Rauschen unter 1/1000 px entscheidet nicht (ID entscheidet)', () => {
      const a = car('auto-01', 676, 600);
      const b = car('auto-02', 724 + 1e-9, 600);
      for (const list of [[a, b], [b, a]]) expect(withVehicles(list).nearbyVehicle()?.id).toBe('auto-01');
    });
  });

  it('ein blockierter, näherer Anbieter nimmt dem erreichbaren Fahrzeug die Aktion nicht weg', () => {
    const list = [provider('p', 'teacher', 400, 412)];
    const vehicle = { x: 400, y: 360, heading: 0 };
    const free = custom(list, { vehicle });
    free.player.y = 390;
    expect(free.getInteractionTarget()?.kind).toBe('provider'); // ohne Zaun ist der Anbieter näher
    const blocked = custom(list, { vehicle, fences: [{ x: 380, y: 402, w: 40, h: 2 }] });
    blocked.player.y = 390;
    expect(blocked.canInteractWith(blocked.providers[0]!)).toBe(false);
    expect(blocked.getInteractionTarget()?.kind).toBe('vehicle');
    expect(labels(blocked)).toEqual(['Einsteigen']);
  });
});

describe('Eingabe nach dem Schließen (keine hängenden Eingaben)', () => {
  it('Sperre beim Öffnen und Entsperren beim Schließen verwerfen gehaltene Tasten und Flanken', () => {
    const input = new InputState();
    input.setAction('kb', 'action1', true);
    input.setAction('kb', 'action2', true);
    input.setAxis('kb', 1, 0);
    input.setSteer('kb', 1);
    input.setLocked(true); // Dialog öffnet
    input.setAction('kb', 'action1', true); // während des Dialogs ignoriert
    input.setLocked(false); // Dialog schließt
    expect(input.isHeld('action1')).toBe(false);
    expect(input.isHeld('action2')).toBe(false);
    expect(input.consumePressed('action1')).toBe(false);
    expect(input.getAxis()).toEqual({ x: 0, y: 0 });
    expect(input.getSteer()).toBe(0);
  });

  it('eine beim Schließen weiter gehaltene Taste (Autorepeat) löst keine neue Interaktion aus', () => {
    const input = new InputState();
    const kb = new KeyboardSource(input);
    const listeners = new Map<string, (e: Event) => void>();
    kb.attach({
      addEventListener: (type: string, fn: EventListenerOrEventListenerObject) => void listeners.set(type, fn as (e: Event) => void),
      removeEventListener: () => undefined,
    });
    const key = (type: 'keydown' | 'keyup', repeat = false): void =>
      listeners.get(type)!({ code: 'KeyL', repeat, preventDefault: () => undefined } as unknown as Event);

    key('keydown'); // L öffnet den Dialog
    expect(input.consumePressed('action1')).toBe(true);
    input.setLocked(true);
    key('keydown', true); // Autorepeat im Dialog
    input.setLocked(false); // Dialog schließt, L noch gehalten
    key('keydown', true); // Autorepeat nach dem Schließen
    key('keydown', true);
    expect(input.consumePressed('action1')).toBe(false);
    expect(input.isHeld('action1')).toBe(false);
    key('keyup');
    key('keydown'); // neuer bewusster Druck wirkt wieder
    expect(input.consumePressed('action1')).toBe(true);
  });
});
