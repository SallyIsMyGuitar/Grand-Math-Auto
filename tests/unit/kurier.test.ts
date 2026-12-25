// TK-1: Kurierfahrten in Termstadt.
import { describe, expect, it } from 'vitest';
import { GameCore } from '../../src/game/core';
import { MAP_REGISTRY } from '../../src/world/maps';
import { vehicleHardColliders } from '../../src/world/worldMap';
import { circleOverlapsAny } from '../../src/world/collision';
import { VEHICLE_PARAMS, vehiclePenetrates } from '../../src/entities/vehicle';
import { PLAYER } from '../../src/config';
import { KurierLauf, REMPLER_PAUSE_S, SPAET_FAKTOR, TRINKGELD, kurierMedaille, puenktlichkeit, restAnteil, type KurierMeldung, type KurierSpiel } from '../../src/belohnung/termstadt/kurier';
import { BLUMENKURIER, KURIERFAHRTEN, PAKETRUNDE, PIZZABLITZ } from '../../src/belohnung/termstadt/strecken';
import { BelohnungsSteuerung, type SteuerungsMeldung } from '../../src/belohnung/steuerung';
import { Missionsziele } from '../../src/missions/ziele';
import { emptyProgress, ProgressStore } from '../../src/progress';
import { DT } from './belohnung-fahrer';
import { KurierFahrer } from './kurier-fahrer';

const karte = () => MAP_REGISTRY.find((e) => e.key === 'termstadt')!.load();
const steht = (o: { x: number; y: number }) => ({ x: o.x, y: o.y, speed: 0 });
const WEG = { x: 0, y: 0, speed: 100 };

/** Steht so lange an einem Ort, bis eine Übergabe erfolgt. */
function halten(lauf: KurierLauf, o: { x: number; y: number }): KurierMeldung[] {
  const out: KurierMeldung[] = [];
  for (let t = 0; t < 60 && out.length === 0; t++) out.push(...lauf.fahren(DT, steht(o), false));
  return out;
}

function gestartet(s: KurierSpiel): KurierLauf {
  const lauf = new KurierLauf(s);
  lauf.fahren(DT, WEG, false);
  return lauf;
}

/** Fährt mit dem Testfahrer; −1 = Lager. */
function fahrt(s: KurierSpiel, reihenfolge: readonly number[]): KurierLauf {
  const core = new GameCore(karte());
  expect(core.inFahrzeugSetzen(s.fahrzeug, s.start)).not.toBeNull();
  const lauf = new KurierLauf(s);
  const f = new KurierFahrer(core, reihenfolge);
  for (let t = 0; t < 300 * 60 && !lauf.fertig; t++) {
    core.step(DT, f.eingabe(core, lauf));
    lauf.fahren(DT, core.activeVehicle!, core.touchingObstacle);
  }
  expect(lauf.fertig).toBe(true);
  return lauf;
}

const plan = (s: KurierSpiel, namen: readonly string[]): number[] => namen.map((n) => s.lieferungen.findIndex((l) => l.name === n));

describe('Lage in der Welt', () => {
  const map = karte();
  for (const s of KURIERFAHRTEN) {
    it(`${s.id}: Posten begehbar, Start, Lager und Adressen befahrbar, Fahrzeug vorhanden`, () => {
      expect(circleOverlapsAny(s.posten.x, s.posten.y, PLAYER.radius, map.playerColliders)).toBe(false);
      expect(vehiclePenetrates(s.start.x, s.start.y, s.start.heading, vehicleHardColliders(map), VEHICLE_PARAMS[s.fahrzeug])).toBe(false);
      for (const o of [s.lager, ...s.lieferungen]) expect(circleOverlapsAny(o.x, o.y, 24, vehicleHardColliders(map))).toBe(false);
      expect(map.data.vehicles.some((v) => (v.kind ?? 'kleinwagen') === s.fahrzeug)).toBe(true);
      expect(s.trinkgeld[0]).toBeLessThanOrEqual(s.lieferungen.length * TRINKGELD[0]);
    });
  }
});

describe('Regeln', () => {
  it('Die Uhr läuft ab der ersten Bewegung, geliefert wird nur im Stand', () => {
    const lauf = new KurierLauf(PIZZABLITZ);
    expect(lauf.fahren(1, steht(PIZZABLITZ.start), false)).toEqual([]);
    expect(lauf.zeit).toBe(0);
    expect(lauf.fahren(DT, WEG, false)).toEqual([{ art: 'los' }]);
    const a = PIZZABLITZ.lieferungen[0]!;
    for (let t = 0; t < 60; t++) expect(lauf.fahren(DT, { ...steht(a), speed: 80 }, false)).toEqual([]);
    expect(halten(lauf, a)).toEqual([{ art: 'geliefert', name: a.name, euro: 5, stufe: 0, offen: 5 }]);
    expect(lauf.geladen).toBe(2);
  });

  it('Trinkgeld sinkt mit der Verspätung', () => {
    const l = PIZZABLITZ.lieferungen[0]!;
    expect(puenktlichkeit(l, l.frist)).toBe(0);
    expect(puenktlichkeit(l, l.frist + 0.1)).toBe(1);
    expect(puenktlichkeit(l, l.frist * SPAET_FAKTOR + 0.1)).toBe(2);
    expect(restAnteil(l, 0)).toBe(1);
    expect(restAnteil(l, l.frist)).toBe(0);
    expect(restAnteil(l, l.frist * 1.25)).toBeCloseTo(0.5);
    expect(restAnteil(l, l.frist * 2)).toBe(0);
  });

  it('Mit leerem Fahrzeug wird nichts geliefert, erst nach dem Laden am Lager', () => {
    const lauf = gestartet(PIZZABLITZ);
    const [a, b, c, d] = PIZZABLITZ.lieferungen;
    halten(lauf, a!);
    halten(lauf, b!);
    expect(halten(lauf, c!)).toContainEqual({ art: 'leer' });
    expect(lauf.mussLaden).toBe(true);
    expect(halten(lauf, d!)).toEqual([]);
    expect(halten(lauf, PIZZABLITZ.lager)).toEqual([{ art: 'geladen', anzahl: 3 }]);
    expect(halten(lauf, d!)[0]).toMatchObject({ art: 'geliefert', name: d!.name });
  });

  it('Rempler kosten Trinkgeld, nie unter null, nicht beim Rangieren und nicht mehrfach je Aufprall', () => {
    const lauf = gestartet(BLUMENKURIER);
    expect(lauf.fahren(DT, WEG, true)).toEqual([{ art: 'rempler', abzug: 0 }]);
    halten(lauf, BLUMENKURIER.lieferungen[0]!);
    expect(lauf.trinkgeld).toBe(5);
    const warten = (s: number, speed: number): void => { for (let t = 0; t < s; t += DT) lauf.fahren(DT, { ...WEG, speed }, false); };
    warten(REMPLER_PAUSE_S + 0.1, 20);
    expect(lauf.fahren(DT, { ...WEG, speed: 20 }, true)).toEqual([]);
    warten(0.1, 100);
    expect(lauf.fahren(DT, WEG, true)).toEqual([{ art: 'rempler', abzug: 2 }]);
    expect(lauf.fahren(DT, WEG, true)).toEqual([]);
    warten(0.2, 100);
    expect(lauf.fahren(DT, WEG, true)).toEqual([]);
    expect(lauf.trinkgeld).toBe(3);
  });

  it('Medaillengrenzen', () => {
    const [g, s, b] = PIZZABLITZ.trinkgeld;
    expect([g, g - 1, s, b, b - 1].map((e) => kurierMedaille(PIZZABLITZ, e))).toEqual([3, 2, 2, 1, null]);
  });
});

describe('Als Belohnungsspiel', () => {
  it('Ziele: offene Adressen, bei leerem Fahrzeug das Lager; Anzeige mit Ereignis und Stand', () => {
    const lauf = new KurierLauf(PIZZABLITZ);
    expect(lauf.anzeige).toBe('Fahr los, dann läuft die Zeit.');
    lauf.fahren(DT, WEG, false);
    expect(lauf.ziele.map((z) => z.titel)).toEqual(PIZZABLITZ.lieferungen.map((l) => l.name));
    for (const l of PIZZABLITZ.lieferungen.slice(0, 3)) halten(lauf, l);
    expect(lauf.anzeige).toBe('Stadtmauer: +5 € Pünktlich!');
    expect(lauf.ziele).toEqual([{ x: PIZZABLITZ.lager.x, y: PIZZABLITZ.lager.y, titel: 'Pizzeria' }]);
    for (let t = 0; t < 180; t++) lauf.fahren(DT, WEG, false);
    expect(lauf.anzeige).toMatch(/^Hol Nachschub: Pizzeria · 15 € · 0:0\d,\d$/);
  });

  it('Start, Fahrt und Medaille über die Steuerung', () => {
    const core = new GameCore(karte());
    const progress = new ProgressStore({ ...emptyProgress(), xp: 400 });
    const ziele = new Missionsziele();
    const st = new BelohnungsSteuerung(core, progress, ziele);
    const meldungen: SteuerungsMeldung[] = [];
    st.onMeldung((m) => meldungen.push(m));
    expect(st.startbar('termstadt-blumenkurier').ok).toBe(false);
    expect(st.starten('termstadt-pizzablitz')).toBe(true);
    expect(core.activeVehicle?.kind).toBe('motorroller');
    expect(ziele.aktuell).toHaveLength(6);
    const lauf = st.eigenerLauf!.lauf as KurierLauf;
    const f = new KurierFahrer(core, plan(PIZZABLITZ, ['Rathaus', 'Stadtmauer', 'Stadtkirche', '', 'Kaufhaus', 'Hinterhof', 'Vorstadt']));
    for (let t = 0; t < 120 * 60 && st.eigenerLauf; t++) core.step(DT, f.eingabe(core, lauf));
    expect(meldungen.at(-1)).toMatchObject({ art: 'ende', medaille: 3, bestwert: lauf.trinkgeld });
    expect(progress.state.medaillen).toEqual({ 'termstadt-pizzablitz': 3 });
  });
});

describe('Testfahrer: gute Planung bringt Gold, schlechte nicht', () => {
  const FAHRTEN: readonly [KurierSpiel, readonly string[], readonly string[]][] = [
    [PIZZABLITZ, ['Rathaus', 'Stadtmauer', 'Stadtkirche', '', 'Kaufhaus', 'Hinterhof', 'Vorstadt'], ['Kaufhaus', 'Stadtkirche', 'Rathaus', '', 'Stadtmauer', 'Hinterhof', 'Vorstadt']],
    [BLUMENKURIER, ['Wohnblock Süd', 'Dritte Zeile', 'Variablenweg', 'Schulzentrum', 'Stadion', 'Strandbad'], ['Stadion', 'Strandbad', 'Wohnblock Süd', 'Schulzentrum', 'Dritte Zeile', 'Variablenweg']],
    [PAKETRUNDE, ['Hotel', 'Bahnhof', 'Nordring', 'Nordufer', '', 'Fischhalle', 'Badesee', 'Volksfest', 'Neubausiedlung'], ['Neubausiedlung', 'Bahnhof', 'Hotel', 'Nordring', '', 'Badesee', 'Volksfest', 'Fischhalle', 'Nordufer']],
  ];
  for (const [s, gut, schlecht] of FAHRTEN) {
    it(s.id, () => {
      const g = fahrt(s, plan(s, gut));
      expect(kurierMedaille(s, g.trinkgeld)).toBe(3);
      // Reserve für Verkehr und Touch-Steuerung: Auch 20 % langsamer bleibt jede Lieferung pünktlich.
      expect(g.lieferzeiten.every((t, i) => t * 1.2 <= s.lieferungen[i]!.frist)).toBe(true);
      const b = fahrt(s, plan(s, schlecht));
      expect(b.trinkgeld).toBeLessThan(s.trinkgeld[0]);
      expect(b.trinkgeld).toBeGreaterThan(0);
    }, 20_000);
  }
});
