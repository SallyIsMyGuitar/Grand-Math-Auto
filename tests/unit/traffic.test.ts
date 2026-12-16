import { describe, expect, it } from 'vitest';
import { CAR, vehicleOverlapsAny } from '../../src/entities/vehicle';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { buildLaneGraph, pointAt, type LaneGraph } from '../../src/traffic/laneGraph';
import { TrafficSim, groupNodes, type TrafficObstacle } from '../../src/traffic/simulation';
import { SIGNAL_CYCLE, findSignals, signalColors } from '../../src/traffic/signals';
import { TRAFFIC_CAR_COUNT, TRAFFIC_ROAD_CLASSES, TRAFFIC_UTURN_AFTER } from '../../src/traffic/config';
import { MAP_REGISTRY } from '../../src/world/maps';
import { buildZahlenheimSpec } from '../../src/world/maps/zahlenheim';
import { vehicleHardColliders } from '../../src/world/worldMap';

const DT = 1 / 60;
const spec = buildZahlenheimSpec();
const graph = buildLaneGraph(spec);
const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();

/** Überlappen sich zwei Fahrzeugformen (je drei Kreise wie die Fahrphysik)? */
function bodiesOverlap(a: { x: number; y: number; heading: number }, b: { x: number; y: number; heading: number }): boolean {
  const r = CAR.width / 2;
  const half = CAR.length / 2 - r;
  const circles = (c: typeof a) => [-half, 0, half].map((o) => ({ x: c.x + Math.cos(c.heading) * o, y: c.y + Math.sin(c.heading) * o }));
  return circles(a).some((p) => circles(b).some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 2 * r - 1));
}

function reachable(g: LaneGraph, from: number): Set<number> {
  const seen = new Set([from]);
  const todo = [from];
  while (todo.length) {
    const l = todo.pop()!;
    for (const c of g.outgoing[l]!) {
      const to = g.connectors[c]!.toLane;
      if (!seen.has(to)) {
        seen.add(to);
        todo.push(to);
      }
    }
  }
  return seen;
}

describe('LW-1 Fahrspurgraph Zahlenheim', () => {
  it('nur befahrbare Verkehrsstraßen, je Straßenabschnitt zwei Spuren im Rechtsverkehr', () => {
    const ids = new Set(graph.lanes.map((l) => l.roadId));
    for (const r of spec.roads ?? []) expect(ids.has(r.id)).toBe(TRAFFIC_ROAD_CLASSES.includes(r.roadClass));
    for (const l of graph.lanes) {
      const road = spec.roads!.find((r) => r.id === l.roadId)!;
      const p = l.pts[0]!;
      // Rechte Fahrbahnseite: nach Osten südlich, nach Westen nördlich, nach Süden westlich, nach Norden östlich der Mittellinie.
      if (road.axis === 'h') expect(Math.sign(p.y - road.at)).toBe(l.dir.x);
      else expect(Math.sign(p.x - road.at)).toBe(-l.dir.y);
      expect(graph.lanes[l.reverse]!.reverse).toBe(l.index);
    }
  });

  it('jede befahrene Spur hat eine Fortsetzung, Wenden nur an Sackgassen', () => {
    for (const l of graph.lanes) if (!l.disabled) expect(graph.outgoing[l.index]!.length).toBeGreaterThan(0);
    for (const c of graph.connectors) expect(c.turn === 'uturn').toBe(graph.nodes[c.node]!.deadEnd);
  });

  it('das befahrene Netz ist stark zusammenhängend; gesperrt sind nur Altstadtspuren mit Parkplätzen am Fahrbahnrand', () => {
    const enabled = graph.lanes.filter((l) => !l.disabled);
    for (const l of [enabled[0]!, enabled[Math.floor(enabled.length / 2)]!, enabled[enabled.length - 1]!]) expect(reachable(graph, l.index).size).toBe(enabled.length);
    const disabledRoads = [...new Set(graph.lanes.filter((l) => l.disabled).map((l) => l.roadId))].sort();
    expect(disabledRoads.every((r) => r.startsWith('altstadt-'))).toBe(true);
    expect(enabled.length).toBeGreaterThan(graph.lanes.length - 8);
  });

  it('keine befahrene Bahn führt über einen Parkplatz (Fahrzeuge der Spielfigur bleiben unberührt)', () => {
    const rects = (spec.parking ?? []).map((p) => {
      const h = Math.abs(Math.cos(p.heading)) >= Math.abs(Math.sin(p.heading));
      return { x: p.x - (h ? 26 : 15), y: p.y - (h ? 15 : 26), w: h ? 52 : 30, h: h ? 30 : 52 };
    });
    const paths = [...graph.lanes.filter((l) => !l.disabled), ...graph.connectors.filter((c) => graph.outgoing[c.fromLane]!.includes(c.index))];
    for (const p of paths) {
      for (let s = 0; s <= p.length; s += 4) {
        const q = pointAt(p, s);
        expect(rects.some((r) => q.x + 11 > r.x && q.x - 11 < r.x + r.w && q.y + 11 > r.y && q.y - 11 < r.y + r.h)).toBe(false);
      }
    }
  });

  it('alle Bahnen (Spuren, Abbiege- und Wendebögen) sind für die Fahrzeugform frei von festen Hindernissen', () => {
    const hard = vehicleHardColliders(zahlenheim());
    const hits: string[] = [];
    for (const p of [...graph.lanes, ...graph.connectors]) {
      for (let s = 0; s <= p.length; s += 4) {
        const q = pointAt(p, s);
        if (vehicleOverlapsAny(q.x, q.y, q.heading, hard)) {
          hits.push(`${p.kind} ${p.index} @ ${Math.round(q.x)}/${Math.round(q.y)}`);
          break;
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('Kreuzungsgruppen: eng benachbarte Knoten teilen sich eine Freigabe', () => {
    const { group, controlled } = groupNodes(graph);
    // Westring: Nordgasse (y 1488) und Birkenweg (y 1536) bilden einen gemeinsamen Kreuzungsbereich.
    const at = (x: number, y: number) => graph.nodes.find((n) => n.x === x && n.y === y)!.index;
    expect(group[at(1840, 1488)]).toBe(group[at(1840, 1536)]);
    expect(controlled[group[at(1840, 1488)]!]).toBe(true);
    // Reine Kurven (Rosenweg/Gartenweg) brauchen keine Freigabe.
    expect(controlled[group[at(816, 640)]!]).toBe(false);
  });
});

describe('LW-1 Verkehrssimulation', () => {
  it('zehn Minuten ohne Überlappung, alle Fahrzeuge kommen voran, deterministisch', () => {
    const run = () => {
      const sim = new TrafficSim(graph, 'test-a');
      const dist = sim.cars.map(() => 0);
      let overlaps = 0;
      for (let t = 0; t < 60 * 600; t++) {
        const before = sim.cars.map((c) => ({ x: c.x, y: c.y }));
        sim.step(DT, []);
        sim.cars.forEach((c, i) => (dist[i]! += Math.hypot(c.x - before[i]!.x, c.y - before[i]!.y)));
        if (t % 20 === 0) {
          for (let i = 0; i < sim.cars.length; i++) for (let j = i + 1; j < sim.cars.length; j++) if (bodiesOverlap(sim.cars[i]!, sim.cars[j]!)) overlaps++;
        }
      }
      return { sim, dist, overlaps };
    };
    const a = run();
    expect(a.sim.cars).toHaveLength(TRAFFIC_CAR_COUNT);
    expect(a.overlaps).toBe(0);
    // Mindestens 15 000 px in zehn Minuten (Durchschnitt > 25 px/s): kein Fahrzeug bleibt dauerhaft hängen.
    for (const d of a.dist) expect(d).toBeGreaterThan(15_000);
    const b = run();
    expect(b.sim.cars.map((c) => [c.x, c.y])).toEqual(a.sim.cars.map((c) => [c.x, c.y]));
  });

  it('hohe Dichte (40 Fahrzeuge): kein Stillstand, Überlappung nur im seltenen Sicherheitsventil', () => {
    const sim = new TrafficSim(graph, 'test-dicht', 40);
    const dist = sim.cars.map(() => 0);
    let overlaps = 0;
    let valves = 0;
    for (let t = 0; t < 60 * 300; t++) {
      const before = sim.cars.map((c) => ({ x: c.x, y: c.y, ghost: c.ghost }));
      sim.step(DT, []);
      sim.cars.forEach((c, i) => {
        dist[i]! += Math.hypot(c.x - before[i]!.x, c.y - before[i]!.y);
        if (c.ghost > before[i]!.ghost) valves++;
      });
      if (t % 20 === 0)
        for (let i = 0; i < sim.cars.length; i++)
          for (let j = i + 1; j < sim.cars.length; j++) {
            const a = sim.cars[i]!;
            const b = sim.cars[j]!;
            if (a.ghost <= 0 && b.ghost <= 0 && bodiesOverlap(a, b)) overlaps++;
          }
    }
    expect(overlaps).toBe(0);
    // Doppelte Zieldichte: gegenseitige Blockaden werden meist durch Wenden gelöst, das Durchfahren bleibt die Ausnahme.
    expect(valves).toBeLessThanOrEqual(10);
    for (const d of dist) expect(d).toBeGreaterThan(3_000);
  });

  it('Verkehrsdichte je Straßenklasse: Hauptstraßen belebter als die Altstadt (Z19)', () => {
    const sim = new TrafficSim(graph, 'test-dichte', 20);
    const time: Record<string, number> = { haupt: 0, altstadt: 0 };
    for (let t = 0; t < 60 * 600; t++) {
      sim.step(DT, []);
      if (t % 10) continue;
      for (const c of sim.cars) {
        const ref = c.route[0]!;
        if (ref.kind === 'lane') {
          const cls = graph.lanes[ref.index]!.roadClass;
          if (cls in time) time[cls]!++;
        }
      }
    }
    const length = (cls: string) => graph.lanes.filter((l) => l.roadClass === cls).reduce((a, l) => a + l.length, 0);
    expect(time.haupt! / length('haupt')).toBeGreaterThan((time.altstadt! / length('altstadt')) * 1.5);
  });

  it('hält vor der Spielfigur und berührt sie nicht (Z18); wendet nach längerer Blockade', () => {
    const sim = new TrafficSim(graph, 'test-halt', 1);
    const car = sim.cars[0]!;
    // Spielfigur 120 px vor dem Fahrzeug auf seiner Spur.
    const ref = car.route[0]!;
    expect(ref.kind).toBe('lane');
    const lane = graph.lanes[(ref as { index: number }).index]!;
    const ahead = Math.min(car.s + 120, lane.length - 1);
    const p = pointAt(lane, ahead);
    const obstacle: TrafficObstacle = { x: p.x, y: p.y, r: 8, kind: 'player' };
    let minGap = Infinity;
    let leftLane = false;
    for (let t = 0; t < 60 * (TRAFFIC_UTURN_AFTER + 6); t++) {
      sim.step(DT, [obstacle]);
      const front = { x: car.x + Math.cos(car.heading) * (CAR.length / 2), y: car.y + Math.sin(car.heading) * (CAR.length / 2) };
      minGap = Math.min(minGap, Math.hypot(front.x - p.x, front.y - p.y) - 8);
      if (car.route[0]!.kind !== 'lane' || (car.route[0] as { index: number }).index !== lane.index) leftLane = true;
    }
    expect(minGap).toBeGreaterThan(0);
    expect(leftLane).toBe(true);
  });
});

describe('LW-1 Anbindung im Spielkern', () => {
  it('ohne Option kein Verkehr (bestehende Tests und Diedorf unverändert)', () => {
    expect(new GameCore(zahlenheim()).traffic).toBeNull();
  });

  it('Verkehr berührt keine Lehrkraft und keine Spielfigur am Start', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'kern' });
    expect(core.traffic!.cars).toHaveLength(TRAFFIC_CAR_COUNT);
    let touches = 0;
    for (let t = 0; t < 60 * 120; t++) {
      core.step(DT, NO_INPUT);
      for (const c of core.traffic!.bodyCircles()) {
        for (const p of core.providers) if (Math.hypot(c.x - p.x, c.y - p.y) < c.r + 8) touches++;
        if (Math.hypot(c.x - core.player.x, c.y - core.player.y) < c.r + 8) touches++;
      }
    }
    expect(touches).toBe(0);
  });

  it('das gesteuerte Fahrzeug durchdringt kein Verkehrsfahrzeug (Z20, weiche Sperre ohne Schaden)', () => {
    const core = new GameCore(zahlenheim(), { traffic: true, trafficSeed: 'ramm', trafficCount: 1 });
    const other = core.traffic!.cars[0]!;
    // Verkehrsfahrzeug festhalten: Spielfigur steht unmittelbar vor ihm.
    const mine = core.vehicles[0]!;
    core.mode = 'driving';
    core.activeVehicleId = mine.id;
    Object.assign(mine, { x: other.x - Math.cos(other.heading) * 140, y: other.y - Math.sin(other.heading) * 140, heading: other.heading, speed: 0 });
    let overlap = 0;
    for (let t = 0; t < 60 * 4; t++) {
      core.step(DT, { ...NO_INPUT, action2Held: true });
      if (bodiesOverlap(mine, other)) overlap++;
    }
    expect(overlap).toBe(0);
  });

  it('Rechenzeit: zehn Minuten Verkehr unter 3 s (Richtwert für iPads mit Reserve)', () => {
    const sim = new TrafficSim(graph, 'zeit');
    const t0 = performance.now();
    for (let t = 0; t < 60 * 600; t++) sim.step(DT, []);
    expect(performance.now() - t0).toBeLessThan(3000);
  });
});

describe('LW-2 Ampeln', () => {
  it('Ampeln an den vier Einmündungen der Ausfallstraßen in den Ring (zwei Hauptstraßen)', () => {
    const sigs = findSignals(graph).map((s) => `${graph.nodes[s.node]!.x}/${graph.nodes[s.node]!.y}`).sort();
    expect(sigs).toEqual(['1840/1808', '2384/1360', '2768/2480', '3280/2064']);
  });

  it('nie beide Richtungen zugleich frei; Umlauf mit Gelb und Alles-Rot', () => {
    const sig = findSignals(graph)[0]!;
    const seen = new Set<string>();
    for (let t = 0; t < SIGNAL_CYCLE * 3; t += 0.1) {
      const c = signalColors(sig, t);
      expect(c.h === 'red' || c.v === 'red').toBe(true);
      seen.add(`${c.h}-${c.v}`);
    }
    expect(seen).toEqual(new Set(['green-red', 'yellow-red', 'red-red', 'red-green', 'red-yellow']));
  });

  it('kein Fahrzeug fährt bei Rot in eine Ampelkreuzung ein (zehn Minuten, 20 Fahrzeuge)', () => {
    const sim = new TrafficSim(graph, 'ampel', 20);
    let entries = 0;
    let onRed = 0;
    for (let t = 0; t < 60 * 600; t++) {
      const before = sim.cars.map((c) => c.route[0]!);
      const colors = sim.cars.map((c) => (c.route[0]!.kind === 'lane' ? sim.gateColor((c.route[0] as { index: number }).index) : null));
      sim.step(DT, []);
      sim.cars.forEach((c, i) => {
        if (colors[i] === null || c.route[0] === before[i]) return;
        entries++;
        if (colors[i] === 'red') onRed++;
      });
    }
    expect(entries).toBeGreaterThan(50);
    expect(onRed).toBe(0);
  });

  it('Signalgeber stehen am rechten Fahrbahnrand jeder geregelten Zufahrt', () => {
    const sim = new TrafficSim(graph, 'geber', 0);
    const heads = sim.signalHeads();
    expect(heads.length).toBe(sim.gates.size);
    for (const h of heads) {
      const lane = graph.lanes[h.lane]!;
      const road = spec.roads!.find((r) => r.id === lane.roadId)!;
      // Abstand zur Mittellinie größer als die halbe Fahrbahn, auf der rechten Seite.
      const across = road.axis === 'h' ? (h.y - road.at) * lane.dir.x : -(h.x - road.at) * lane.dir.y;
      expect(across).toBeGreaterThan(lane.halfWidth);
    }
  });
});
