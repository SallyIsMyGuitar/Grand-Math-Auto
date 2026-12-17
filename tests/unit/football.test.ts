import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { BALL_RADIUS, FOOTBALL_PLAYER_RADIUS, FootballSim, GOAL_WIDTH, TEAM_SIZE } from '../../src/traffic/football';
import { MAP_REGISTRY } from '../../src/world/maps';
import { TORWART_TRIKOT, TRIKOTS, fussballFarben, SPIELER_RAMPEN } from '../../src/scenes/pixelArt/passanten';
import { readFileSync } from 'node:fs';

const DT = 1 / 60;
const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();
const FIELD = { x: 352, y: 1872, w: 800, h: 512 };
const inside = (p: { x: number; y: number }, r: number) =>
  p.x - r >= FIELD.x && p.x + r <= FIELD.x + FIELD.w && p.y - r >= FIELD.y && p.y + r <= FIELD.y + FIELD.h;

describe('LW-5 Fußballspiel', () => {
  it('zwei Mannschaften zu je fünf mit Torwart, Ball am Anstoßpunkt', () => {
    const f = new FootballSim(FIELD, 'start');
    expect(f.players).toHaveLength(2 * TEAM_SIZE);
    for (const team of [0, 1]) expect(f.players.filter((p) => p.team === team && p.keeper)).toHaveLength(1);
    expect(f.ball).toMatchObject({ x: FIELD.x + FIELD.w / 2, y: FIELD.y + FIELD.h / 2 });
  });

  it('zehn Minuten: Spieler und Ball bleiben im Feld, keine Überlappung, Ball nie lange still, es fallen Tore, deterministisch', () => {
    for (const seed of ['a', 'b', 'c', 'd']) {
      const f = new FootballSim(FIELD, seed);
      const g = new FootballSim(FIELD, seed);
      let still = 0;
      let maxStill = 0;
      let overlaps = 0;
      let outside = 0;
      for (let t = 0; t < 60 * 600; t++) {
        const bx = f.ball.x;
        const by = f.ball.y;
        f.step(DT, null);
        g.step(DT, null);
        still = Math.hypot(f.ball.x - bx, f.ball.y - by) < 0.01 ? still + DT : 0;
        maxStill = Math.max(maxStill, still);
        if (t % 30) continue;
        for (const p of f.players) if (!inside(p, FOOTBALL_PLAYER_RADIUS)) outside++;
        for (let i = 0; i < f.players.length; i++)
          for (let j = i + 1; j < f.players.length; j++)
            if (Math.hypot(f.players[i]!.x - f.players[j]!.x, f.players[i]!.y - f.players[j]!.y) < 2 * FOOTBALL_PLAYER_RADIUS - 2) overlaps++;
      }
      expect(outside, seed).toBe(0);
      expect(overlaps, seed).toBe(0);
      // Nach einem Tor ruht der Ball 2,5 s; sonst ist er ständig im Spiel.
      expect(maxStill, seed).toBeLessThan(3);
      expect(f.score[0] + f.score[1], seed).toBeGreaterThan(0);
      expect(f.players.map((p) => [p.x, p.y])).toEqual(g.players.map((p) => [p.x, p.y]));
    }
  }, 20_000);

  it('Tore zählen nur zwischen den Pfosten', () => {
    const f = new FootballSim(FIELD, 'tor');
    const cy = FIELD.y + FIELD.h / 2;
    // Schuss knapp neben das Tor: kein Tor.
    Object.assign(f.ball, { x: FIELD.x + FIELD.w - 60, y: cy + GOAL_WIDTH / 2 + 10, vx: 300, vy: 0 });
    for (const p of f.players) Object.assign(p, { x: FIELD.x + 40 + p.slot * 20, y: FIELD.y + 30 + p.team * 20 });
    for (let t = 0; t < 30; t++) f.step(DT, null);
    expect(f.score).toEqual([0, 0]);
    Object.assign(f.ball, { x: FIELD.x + FIELD.w - 60, y: cy, vx: 300, vy: 0 });
    for (let t = 0; t < 30; t++) f.step(DT, null);
    expect(f.score).toEqual([1, 0]);
  });

  it('die Spielfigur stößt den Ball an; Spieler laufen nicht in sie hinein', () => {
    const f = new FootballSim(FIELD, 'figur');
    const player = { x: f.ball.x - 8, y: f.ball.y, r: 12 };
    f.step(DT, player);
    expect(f.ball.vx).toBeGreaterThan(100);
    let minDist = Infinity;
    for (let t = 0; t < 60 * 60; t++) {
      f.step(DT, player);
      for (const p of f.players) minDist = Math.min(minDist, Math.hypot(p.x - player.x, p.y - player.y));
    }
    expect(minDist).toBeGreaterThanOrEqual(player.r + FOOTBALL_PLAYER_RADIUS - 0.5);
    expect(BALL_RADIUS).toBeLessThan(FOOTBALL_PLAYER_RADIUS);
  });
});

describe('LW-5 Spielkern und Karte', () => {
  it('Fußballspiel nur mit Verkehr; keine Fußgänger auf dem Fußballplatz', () => {
    expect(new GameCore(zahlenheim()).football).toBeNull();
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'platz' });
    expect(core.football).not.toBeNull();
    let onField = 0;
    for (let t = 0; t < 60 * 120; t++) {
      core.step(DT, NO_INPUT);
      if (t % 30) continue;
      for (const p of core.pedestrians!.people) if (inside(p, 0)) onField++;
    }
    expect(onField).toBe(0);
  });

  it('die Spielfigur wird aus Fußballern herausgeschoben', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'schub' });
    const q = core.football!.players[3]!;
    core.player.x = q.x + 2;
    core.player.y = q.y;
    core.step(DT, NO_INPUT);
    const d = Math.min(...core.football!.players.map((p) => Math.hypot(p.x - core.player.x, p.y - core.player.y)));
    expect(d).toBeGreaterThanOrEqual(FOOTBALL_PLAYER_RADIUS + 8);
  });

  it('FB-E1: Tor zählt für die Spielfigur nur, wenn sie den Ball zuletzt berührt hat (beide Tore)', () => {
    const shoot = (dir: 1 | -1, fussballerDanach: boolean): number => {
      const f = new FootballSim(FIELD, 'tor');
      // Spieler weit weg, damit niemand eingreift.
      for (const p of f.players) Object.assign(p, { x: FIELD.x + FIELD.w / 2 + (p.slot - 2) * 20, y: FIELD.y + 30 + p.team * 16, cooldown: 99 });
      const goalX = dir === 1 ? FIELD.x + FIELD.w - 22 : FIELD.x + 22;
      const cy = FIELD.y + FIELD.h / 2;
      Object.assign(f.ball, { x: goalX - dir * 60, y: cy, vx: 0, vy: 0 });
      const player = { x: f.ball.x - dir * 14, y: f.ball.y, r: 12 };
      f.step(DT, player);
      expect(f.ball.vx * dir).toBeGreaterThan(0);
      for (let t = 0; t < 240 && f.spielfigurTore === 0 && f.score[0] + f.score[1] === 0; t++) {
        if (fussballerDanach && t === 2) (f as unknown as { lastTouch: string }).lastTouch = 'fussballer';
        f.step(DT, null);
      }
      expect(f.score[0] + f.score[1]).toBe(1);
      return f.spielfigurTore;
    };
    expect(shoot(1, false)).toBe(1);
    expect(shoot(-1, false)).toBe(1);
    expect(shoot(1, true)).toBe(0);
  });

  it('FB-E1: Tore der Fußballer allein zählen nie für die Spielfigur', () => {
    const f = new FootballSim(FIELD, 'ohne');
    for (let t = 0; t < 60 * 300; t++) f.step(DT, null);
    expect(f.score[0] + f.score[1]).toBeGreaterThan(0);
    expect(f.spielfigurTore).toBe(0);
  });

  it('Trikots aus Palette v2, nie die rote Jacke der Spielfigur', () => {
    const palette = new Set(
      readFileSync('art/palette/zahlenheim.gpl', 'utf8')
        .split('\n')
        .map((l) => /#([0-9A-Fa-f]{6})/.exec(l)?.[1]?.toLowerCase())
        .filter((x): x is string => !!x)
        .map((x) => `#${x}`),
    );
    for (const c of [...TRIKOTS.flat(), ...TORWART_TRIKOT]) expect(palette.has(c)).toBe(true);
    for (const team of [0, 1] as const)
      for (let slot = 0; slot < TEAM_SIZE; slot++) {
        const m = fussballFarben(team, slot);
        expect(m.get(SPIELER_RAMPEN.jacke[1])).not.toBe('#dc3132');
        expect([...m.values()].every((c) => palette.has(c))).toBe(true);
      }
  });
});
