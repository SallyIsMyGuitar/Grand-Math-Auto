// ZW-E1: Navi der Spezialmissionen – Wegnetz, Türwahl und ein vollständiger Durchlauf jeder Mission, bei dem die Spielfigur
// nur dem Navi-Pfeil folgt (echte Kollision, Türen beim Draufgehen, kein Teleport).
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { naviWelt } from '../../src/game/naviWelt';
import { Navi, Wegnetz, type NaviZiel } from '../../src/game/navi';
import { MissionController, SpezialMotor, spezialmissionen, ZIEL_RADIUS, raumZielpunkt, type Ortsangabe, type Zielpunkt } from '../../src/missions';
import { resolveMapSelection, weltSelection } from '../../src/world/maps';
import { WELT_IDS } from '../../src/world/welten';
import { circleOverlapsAny } from '../../src/world/collision';
import { createPlayer, stepPlayer, type PlayerState } from '../../src/entities/player';
import { PLAYER } from '../../src/config';

const DT = 1 / 60;

describe('Wegnetz (ZW-E1)', () => {
  // 400 × 200, Mauer bei x 200 mit einer Lücke unten (y 160–200).
  const welt = { breite: 400, hoehe: 200, kollision: [{ x: 196, y: 0, w: 8, h: 160 }], kreise: [], raeume: [] };

  it('Route führt durch die Lücke statt in Luftlinie gegen die Mauer', () => {
    const navi = new Navi(welt);
    const s = navi.stand({ x: 340, y: 40 }, { x: 60, y: 40, raum: null, karte: { x: 60, y: 40 } }, ZIEL_RADIUS);
    expect(s.route.length).toBeGreaterThan(2);
    expect(s.route.some((p) => Math.abs(p.x - 200) < 16 && p.y > 160)).toBe(true);
    // Pfeil zeigt zunächst schräg nach unten (zur Lücke), nicht waagerecht zur Mauer.
    expect(s.richtung!.y).toBeGreaterThan(0.3);
    expect(s.weglaenge!).toBeGreaterThan(280 + 100);
  });

  it('kein Pfeil am Ziel und im Suchkreis', () => {
    const navi = new Navi(welt);
    expect(navi.stand({ x: 60, y: 60 }, { x: 60, y: 40, raum: null, karte: { x: 60, y: 40 } }, ZIEL_RADIUS).richtung).toBeNull();
    expect(navi.stand({ x: 120, y: 40, suchRadius: 100 }, { x: 60, y: 40, raum: null, karte: { x: 60, y: 40 } }, ZIEL_RADIUS).richtung).toBeNull();
  });

  it('Händler zählen als Hindernis', () => {
    const frei = new Wegnetz(welt);
    const mitHaendler = new Wegnetz({ ...welt, kreise: [{ x: 100, y: 100, r: 7 }] });
    expect(frei.frei[frei.index({ x: 100, y: 100 })]).toBe(1);
    expect(mitHaendler.frei[mitHaendler.index({ x: 100, y: 100 })]).toBe(0);
  });
});

describe('Navi in Zahlenheim (ZW-E1)', () => {
  const core = new GameCore(resolveMapSelection('').load(), {});
  const navi = new Navi(naviWelt(core));

  it('Rathaus: Marke an der Tür mit Platz davor, nicht an der Westtür hinter dem Obststand', () => {
    const west = core.doors.find((d) => d.id === 'tuer-bau-alt-rathaus-west')!;
    const tuer = navi.besteTuer('innen-rathaus')!;
    expect(tuer).not.toEqual({ x: west.outside.x, y: west.outside.y });
    expect(core.doors.filter((d) => d.interiorId === 'innen-rathaus').map((d) => `${d.outside.x},${d.outside.y}`)).toContain(`${tuer.x},${tuer.y}`);
  });

  it('jede Tür eines Gebäudes ist im Wegnetz von der Startposition aus erreichbar', () => {
    const start = core.player;
    for (const d of core.doors) {
      const s = navi.stand({ x: d.outside.x, y: d.outside.y }, { x: start.x, y: start.y, raum: null, karte: { x: start.x, y: start.y } }, 8);
      expect(s.weglaenge, d.id).not.toBeNull();
    }
  });
});

/**
 * Durchlauf: Die Spielfigur startet bei der Lehrkraft und bewegt sich nur in Richtung des Navi-Pfeils (Achse = Richtung).
 * Aufgaben gelten sofort als gelöst, Zwischendialoge als gelesen. Gesperrte Räume öffnet der Schritt wie im Spiel.
 */
function durchlauf(missionId: string): { fertig: boolean; protokoll: string[]; sekunden: number } {
  const core = new GameCore(resolveMapSelection('').load(), {});
  const navi = new Navi(naviWelt(core));
  const ortPunkt = (a: Ortsangabe, lehrkraft: string): Zielpunkt | null => {
    if ('ort' in a) return core.map.spec?.places?.find((p) => p.id === a.ort) ?? null;
    if ('lehrkraft' in a) return core.providers.find((p) => p.id === lehrkraft) ?? null;
    if ('npc' in a) {
      const z = raumZielpunkt(core.interiors, a.npc);
      const t = z?.raum ? navi.besteTuer(z.raum) : null;
      return z && t ? { ...z, karte: t } : z;
    }
    return a;
  };
  const m = spezialmissionen.find((x) => x.id === missionId)!;
  const motor = new SpezialMotor([m], ortPunkt);
  const missions = new MissionController();
  missions.onCompleted(() => motor.aufgabenErledigt());
  motor.onMeldung((e) => {
    if (e.art === 'aufgaben') missions.startPrepared(e.providerId, e.definition);
  });
  const lk = core.providers.find((p) => p.id === m.lehrkraft)!;
  core.player.x = lk.x;
  core.player.y = lk.y + 24;
  motor.starten(m);
  const protokoll: string[] = [];
  let letzter = '';
  let stillstand = 0;
  let letztePos = { x: core.player.x, y: core.player.y };
  const grenze = 60 * 60 * 6; // 6 Spielminuten
  for (let t = 0; t < grenze && motor.aktiv; t++) {
    core.gesperrteRaeume.clear(); // Spezialräume: der Schritt öffnet sie (SM-E1); hier für alle Schritte offen
    if (missions.state.status === 'active') {
      missions.update({ status: 'completed', mission: missions.state.mission });
      missions.update({ status: 'idle' });
      continue;
    }
    if (motor.offenesGespraech) {
      motor.gespraechGelesen();
      continue;
    }
    const ziel = motor.naviZiel;
    const p = core.getCameraTarget();
    const s = navi.stand(ziel, { x: p.x, y: p.y, raum: core.interiorId, karte: core.overworldPosition() }, ZIEL_RADIUS * 0.5);
    const key = `${motor.schrittIndex}|${core.interiorId ?? '-'}`;
    if (key !== letzter) {
      protokoll.push(key);
      letzter = key;
    }
    const r = s.richtung ?? { x: 0, y: 0 };
    // Suchschritt: im Kreis auf den Gegenstand zugehen (er ist in der Welt sichtbar).
    const g = motor.gegenstaende[0];
    const achse = !s.richtung && g && !core.interiorId ? { x: g.x - p.x, y: g.y - p.y } : r;
    const l = Math.hypot(achse.x, achse.y) || 1;
    core.step(DT, { ...NO_INPUT, axisX: achse.x / l, axisY: achse.y / l });
    motor.update(core.getCameraTarget().x, core.getCameraTarget().y);
    if (t % 120 === 0) {
      const q = core.getCameraTarget();
      stillstand = Math.hypot(q.x - letztePos.x, q.y - letztePos.y) < 4 ? stillstand + 1 : 0;
      letztePos = { x: q.x, y: q.y };
      if (stillstand >= 3) {
        protokoll.push(`hängt bei ${Math.round(q.x)},${Math.round(q.y)} in ${core.interiorId ?? 'Welt'}`);
        break;
      }
    }
  }
  return { fertig: !motor.aktiv, protokoll, sekunden: 0 };
}

describe('Spezialmissionen nur mit dem Navi-Pfeil durchspielen (ZW-E1)', () => {
  for (const m of spezialmissionen) {
    it(`${m.titel} (${m.lehrkraft})`, () => {
      const r = durchlauf(m.id);
      expect(r.fertig, r.protokoll.join(' → ')).toBe(true);
    }, 60_000);
  }
});

/**
 * Pfeil im Raum (Befunde 20.12.2026 und 23.12.2026): Die Luftlinie zur Person oder zum Ausgang führt in manchen Räumen durch
 * Einrichtung (Schulbänke). Von jedem freien Punkt jedes Raums aller vier Welten führt der Pfeil mit Tastatursteuerung (acht
 * Richtungen, wie im E2E-Test) zur Person und wieder hinaus, ohne an Einrichtung hängenzubleiben.
 */
describe.each(WELT_IDS)('Navi in den Räumen führt um die Einrichtung herum: %s', (welt) => {
  const core = new GameCore(weltSelection(welt)!.load(), {});
  const navi = new Navi(naviWelt(core));
  const amZiel = ZIEL_RADIUS * 0.5;
  const achse = (v: number): number => (v > 0.38 ? 1 : v < -0.38 ? -1 : 0);
  /** Ziel im Freien: Der Pfeil führt im Raum zum Ausgang. */
  const draussen = { x: core.player.x, y: core.player.y };

  for (const raum of core.interiors) {
    it(raum.id, () => {
      const z = raumZielpunkt(core.interiors, raum.npc.id)!;
      const zurPerson = { x: z.x, y: z.y, raum: raum.id };
      const haengt: string[] = [];
      const laufe = (x: number, y: number, ziel: NaviZiel, da: (p: PlayerState) => boolean): boolean => {
        const p = createPlayer(x, y);
        let richtung: { readonly x: number; readonly y: number } | null = null;
        for (let t = 0; t < 60 * 20; t++) {
          if (da(p)) return true;
          // Wie `GameScene.naviAktualisieren`: neu berechnet alle sechs Simulationsschritte.
          if (t % 6 === 0) richtung = navi.stand(ziel, { x: p.x, y: p.y, raum: raum.id, karte: raum.doors[0]!.outside }, amZiel).richtung;
          if (!richtung) return false;
          stepPlayer(p, achse(richtung.x), achse(richtung.y), DT, raum.colliders);
        }
        return false;
      };
      // Nischen hinter der Einrichtung, die vom Eingang aus nicht erreichbar sind, zählen nicht.
      const netz = new Wegnetz({ breite: raum.floor.w, hoehe: raum.floor.h, kollision: raum.colliders, kreise: [] }, undefined, { x: raum.floor.x, y: raum.floor.y });
      const abEingang = netz.feld([raum.entry]);
      for (let y = raum.floor.y + 12; y < raum.floor.y + raum.floor.h - 8; y += 16) {
        for (let x = raum.floor.x + 12; x < raum.floor.x + raum.floor.w - 8; x += 16) {
          if (circleOverlapsAny(x, y, PLAYER.radius, raum.colliders) || abEingang[netz.index({ x, y })]! < 0) continue;
          const wo = `${x - raum.floor.x},${y - raum.floor.y}`;
          if (!laufe(x, y, zurPerson, (p) => Math.hypot(p.x - z.x, p.y - z.y) <= amZiel + 1)) haengt.push(`Person ab ${wo}`);
          if (!laufe(x, y, draussen, (p) => Math.hypot(p.x - raum.exit.x, p.y - raum.exit.y) <= 6)) haengt.push(`Ausgang ab ${wo}`);
        }
      }
      expect(haengt, `Startpunkte ohne Ankunft (Raumkoordinaten): ${haengt.join(' ')}`).toEqual([]);
    });
  }
});
