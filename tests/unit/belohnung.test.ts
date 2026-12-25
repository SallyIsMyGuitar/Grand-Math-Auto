// BS-E1: Belohnungsspiele (Zeitfahren, Geschicklichkeitsparcours).
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { MAP_REGISTRY } from '../../src/world/maps';
import { vehicleHardColliders } from '../../src/world/worldMap';
import { circleOverlapsAny } from '../../src/world/collision';
import { VEHICLE_PARAMS, vehiclePenetrates } from '../../src/entities/vehicle';
import { PLAYER } from '../../src/config';
import {
  BELOHNUNGSSPIEL_KATALOG,
  FELDWEGRUNDE,
  HUETCHEN_RADIUS,
  ORTSRUNDE,
  PARCOURS,
  PARKRUNDE,
  POSTEN_PREFIX,
  type Zeitfahren,
} from '../../src/belohnung/katalog';
import { BelohnungsLauf, medailleFuer, winkelAbstand } from '../../src/belohnung/motor';
import { BelohnungsSteuerung, spielVonPosten, zeitText, type SteuerungsMeldung } from '../../src/belohnung/steuerung';
import { Missionsziele } from '../../src/missions/ziele';
import {
  BELOHNUNG_AB_XP,
  BELOHNUNGSSPIELE,
  emptyProgress,
  ProgressStore,
  recordMedal,
  recordMission,
  sameProgress,
  type ProgressState,
} from '../../src/progress';
import { DT, fahreAuf, ParcoursFahrer } from './belohnung-fahrer';

const zahlenheim = () => MAP_REGISTRY.find((e) => e.key === 'zahlenheim')!.load();

describe('Katalog: Lage in der Welt', () => {
  const map = zahlenheim();
  it('vier Spiele in Codereihenfolge, je Spiel genau ein Eintrag', () => {
    expect(BELOHNUNGSSPIEL_KATALOG.map((s) => s.id)).toEqual([...BELOHNUNGSSPIELE]);
  });
  for (const s of BELOHNUNGSSPIEL_KATALOG) {
    it(`${s.id}: Streckenposten frei begehbar, Startpose frei befahrbar`, () => {
      expect(circleOverlapsAny(s.posten.x, s.posten.y, PLAYER.radius, map.playerColliders)).toBe(false);
      expect(vehiclePenetrates(s.start.x, s.start.y, s.start.heading, vehicleHardColliders(map), VEHICLE_PARAMS[s.fahrzeug])).toBe(false);
      expect(map.data.vehicles.some((v) => (v.kind ?? 'kleinwagen') === s.fahrzeug)).toBe(true);
    });
  }
  it('Parcours: Hütchen, Bucht und Linie liegen auf dem Acker Süd und frei von Hindernissen', () => {
    const acker = { x: 2848, y: 3152, w: 928, h: 248 };
    const drin = (x: number, y: number) => x >= acker.x && x <= acker.x + acker.w && y >= acker.y && y <= acker.y + acker.h;
    for (const h of PARCOURS.huetchen) {
      expect(drin(h.x, h.y)).toBe(true);
      expect(circleOverlapsAny(h.x, h.y, HUETCHEN_RADIUS, vehicleHardColliders(map))).toBe(false);
    }
    expect(drin(PARCOURS.bucht.x, PARCOURS.bucht.y)).toBe(true);
    expect(drin(PARCOURS.linie.x, PARCOURS.linie.y1) && drin(PARCOURS.linie.x, PARCOURS.linie.y2)).toBe(true);
    // Bucht: zwischen den Hütchen links und rechts bleiben je Seite mindestens 10 px neben dem Traktor.
    expect((PARCOURS.bucht.breite - VEHICLE_PARAMS.traktor.width) / 2 - HUETCHEN_RADIUS).toBeGreaterThanOrEqual(10);
  });
});

describe('Ablauf', () => {
  it('Medaillengrenzen', () => {
    expect(medailleFuer([10, 20, 30], 10)).toBe(3);
    expect(medailleFuer([10, 20, 30], 10.01)).toBe(2);
    expect(medailleFuer([10, 20, 30], 30)).toBe(1);
    expect(medailleFuer([10, 20, 30], 31)).toBeNull();
    expect(winkelAbstand(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
    expect(zeitText(27.44)).toBe('0:27,4');
    expect(zeitText(61.05)).toBe('1:01,0');
  });

  it('Zeitfahren: Zeit läuft erst ab der ersten Bewegung, Ringe zählen nur in Reihenfolge', () => {
    const lauf = new BelohnungsLauf(ORTSRUNDE);
    const v = { id: 'x', kind: 'kleinwagen' as const, x: ORTSRUNDE.start.x, y: ORTSRUNDE.start.y, heading: 0, speed: 0 };
    lauf.schritt(1, v);
    expect(lauf.zeit).toBe(0);
    v.speed = 10;
    // zweiter Ring zuerst: zählt nicht
    Object.assign(v, ORTSRUNDE.ringe[1]);
    expect(lauf.schritt(1, v)).toEqual([{ art: 'los' }]);
    expect(lauf.naechster).toBe(0);
    for (const [i, r] of ORTSRUNDE.ringe.entries()) {
      Object.assign(v, { x: r.x, y: r.y });
      const m = lauf.schritt(1, v);
      if (i < ORTSRUNDE.ringe.length - 1) expect(m).toEqual([{ art: 'ring', index: i + 1, von: ORTSRUNDE.ringe.length }]);
      else expect(m).toEqual([{ art: 'ziel', zeit: 10, fehler: null, medaille: 3 }]);
    }
    expect(lauf.fertig).toBe(true);
    expect(lauf.schritt(1, v)).toEqual([]);
  });

  for (const s of [ORTSRUNDE, PARKRUNDE, FELDWEGRUNDE] as Zeitfahren[]) {
    it(`${s.id}: Testfahrer schafft die Runde ohne Hindernis und klar unter der Goldzeit`, () => {
      const core = new GameCore(zahlenheim());
      expect(core.inFahrzeugSetzen(s.fahrzeug, s.start)).not.toBeNull();
      const lauf = new BelohnungsLauf(s);
      let beruehrt = 0;
      for (let t = 0; t < 120 * 60 && !lauf.fertig; t++) {
        core.step(DT, fahreAuf(core, lauf.ziel!));
        if (core.touchingObstacle) beruehrt++;
        lauf.schritt(DT, core.activeVehicle!);
      }
      expect(lauf.fertig).toBe(true);
      expect(beruehrt).toBe(0);
      // Gold verlangt etwa 25 % Zuschlag auf den Testfahrer ohne Verkehr (Zeitmarken docs/spiel/BELOHNUNGSSPIELE.md).
      expect(lauf.zeit * 1.15).toBeLessThan(s.zeiten[0]);
      expect(lauf.zeit * 1.4).toBeGreaterThan(s.zeiten[0]);
    });
  }

  it('Parcours: Testfahrer fährt fehlerfrei durch alle drei Stationen (Gold)', () => {
    const core = new GameCore(zahlenheim());
    core.inFahrzeugSetzen('traktor', PARCOURS.start);
    const lauf = new BelohnungsLauf(PARCOURS);
    const f = new ParcoursFahrer(PARCOURS);
    const meldungen: string[] = [];
    for (let t = 0; t < 120 * 60 && !lauf.fertig; t++) {
      core.step(DT, f.eingabe(core, lauf));
      for (const m of lauf.schritt(DT, core.activeVehicle!)) meldungen.push(m.art === 'station' ? m.station : m.art);
    }
    expect(lauf.fertig).toBe(true);
    expect(meldungen.filter((m) => m !== 'ring')).toEqual(['los', 'parken', 'halten', 'halt', 'ziel']);
    expect(lauf.fehler).toBe(0);
  });

  it('Parcours: Halt weit vor der Linie und berührte Hütchen sind Fehler', () => {
    const core = new GameCore(zahlenheim());
    core.inFahrzeugSetzen('traktor', PARCOURS.start);
    const lauf = new BelohnungsLauf(PARCOURS);
    const f = new ParcoursFahrer(PARCOURS, 40);
    let ziel: unknown = null;
    for (let t = 0; t < 120 * 60 && !lauf.fertig; t++) {
      core.step(DT, f.eingabe(core, lauf));
      for (const m of lauf.schritt(DT, core.activeVehicle!)) if (m.art === 'ziel') ziel = m;
    }
    expect(lauf.haltFehler).toBe(2);
    expect(ziel).toEqual({ art: 'ziel', zeit: null, fehler: 2, medaille: 2 });

    // Hütchen: Fahrzeug direkt auf das erste Hütchen gestellt
    const l2 = new BelohnungsLauf(PARCOURS);
    const h = PARCOURS.huetchen[0]!;
    const m = l2.schritt(DT, { id: 'x', kind: 'traktor', x: h.x, y: h.y, heading: 0, speed: 0 });
    expect(m).toContainEqual({ art: 'huetchen', fehler: 1 });
    l2.schritt(DT, { id: 'x', kind: 'traktor', x: h.x, y: h.y, heading: 0, speed: 0 });
    expect(l2.fehler).toBe(1);
  });

  it('Parcours: vorwärts in die Bucht zählt nicht als Einparken', () => {
    const lauf = new BelohnungsLauf(PARCOURS);
    lauf.station = 'parken';
    const b = PARCOURS.bucht;
    for (let i = 0; i < 120; i++) lauf.schritt(DT, { id: 'x', kind: 'traktor', x: b.x, y: b.y, heading: Math.PI / 2, speed: 0 });
    expect(lauf.station).toBe('parken');
    for (let i = 0; i < 60; i++) lauf.schritt(DT, { id: 'x', kind: 'traktor', x: b.x, y: b.y, heading: -Math.PI / 2, speed: 0 });
    expect(lauf.station).toBe('halten');
  });
});

describe('Fortschritt und Spielstandscode', () => {
  it('Freischaltung beim Überschreiten der XP-Grenze, keine XP für Medaillen, nur bessere Medaille zählt', () => {
    const s0: ProgressState = { ...emptyProgress(), xp: 390 };
    const c = recordMission(s0, { providerId: 'herr-ziffer', stage: 1, xp: 20, star: false });
    expect(c.events).toContainEqual({ kind: 'belohnung_frei', spiel: 'zeitfahren-ortsrunde' });
    const m1 = recordMedal(c.state, 'zeitfahren-ortsrunde', 2);
    expect(m1.state.xp).toBe(c.state.xp);
    expect(m1.state.medaillen).toEqual({ 'zeitfahren-ortsrunde': 2 });
    expect(m1.events).toEqual([{ kind: 'medaille', spiel: 'zeitfahren-ortsrunde', medaille: 2, neu: true }]);
    const m2 = recordMedal(m1.state, 'zeitfahren-ortsrunde', 1);
    expect(m2.state).toBe(m1.state);
    expect(m2.events).toEqual([{ kind: 'medaille', spiel: 'zeitfahren-ortsrunde', medaille: 1, neu: false }]);
    expect(recordMedal(m1.state, 'zeitfahren-ortsrunde', 3).state.medaillen).toEqual({ 'zeitfahren-ortsrunde': 3 });
    expect(sameProgress(c.state, m1.state)).toBe(false);
  });

  it('Freischaltgrenzen nach Rang 3/4/5 (SR-E2)', () => {
    expect(BELOHNUNG_AB_XP).toMatchObject({ 'zeitfahren-ortsrunde': 400, 'zeitfahren-parkrunde': 1000, 'zeitfahren-feldwegrunde': 2200, 'parcours-acker': 1000 });
  });
});

describe('Steuerung im Spiel', () => {
  function aufbau(xp = 5000) {
    const core = new GameCore(zahlenheim());
    const progress = new ProgressStore({ ...emptyProgress(), xp });
    const ziele = new Missionsziele();
    const st = new BelohnungsSteuerung(core, progress, ziele);
    const meldungen: SteuerungsMeldung[] = [];
    st.onMeldung((m) => meldungen.push(m));
    return { core, progress, ziele, st, meldungen };
  }

  it('Streckenposten sind ansprechbar und gehören zu ihrem Spiel', () => {
    const { core } = aufbau();
    expect(core.belohnungsPosten.map((p) => p.id)).toEqual(BELOHNUNGSSPIELE.map((id) => POSTEN_PREFIX + id));
    const p = core.belohnungsPosten[0]!;
    core.player.x = p.x;
    core.player.y = p.y + 20;
    const t = core.getInteractionTarget();
    expect(t?.kind === 'provider' && t.provider.id).toBe(p.id);
    expect(spielVonPosten(p.id)?.id).toBe('zeitfahren-ortsrunde');
    expect(spielVonPosten('herr-ziffer')).toBeNull();
  });

  it('gesperrt unter der XP-Grenze', () => {
    const { st } = aufbau(399);
    expect(st.startbar('zeitfahren-ortsrunde')).toMatchObject({ ok: false });
    expect(st.starten('zeitfahren-ortsrunde')).toBe(false);
  });

  it('Start setzt in das Fahrzeug, Zielmarke folgt dem nächsten Ring, Aussteigen bricht ab', () => {
    const { core, st, ziele, meldungen } = aufbau();
    expect(st.starten('zeitfahren-ortsrunde')).toBe(true);
    expect(core.mode).toBe('driving');
    expect(core.activeVehicle!.kind).toBe('kleinwagen');
    expect(ziele.aktuell[0]).toMatchObject({ x: ORTSRUNDE.ringe[0]!.x, y: ORTSRUNDE.ringe[0]!.y });
    expect(st.startbar('zeitfahren-parkrunde')).toMatchObject({ ok: false });
    core.step(DT, { ...NO_INPUT, action3Pressed: true });
    expect(core.mode).toBe('onFoot');
    core.step(DT, NO_INPUT);
    expect(st.lauf).toBeNull();
    expect(ziele.aktuell).toEqual([]);
    expect(meldungen.map((m) => m.art)).toEqual(['start', 'abgebrochen']);
  });

  it('Ziel bucht die Medaille und merkt die Bestzeit der Sitzung', () => {
    const { core, st, progress, meldungen } = aufbau();
    st.starten('zeitfahren-feldwegrunde');
    for (let t = 0; t < 120 * 60 && st.lauf; t++) core.step(DT, fahreAuf(core, st.lauf.ziel!));
    const ziel = meldungen.find((m) => m.art === 'ziel');
    expect(ziel).toMatchObject({ art: 'ziel', medaille: 3 });
    expect(progress.state.medaillen).toEqual({ 'zeitfahren-feldwegrunde': 3 });
    expect(st.bestzeit('zeitfahren-feldwegrunde')).toBeGreaterThan(20);
    expect(progress.unsaved).toBe(true);
  });
});
