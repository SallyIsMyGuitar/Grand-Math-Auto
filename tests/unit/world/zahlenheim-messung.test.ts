// Messwerte Zahlenheim (Kompilierung, Collider je Kanal, Kollisionsabfragen). Nur Richtwerte aus der Testumgebung; die
// Tests prüfen großzügige Obergrenzen und geben mit GMA_MEASURE=1 die Messwerte aus. Sie ersetzen keinen Test auf dem iPad.
import { describe, expect, it } from 'vitest';
import { PLAYER } from '../../../src/config';
import { CAR, vehicleOverlapsAny } from '../../../src/entities/vehicle';
import { circleOverlapsAny, type Colliders } from '../../../src/world/collision';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';
import { compileWorldSpec } from '../../../src/world/spec/compile';
import type { Rect } from '../../../src/world/types';
import { deriveGeometry } from '../../../src/world/spec/derive';

const rectsOf = (c: Colliders): readonly Rect[] => ('rects' in c ? c.rects : c);
const median = (a: number[]): number => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]!;
const out = (label: string, value: unknown): void => {
  if (process.env['GMA_MEASURE']) console.log(`MESSUNG ${label}: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
};

describe('Zahlenheim: Messwerte (Richtwerte, keine iPad-Werte)', () => {
  const spec = buildZahlenheimSpec();

  it('Kompilierungszeit (Median aus 15 Läufen nach Aufwärmen)', () => {
    compileWorldSpec(spec);
    const times: number[] = [];
    for (let i = 0; i < 15; i++) {
      const t = performance.now();
      compileWorldSpec(buildZahlenheimSpec());
      times.push(performance.now() - t);
    }
    out('Kompilierung inkl. Spec-Aufbau (ms)', { median: +median(times).toFixed(1), min: +Math.min(...times).toFixed(1), max: +Math.max(...times).toFixed(1) });
    expect(median(times)).toBeLessThan(2000);
  });

  it('Collider-Anzahl getrennt nach Kollisionskanälen', () => {
    const g = deriveGeometry(spec);
    const map = compileWorldSpec(spec);
    const counts = {
      beide: g.shared.length,
      nurFussgaenger: g.pedestrianOnly.length,
      nurFahrzeug: g.vehicleOnly.length,
      fussgaengerGesamt: rectsOf(map.playerColliders).length,
      fahrzeugGesamt: rectsOf(map.vehicleColliders).length,
    };
    out('Collider je Kanal', counts);
    expect(counts.fussgaengerGesamt).toBe(counts.beide + counts.nurFussgaenger);
    expect(counts.fahrzeugGesamt).toBe(counts.beide + counts.nurFahrzeug);
    expect(counts.beide).toBeLessThanOrEqual(480);
  });

  it('Kollisionsabfragezeiten (Spielfigur-Kreis und Fahrzeug über die ganze Karte)', () => {
    const map = compileWorldSpec(spec);
    const N = 200_000;
    let seed = 12345;
    const rnd = (): number => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const pts = Array.from({ length: N }, () => ({ x: rnd() * 5120, y: rnd() * 3840, h: rnd() * Math.PI * 2 }));
    let hitsP = 0;
    let t = performance.now();
    for (const p of pts) if (circleOverlapsAny(p.x, p.y, PLAYER.radius, map.playerColliders)) hitsP++;
    const playerUs = ((performance.now() - t) / N) * 1000;
    let hitsV = 0;
    t = performance.now();
    for (const p of pts) if (vehicleOverlapsAny(p.x, p.y, p.h, map.vehicleColliders, CAR)) hitsV++;
    const vehicleUs = ((performance.now() - t) / N) * 1000;
    out('Kollisionsabfrage (µs je Abfrage)', { spielfigur: +playerUs.toFixed(2), fahrzeug: +vehicleUs.toFixed(2), anfragen: N, trefferSpielfigur: hitsP, trefferFahrzeug: hitsV });
    expect(hitsP).toBeGreaterThan(0);
    expect(hitsV).toBeGreaterThan(hitsP / 2);
    expect(playerUs).toBeLessThan(50);
    expect(vehicleUs).toBeLessThan(100);
  });
});
