// BS-2: gemeinsame Schnittstelle der eigenen Spielarten (Welten 2 bis 4) und Prüfungen über alle ihre Spiele.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { MAP_REGISTRY } from '../../src/world/maps';
import { vehicleHardColliders } from '../../src/world/worldMap';
import { circleOverlapsAny } from '../../src/world/collision';
import { VEHICLE_PARAMS, vehiclePenetrates } from '../../src/entities/vehicle';
import { PLAYER } from '../../src/config';
import * as katalog from '../../src/belohnung/katalog';
import type { EigeneMeldung, EigenerLauf, EigenesSpiel, LaufSchritt } from '../../src/belohnung/spielart';
import { BelohnungsSteuerung, spielVonPosten, type SteuerungsMeldung } from '../../src/belohnung/steuerung';
import { Missionsziele } from '../../src/missions/ziele';
import { emptyProgress, ProgressStore, WELT_BELOHNUNGEN } from '../../src/progress';
import { einblendungenFuer } from '../../src/ui/einblendungen';

const DT = 1 / 60;
const karte = (key: string) => MAP_REGISTRY.find((e) => e.key === key)!.load();
afterEach(() => vi.restoreAllMocks());

for (const welt of ['termstadt', 'achsenburg', 'wurzelburg'] as const) {
  describe(`Spiele in ${welt}`, () => {
    const spiele = katalog.SPIELE_JE_WELT[welt];
    it('Kennungen in Codereihenfolge', () => {
      const ids: readonly string[] = WELT_BELOHNUNGEN[welt];
      expect(spiele.map((s) => s.id)).toEqual(ids.filter((id) => spiele.some((s) => s.id === id)));
    });
    for (const s of spiele) {
      it(`${s.id}: Posten begehbar, Startpose frei, Fahrzeug vorhanden`, () => {
        const map = karte(welt);
        expect(circleOverlapsAny(s.posten.x, s.posten.y, PLAYER.radius, map.playerColliders)).toBe(false);
        if (s.fahrzeug === null) expect(circleOverlapsAny(s.start.x, s.start.y, PLAYER.radius, map.playerColliders)).toBe(false);
        else {
          expect(vehiclePenetrates(s.start.x, s.start.y, s.start.heading, vehicleHardColliders(map), VEHICLE_PARAMS[s.fahrzeug])).toBe(false);
          expect(map.data.vehicles.some((v) => (v.kind ?? 'kleinwagen') === s.fahrzeug)).toBe(true);
        }
      });
    }
  });
}

class Probe implements EigenerLauf {
  schritte: LaufSchritt[] = [];
  naechste: EigeneMeldung[] = [];
  ziele = [{ x: 10, y: 20 }, { x: 30, y: 40, titel: 'Zweites Ziel' }];
  anzeige = 'Probe';
  schritt(s: LaufSchritt): EigeneMeldung[] {
    this.schritte.push(s);
    return this.naechste;
  }
}

describe('Steuerung eigener Spielarten', () => {
  function aufbau(fahrzeug: EigenesSpiel['fahrzeug']) {
    const core = new GameCore(karte('achsenburg'));
    const lauf = new Probe();
    const spiel: EigenesSpiel = {
      art: 'eigen', id: 'achsenburg-ballonjagd', fahrzeug, postenName: 'Probe', ort: 'Probe', einleitung: '', startText: '', regeln: ['Gold ab 1'],
      posten: { x: core.player.x, y: core.player.y }, start: { x: core.player.x, y: core.player.y, heading: 0 },
      bestwert: { besser: 'gross', text: (w) => `${w} Punkte` }, neuerLauf: () => lauf,
    };
    const suchen = katalog.belohnungsspiel;
    vi.spyOn(katalog, 'belohnungsspiel').mockImplementation((id) => (id === spiel.id ? spiel : suchen(id)));
    const progress = new ProgressStore({ ...emptyProgress(), xp: 5000 });
    const ziele = new Missionsziele();
    const st = new BelohnungsSteuerung(core, progress, ziele);
    const meldungen: SteuerungsMeldung[] = [];
    st.onMeldung((m) => meldungen.push(m));
    return { core, lauf, spiel, progress, ziele, st, meldungen };
  }

  it('zu Fuß: Start, mehrere Ziele, Zwischenmeldung, Ende mit Medaille und Bestwert der Sitzung', () => {
    const { core, lauf, st, ziele, progress, meldungen } = aufbau(null);
    expect(st.starten('achsenburg-ballonjagd')).toBe(true);
    expect(core.mode).toBe('onFoot');
    expect(st.aktivesSpiel?.id).toBe('achsenburg-ballonjagd');
    expect(st.lauf).toBeNull();
    expect(ziele.aktuell.map((z) => [z.x, z.titel])).toEqual([[10, 'Ballonjagd auf dem Jahrmarkt'], [30, 'Zweites Ziel']]);
    lauf.naechste = [{ art: 'zwischen', klang: 'punkt' }];
    core.step(DT, NO_INPUT);
    expect(lauf.schritte[0]).toMatchObject({ fahrzeug: null, x: core.player.x, y: core.player.y });
    lauf.naechste = [{ art: 'ende', ergebnis: 'Fertig', medaille: 2, wert: 7 }];
    core.step(DT, NO_INPUT);
    expect(meldungen.map((m) => m.art)).toEqual(['start', 'zwischen', 'ende']);
    expect(st.aktivesSpiel).toBeNull();
    expect(ziele.aktuell).toEqual([]);
    expect(progress.state.medaillen).toEqual({ 'achsenburg-ballonjagd': 2 });
    lauf.naechste = [{ art: 'ende', ergebnis: 'Fertig', medaille: null, wert: 4 }];
    st.starten('achsenburg-ballonjagd');
    core.step(DT, NO_INPUT);
    expect(st.bestzeit('achsenburg-ballonjagd')).toBe(7);
    expect(meldungen.at(-1)).toMatchObject({ art: 'ende', bestwert: 7 });
  });

  it('mit Fahrzeug: Aussteigen bricht ab', () => {
    const { core, st, meldungen } = aufbau('quad');
    expect(st.starten('achsenburg-ballonjagd')).toBe(true);
    expect(core.activeVehicle?.kind).toBe('quad');
    core.step(DT, { ...NO_INPUT, action3Pressed: true });
    core.step(DT, NO_INPUT);
    expect(st.aktivesSpiel).toBeNull();
    expect(meldungen.map((m) => m.art)).toEqual(['start', 'abgebrochen']);
  });
});

it('Freischaltung wird nur für Spiele der aktuellen Welt eingeblendet', () => {
  const ereignisse = [{ kind: 'belohnung_frei', spiel: 'zeitfahren-ortsrunde' }, { kind: 'belohnung_frei', spiel: 'wb-gespenst' }] as const;
  expect(einblendungenFuer(ereignisse, String, katalog.SPIELE_JE_WELT.zahlenheim)).toHaveLength(1);
  expect(einblendungenFuer(ereignisse, String, [])).toEqual([]);
});

it('Streckenposten stehen auf der Karte ihrer Welt', () => {
  for (const w of ['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg'] as const) {
    const posten = new GameCore(karte(w)).belohnungsPosten;
    expect(posten.map((p) => spielVonPosten(p.id)?.id)).toEqual(katalog.SPIELE_JE_WELT[w].map((s) => s.id));
  }
});
