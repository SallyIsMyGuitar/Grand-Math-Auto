// MB-1: Vollständiger Durchlauf jeder Welt bis zum Meisterabzeichen mit der Verdrahtung des Spiels (`spielVerdrahten`).
// Die Spielfigur läuft wirklich (Kollision, Türen beim Draufgehen, verschlossene Räume), spricht jede Lehrkraft mit der
// Aktionstaste an, löst jede Aufgabe über die Antwortprüfung und folgt in Spezialmissionen nur dem Navi-Pfeil. Kein Teleport.
// Vereinfacht: Aufträge werden direkt im Controller angenommen, Antworten sind die Sollwerte der Generatoren, gesuchte Gegenstände
// werden über ihre Koordinaten angesteuert, Entdeckungen bucht der Test. Die Gesamtauszeichnung nutzt direkt gebuchte Erfolge.
// Nicht geprüft: Darstellung, Bedienung und Verkehr (dafür E2E-Tests, u. a. `spielsystem-durchlauf.spec.ts`), Mathematik der
// Musterlösungen. Übersicht in TESTING.md, „Durchspielbarkeit“.
import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { nextTask, returnToWorld, submitAnswer, ZIEL_RADIUS, type Spezialmission } from '../../src/missions';
import { zugangsAnbieter } from '../../src/missions/zugang';
import {
  decodeProgress, emptyProgress, encodeProgress, entdeckbareOrte, hasMasterBadge, meisterAnzahl, meisterFortschritt, meisterZiel, orteInReichweite,
  ProgressStore, RAETSEL_ORTE, sameProgress, specialUnlocked, stageUnlocked, WELT_GESCHICHTEN, WELT_LISTEN, type ProgressEvent, type ProgressState,
} from '../../src/progress';
import { spielVerdrahten } from '../../src/spielverdrahtung';
import { weltSelection } from '../../src/world/maps';
import { WELT_IDS, type WeltId } from '../../src/world/welten';
import type { NaviZiel } from '../../src/game/navi';
import { typedRaw } from './overlayTyping';

const DT = 1 / 60;
/** Wie `GameScene.naviAktualisieren`: Das Navi rechnet alle sechs Simulationsschritte neu. */
const NAVI_TAKT = 6;

class Durchlauf {
  readonly core: GameCore;
  readonly spiel: ReturnType<typeof spielVerdrahten>;
  readonly ereignisse: ProgressEvent[] = [];
  private readonly orte;

  constructor(welt: WeltId, readonly progress: ProgressStore) {
    this.core = new GameCore(weltSelection(welt)!.load(), {});
    let n = 0;
    this.spiel = spielVerdrahten(this.core, progress, { createSeed: () => `durchlauf-${welt}-${n++}` });
    this.orte = entdeckbareOrte(this.core.map.spec!.places!);
    // Wie das HUD: Aufgabenschritt einer Spezialmission starten.
    this.spiel.spezial.onMeldung((m) => {
      if (m.art !== 'aufgaben') return;
      const r = this.spiel.missions.startPrepared(m.providerId, m.definition);
      expect(r.ok, `${m.definition.id}: ${r.ok ? '' : r.detail}`).toBe(true);
    });
    progress.onChange((_s, e) => this.ereignisse.push(...e));
  }

  /** Läuft zum Ziel, bis `da()` gilt; wirft mit Ort, wenn die Figur hängen bleibt. */
  laufe(was: string, ziel: () => NaviZiel | null, amZiel: number, da: () => boolean): void {
    const { core, spiel } = this;
    let richtung = { x: 0, y: 0 };
    let anker = { x: core.player.x, y: core.player.y, raum: core.interiorId };
    for (let t = 0; !da(); t++) {
      const p = core.getCameraTarget();
      if (t % NAVI_TAKT === 0) {
        const z = ziel();
        richtung = (z && spiel.navi.stand(z, { x: p.x, y: p.y, raum: core.interiorId, karte: core.overworldPosition() }, amZiel).richtung) || { x: 0, y: 0 };
        // Suchschritt: Im Suchkreis endet der Pfeil; der Gegenstand ist in der Welt sichtbar.
        const g = spiel.spezial.gegenstaende[0];
        if (!richtung.x && !richtung.y && g) {
          const l = Math.hypot(g.x - p.x, g.y - p.y) || 1;
          richtung = { x: (g.x - p.x) / l, y: (g.y - p.y) / l };
        }
      }
      core.step(DT, { ...NO_INPUT, axisX: richtung.x, axisY: richtung.y });
      const q = core.getCameraTarget();
      if (core.interiorId === null) for (const o of orteInReichweite(this.orte, this.progress.state.places, q.x, q.y)) this.progress.discoverPlace(o.id);
      if (spiel.spezial.aktiv && spiel.missions.state.status === 'idle') spiel.spezial.update(q.x, q.y);
      if (t % 360 === 359) {
        if (core.interiorId === anker.raum && Math.hypot(q.x - anker.x, q.y - anker.y) < 8) throw new Error(`${was}: hängt bei ${Math.round(q.x)},${Math.round(q.y)} (${core.interiorId ?? 'im Freien'}), Ziel ${JSON.stringify(ziel())}, Schritt ${spiel.spezial.schrittIndex}, Richtung ${JSON.stringify(richtung)}`);
        anker = { x: q.x, y: q.y, raum: core.interiorId };
      }
      if (t > 60 * 60 * 10) throw new Error(`${was}: nach zehn Spielminuten nicht angekommen`);
    }
  }

  /** Geht zum Anbieter und spricht ihn mit der Aktionstaste an. */
  ansprechen(id: string, x: number, y: number): void {
    const { core } = this;
    this.laufe(id, () => ({ x, y }), 4, () => {
      const t = core.interiorId === null ? core.getInteractionTarget() : null;
      return t?.kind === 'provider' && t.provider.id === id;
    });
    core.step(DT, { ...NO_INPUT, action1Pressed: true });
    const i = core.takeInteraction();
    expect(i?.provider.id).toBe(id);
    if (i!.provider.kind === 'teacher') this.progress.discoverTeacher(id);
  }

  /** Bearbeitet die laufende Aufgabenfolge im ersten Versuch richtig bis zur Rückkehr in die Welt. */
  loesen(): void {
    const m = this.spiel.missions;
    while (m.state.status === 'active') {
      const a = m.state.mission;
      const task = a.tasks[a.currentIndex]!.task;
      const r = submitAnswer(m.state, typedRaw(task));
      expect(r.validation.state, `${a.missionId}: ${task.generatorId}/${task.variant} (${task.seed})`).toBe('correct');
      m.update(r.state);
      m.update(nextTask(m.state));
    }
    m.update(returnToWorld(m.state));
  }

  lehrkraft(id: string): void {
    const { spiel, progress, core } = this;
    const p = core.providers.find((x) => x.id === id)!;
    this.ansprechen(id, p.x, p.y);
    expect(specialUnlocked(progress.state, id)).toBe(false);
    for (const stufe of [1, 2, 3] as const) {
      const angebot = spiel.missions.getOffers(id).find((o) => o.stage === stufe);
      expect(angebot, `${id} Stufe ${stufe}`).toBeDefined();
      expect(stageUnlocked(progress.state, id, stufe), `${id} Stufe ${stufe} freigeschaltet`).toBe(true);
      const start = spiel.missions.accept(id, { recipeId: angebot!.id, size: 3 });
      expect(start.ok, `${angebot!.id}: ${start.ok ? '' : start.detail}`).toBe(true);
      this.loesen();
    }
    const m = spiel.spezial.dialogAngebot(id, false);
    expect(m && !m.geschichte && specialUnlocked(progress.state, id), `${id}: Spezialmission`).toBe(true);
    this.spezialSpielen(m!);
    expect(progress.state.teachers[id as keyof ProgressState['teachers']], id).toEqual({ found: true, stars: [true, true, true], special: true });
    // GE-1: danach die weitere Geschichte, falls die Lehrkraft eine hat.
    const g = spiel.spezial.dialogAngebot(id, true);
    if (!g?.geschichte) return;
    this.spezialSpielen(g);
    expect(progress.state.geschichten, g.id).toContain(g.geschichte);
  }

  spezialSpielen(m: Spezialmission): void {
    const { spiel, core } = this;
    expect(spiel.spezial.starten(m)).toBe(true);
    let runden = 0;
    while (spiel.spezial.aktiv) {
      if (++runden > 200) throw new Error(`${m.id}: kein Fortschritt in Schritt ${spiel.spezial.schrittIndex}`);
      if (spiel.missions.state.status === 'active') this.loesen();
      else if (spiel.spezial.offenesGespraech) spiel.spezial.gespraechGelesen();
      else if (spiel.spezial.imFinale) spiel.spezial.update(core.player.x, core.player.y);
      else {
        const schritt = spiel.spezial.schrittIndex;
        this.laufe(`${m.id}/${schritt}`, () => spiel.spezial.naviZiel, ZIEL_RADIUS, () =>
          !spiel.spezial.aktiv || spiel.spezial.schrittIndex !== schritt || spiel.spezial.offenesGespraech !== null || spiel.missions.state.status !== 'idle');
      }
    }
  }

  ort(id: string): void {
    if (this.progress.state.places.includes(id)) return;
    const o = this.core.map.spec!.places!.find((p) => p.id === id)!;
    if (RAETSEL_ORTE.includes(id)) {
      const tuer = this.core.raetselTueren.find((t) => t.id === zugangsAnbieter(id))!;
      this.ansprechen(tuer.id, tuer.x, tuer.y);
      expect(this.spiel.missions.accept(tuer.id).ok, id).toBe(true);
      this.loesen();
    } else this.laufe(id, () => ({ x: o.x, y: o.y }), 4, () => this.progress.state.places.includes(id));
    expect(this.progress.state.places).toContain(id);
  }
}

/** Spielstand über den Code sichern und laden, wie beim Wechsel des Geräts. */
function ueberCode(s: ProgressState): ProgressState {
  const r = decodeProgress(encodeProgress(s));
  if (!r.ok) throw new Error(r.message);
  expect(sameProgress(r.state, s)).toBe(true);
  return r.state;
}

describe('Durchspielbar bis zum Meisterabzeichen (MB-1)', () => {
  it.each(WELT_IDS)('%s', { timeout: 180_000 }, (welt) => {
    const store = new ProgressStore();
    const d = new Durchlauf(welt, store);
    const { teachers, specialPlaces } = WELT_LISTEN[welt];
    for (const id of teachers) d.lehrkraft(id);
    for (const id of specialPlaces) d.ort(id);
    expect(meisterFortschritt(store.state, welt)).toEqual(meisterZiel(welt));
    expect(hasMasterBadge(ueberCode(store.state), welt)).toBe(true);
    expect(d.ereignisse.filter((e) => e.kind === 'master_badge')).toEqual([{ kind: 'master_badge', welt }]);
    expect(meisterAnzahl(store.state)).toBe(1);
    expect(store.state.geschichten ?? []).toEqual(WELT_GESCHICHTEN[welt]);
    d.spiel.loesen();
  });

  it('Gesamtauszeichnung genau beim vierten Abzeichen, in beliebiger Reihenfolge der Welten', () => {
    for (const letzte of WELT_IDS) {
      const store = new ProgressStore(emptyProgress());
      const ev: ProgressEvent[] = [];
      store.onChange((_s, e) => ev.push(...e));
      for (const w of [...WELT_IDS.filter((x) => x !== letzte), letzte]) {
        expect(ev.some((e) => e.kind === 'gesamtauszeichnung')).toBe(false);
        for (const id of WELT_LISTEN[w].teachers) {
          store.discoverTeacher(id);
          for (const stage of [1, 2, 3] as const) store.recordMission({ providerId: id, stage, xp: 0, star: true });
          store.completeSpecialMission(id);
        }
        for (const p of WELT_LISTEN[w].specialPlaces) store.discoverPlace(p);
        expect(hasMasterBadge(store.state, w)).toBe(true);
      }
      expect(ev.filter((e) => e.kind === 'gesamtauszeichnung')).toHaveLength(1);
      expect(meisterAnzahl(ueberCode(store.state))).toBe(4);
    }
  });
});
