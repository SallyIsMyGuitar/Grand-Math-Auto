// WR-1, WR-2: Rennen und Gespensterjagd in Wurzelburg, gefahren mit echter Fahrphysik auf der echten Karte.
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { MAP_REGISTRY } from '../../src/world/maps';
import { vehicleHardColliders } from '../../src/world/worldMap';
import { vehiclePenetrates, VEHICLE_PARAMS, type VehicleState } from '../../src/entities/vehicle';
import { COUNTDOWN_S, medailleZuPlatz, Rennen, TURBO_FAKTOR, WINDSCHATTEN_FAKTOR, type RennMeldung, type Rennstrecke } from '../../src/belohnung/wurzelburg/rennen';
import { FANG_RADIUS, FANG_S, Gespensterjagd } from '../../src/belohnung/wurzelburg/gespenst';
import { ALTSTADTRING, GESPENSTERJAGD, SEERUNDE, WINDPARKRALLYE } from '../../src/belohnung/wurzelburg/strecken';
import { BelohnungsSteuerung, type SteuerungsMeldung } from '../../src/belohnung/steuerung';
import { emptyProgress, ProgressStore } from '../../src/progress';
import { DT, fahreAuf } from './belohnung-fahrer';

const wurzelburg = () => MAP_REGISTRY.find((e) => e.key === 'wurzelburg')!.load();
const STRECKEN: readonly [string, Rennstrecke][] = [['Altstadtring', ALTSTADTRING], ['Seerunde', SEERUNDE], ['Windpark-Rallye', WINDPARKRALLYE]];

/** Testfahrer mit begrenztem Tempo: `koennen` 1 = Vollgas, darunter vorsichtiger. */
function fahre(st: Rennstrecke, koennen: number) {
  const core = new GameCore(wurzelburg());
  const r = new Rennen(st);
  core.inFahrzeugSetzen(st.fahrzeug, r.startPose);
  const m: RennMeldung[] = [];
  let beruehrt = 0;
  for (let t = 0; t < 200 * 60 && !r.fertig; t++) {
    const v = core.activeVehicle!;
    const e = fahreAuf(core, r.ziel!, koennen);
    core.step(DT, v.speed > VEHICLE_PARAMS[st.fahrzeug].maxSpeed * koennen ? { ...e, action2Held: false } : e);
    if (core.touchingObstacle) beruehrt++;
    m.push(...r.schritt(DT, v));
  }
  return { r, m, beruehrt };
}

const wagen = (r: Rennen): VehicleState => ({ id: 'x', kind: r.strecke.fahrzeug, ...r.startPose, speed: 0 });
/** Rennen nach dem Countdown. */
function gestartet(st: Rennstrecke) {
  const r = new Rennen(st);
  const v = wagen(r);
  while (r.countdown > 0) r.schritt(DT, v);
  return { r, v };
}

describe('Rennstrecken', () => {
  const map = wurzelburg();
  for (const [name, st] of STRECKEN) {
    it(`${name}: Rundkurs ist frei befahrbar, auch auf den Spuren der Gegner und an den Turbofeldern`, () => {
      const r = new Rennen(st);
      const hart = vehicleHardColliders(map);
      for (let s = 0; s < r.weg.laenge; s += 12) {
        for (const seite of [-19, 0, 19]) {
          const p = r.weg.bei(s, seite);
          expect(vehiclePenetrates(p.x, p.y, p.heading, hart, VEHICLE_PARAMS[st.fahrzeug]), `s=${s} seite=${seite}`).toBe(false);
        }
      }
      // Turbofelder nie in der Nähe einer Kurve
      for (const t of st.turbos) expect(r.weg.kurvenAbstand(t.s)).toBeGreaterThan(250);
    });

    it(`${name}: gutes Fahren gewinnt, langsames Fahren nicht`, () => {
      const gut = fahre(st, 0.9);
      expect(gut.beruehrt).toBe(0);
      expect(gut.r.platz).toBe(1);
      expect(gut.m.at(-1)).toMatchObject({ art: 'ziel', platz: 1, medaille: 3 });
      const langsam = fahre(st, 0.6);
      expect(langsam.r.fertig).toBe(true);
      expect(langsam.r.platz).toBeGreaterThan(1);
    });
  }
});

describe('Rennablauf', () => {
  it('Countdown hält das Fahrzeug fest, die Zeit läuft erst danach', () => {
    const r = new Rennen(ALTSTADTRING);
    const v = wagen(r);
    const arten: string[] = [];
    for (let t = 0; t < COUNTDOWN_S * 60 + 5; t++) {
      if (r.countdown > 0) v.speed = 100;
      for (const m of r.schritt(DT, v)) arten.push(m.art === 'countdown' ? String(m.zahl) : m.art);
      if (r.countdown > 0) expect(v).toMatchObject({ x: r.startPose.x, y: r.startPose.y, speed: 0 });
    }
    expect(arten).toEqual(['3', '2', '1', 'los']);
    expect(r.zeit).toBeLessThan(0.1);
    expect(r.gegner.every((g) => g.s < 250)).toBe(true);
  });

  it('Kontrollpunkte zählen nur in Reihenfolge; Abkürzen bringt nichts', () => {
    const { r, v } = gestartet(ALTSTADTRING);
    Object.assign(v, { x: r.ringe[3]!.x, y: r.ringe[3]!.y });
    r.schritt(DT, v);
    expect(r.geschafft).toBe(0);
    Object.assign(v, { x: r.ringe[0]!.x, y: r.ringe[0]!.y });
    r.schritt(DT, v);
    expect(r.geschafft).toBe(1);
  });

  it('Turbofeld gibt einmal Schwung', () => {
    const { r, v } = gestartet(ALTSTADTRING);
    const t = r.turboFelder[0]!;
    Object.assign(v, { x: t.x, y: t.y, heading: t.heading, speed: 100 });
    expect(r.schritt(DT, v)).toContainEqual({ art: 'turbo' });
    expect(v.speed).toBeCloseTo(VEHICLE_PARAMS.cabrio.maxSpeed * TURBO_FAKTOR);
    v.speed = 100;
    expect(r.schritt(DT, v)).not.toContainEqual({ art: 'turbo' });
    expect(v.speed).toBe(100);
  });

  it('Windschatten beschleunigt hinter einem Gegner, daneben nicht', () => {
    const { r, v } = gestartet(ALTSTADTRING);
    const max = VEHICLE_PARAMS.cabrio.maxSpeed;
    const g = r.gegner[0]!;
    g.s = 1500;
    const setze = (seite: number): void => void Object.assign(v, r.weg.bei(1420, seite), { speed: max });
    setze(g.seite + 40);
    r.schritt(DT, v);
    expect(r.imWindschatten).toBe(false);
    setze(g.seite);
    r.schritt(DT, v);
    expect(r.imWindschatten).toBe(true);
    expect(v.speed).toBeGreaterThan(max);
    for (let i = 0; i < 60; i++) {
      Object.assign(v, r.weg.bei(g.s - 80, g.seite));
      r.schritt(DT, v);
    }
    expect(v.speed).toBeLessThanOrEqual(max * WINDSCHATTEN_FAKTOR);
  });

  it('Wer stehen bleibt, wird Letzter; Medaillen nach Platz', () => {
    const { r, v } = gestartet(SEERUNDE);
    for (let t = 0; t < 150 * 60; t++) r.schritt(DT, v);
    expect(r.gegner.every((g) => g.zeit !== null)).toBe(true);
    expect(r.platz).toBe(4);
    expect([1, 2, 3, 4].map(medailleZuPlatz)).toEqual([3, 2, 1, null]);
  });
});

describe('Gespensterjagd', () => {
  it('Raster liegt auf freien Straßen', () => {
    const hart = vehicleHardColliders(wurzelburg());
    for (const [a, b] of GESPENSTERJAGD.kanten) {
      const [p, q] = [GESPENSTERJAGD.knoten[a]!, GESPENSTERJAGD.knoten[b]!];
      const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 16);
      const h = Math.atan2(q.y - p.y, q.x - p.x);
      for (let i = 0; i <= n; i++) expect(vehiclePenetrates(p.x + ((q.x - p.x) * i) / n, p.y + ((q.y - p.y) * i) / n, h, hart, VEHICLE_PARAMS.motorroller), `${a}-${b}`).toBe(false);
    }
  });

  it('wartet auf den Start, Anzeige füllt sich in der Nähe und sinkt in der Ferne', () => {
    const j = new Gespensterjagd(GESPENSTERJAGD, () => 0.5);
    const v: VehicleState = { id: 'x', kind: 'motorroller', ...GESPENSTERJAGD.start, speed: 0 };
    j.schritt(1, v);
    expect(j.gestartet).toBe(false);
    v.speed = 100;
    const dran = (abstand: number, s: number): void => {
      for (let t = 0; t < s * 60 && !j.fertig; t++) {
        Object.assign(v, { x: j.x, y: j.y + abstand });
        j.schritt(DT, v);
      }
    };
    dran(FANG_RADIUS - 20, 3);
    expect(j.fang).toBeCloseTo(3 / FANG_S, 1);
    dran(FANG_RADIUS + 60, 3);
    expect(j.fang).toBeLessThan(3 / FANG_S);
    dran(FANG_RADIUS - 20, FANG_S + 2);
    expect(j.fertig).toBe(true);
  });

  it('auch langsame Fahrerinnen und Fahrer fangen es', () => {
    for (const [tempo, medaille] of [[1, 3], [0.85, 2], [0.7, 1]] as const) {
      const core = new GameCore(wurzelburg());
      core.inFahrzeugSetzen('motorroller', GESPENSTERJAGD.start);
      const j = new Gespensterjagd(GESPENSTERJAGD, () => 0.3);
      const spur: { x: number; y: number }[] = [];
      let ende: unknown = null;
      for (let t = 0; t < 120 * 60 && !j.fertig; t++) {
        if (t % 10 === 0) spur.push({ x: j.x, y: j.y });
        const v = core.activeVehicle!;
        while (spur.length > 1 && Math.hypot(spur[0]!.x - v.x, spur[0]!.y - v.y) < 40) spur.shift();
        const e = fahreAuf(core, spur[0]!);
        core.step(DT, v.speed > VEHICLE_PARAMS.motorroller.maxSpeed * tempo ? { ...e, action2Held: false } : e);
        ende = j.schritt(DT, v).at(-1) ?? ende;
      }
      expect(ende).toMatchObject({ art: 'ziel', medaille });
    }
  });
});

describe('im Spiel', () => {
  it('Verkehr macht während des Rennens Pause und kommt danach zurück, nie auf die Spielfigur', () => {
    const core = new GameCore(wurzelburg(), { traffic: true });
    const progress = new ProgressStore({ ...emptyProgress(), xp: 5000 });
    const st = new BelohnungsSteuerung(core, progress);
    const meldungen: SteuerungsMeldung[] = [];
    st.onMeldung((m) => meldungen.push(m));
    const klaenge: string[] = [];
    core.klangHoerer.add((k) => klaenge.push(k));
    expect(st.starten('wb-rennen-ring')).toBe(true);
    core.step(DT, NO_INPUT);
    expect(core.verkehrRuht).toBe(true);
    expect(st.eigenerLauf!.lauf.anzeige).toBe('Gleich geht es los …');
    const lage = core.traffic!.cars.map((c) => c.x + c.y);
    for (let t = 0; t < 240; t++) core.step(DT, NO_INPUT);
    expect(core.traffic!.cars.map((c) => c.x + c.y)).toEqual(lage);
    expect(st.eigenerLauf!.lauf.anzeige).toMatch(/^Platz 4 von 4 · 0:0/);
    expect(klaenge).toEqual(['countdown', 'countdown', 'startschuss']);
    // Ein Verkehrsfahrzeug steht genau auf der Spielfigur: Die Pause dauert an, bis der Platz frei ist.
    const c = core.traffic!.cars[0]!;
    st.abbrechen();
    Object.assign(core.activeVehicle!, { x: c.x, y: c.y });
    for (let t = 0; t < 60; t++) core.step(DT, NO_INPUT);
    expect(core.verkehrRuht).toBe(true);
    Object.assign(core.activeVehicle!, { x: 700, y: 700 });
    for (let t = 0; t < 60; t++) core.step(DT, NO_INPUT);
    expect(core.verkehrRuht).toBe(false);
    expect(meldungen.map((m) => m.art)).toContain('abgebrochen');
  });

  it('Sieg bucht Gold und die Bestzeit der Sitzung', () => {
    const core = new GameCore(wurzelburg());
    const progress = new ProgressStore({ ...emptyProgress(), xp: 5000 });
    const st = new BelohnungsSteuerung(core, progress);
    st.starten('wb-rennen-burg');
    for (let t = 0; t < 120 * 60 && st.eigenerLauf; t++) core.step(DT, fahreAuf(core, st.eigenerLauf.lauf.ziele[0]!));
    expect(progress.state.medaillen).toEqual({ 'wb-rennen-burg': 3 });
    expect(progress.state.xp).toBe(5000);
    expect(st.bestzeit('wb-rennen-burg')).toBeGreaterThan(30);
  });
});
