// Verdrahtung von Spiellogik, Missionen, Spezialmissionen und Fortschritt ohne Phaser und DOM (MB-1): gemeinsam genutzt von
// `createApp` und dem Durchspieltest, der damit dieselben Regeln prüft, die im Spiel gelten.
import { ENTERABLE_BUILDINGS, ENTERABLE_WELTEN } from './interiors/catalog';
import type { GameCore } from './game/core';
import { Navi } from './game/navi';
import { naviWelt } from './game/naviWelt';
import { MissionController } from './missions/controller';
import { missionRecipes } from './missions/definitions';
import { raumZielpunkt, SpezialMotor, type Ortsangabe, type Spezialmission, type Zielpunkt } from './missions/spezial';
import { spezialmissionen } from './missions/spezialKatalog';
import { spezialmissionenWelten } from './missions/spezialWelten';
import { geschichten } from './missions/geschichten';
import type { MissionRecipe } from './missions/types';
import { ortVonZugang, zugangsRezepte } from './missions/zugang';
import { ALLE_LEHRKRAEFTE, RAETSEL_ORTE, type ProgressStore, type TeacherId } from './progress';

/** Spezialmissionen aller vier Welten und weitere Geschichten (GE-1). */
export const ALLE_SPEZIALMISSIONEN: readonly Spezialmission[] = [...spezialmissionen, ...spezialmissionenWelten, ...geschichten];

export interface VerdrahtungsOptionen {
  readonly recipes?: readonly MissionRecipe[];
  readonly spezialKatalog?: readonly Spezialmission[];
  /** Nur für Tests: feste statt zufälliger Aufgabenseeds. */
  readonly createSeed?: () => string;
}

export interface Verdrahtung {
  readonly missions: MissionController;
  readonly navi: Navi;
  readonly spezial: SpezialMotor;
  /** Meldet alle Hörer ab und bricht eine laufende Spezialmission ab. */
  loesen(): void;
}

export function spielVerdrahten(core: GameCore, progress: ProgressStore, optionen: VerdrahtungsOptionen = {}): Verdrahtung {
  // SP-6: Zugangsrätsel der Rätselorte ergänzen den Katalog (eigene Anbieter, keine Lehrkraft).
  const missions = new MissionController({ recipes: [...(optionen.recipes ?? missionRecipes), ...zugangsRezepte], ...(optionen.createSeed ? { createSeed: optionen.createSeed } : {}) });
  const navi = new Navi(naviWelt(core));
  const ortPunkt = (a: Ortsangabe, lehrkraft: TeacherId): Zielpunkt | null => {
    if ('ort' in a) return core.map.spec?.places?.find((p) => p.id === a.ort) ?? null;
    if ('lehrkraft' in a) return core.providers.find((p) => p.id === lehrkraft) ?? null;
    if ('npc' in a) {
      const z = raumZielpunkt(core.interiors, a.npc);
      // ZW-E1: Marke vor der Tür mit dem meisten Platz (nicht hinter einem Marktstand).
      const tuer = z?.raum ? navi.besteTuer(z.raum) : null;
      return z && tuer ? { ...z, karte: tuer } : z;
    }
    return a;
  };
  const spezial = new SpezialMotor(optionen.spezialKatalog ?? ALLE_SPEZIALMISSIONEN, ortPunkt);
  // SP-1: Abschluss bucht XP und Stern; entdeckte Lehrkräfte aus dem Fortschritt gelten in der Welt als aufgedeckt.
  // SP-6: Zugangsrätsel entdecken ihren Ort; Aufgabenschritte einer Spezialmission führen den Motor weiter.
  const offCompleted = missions.onCompleted((e) => {
    if (e.mission.zweck === 'zugang') {
      const ort = ortVonZugang(e.providerId);
      if (ort) progress.discoverPlace(ort);
      return;
    }
    if (e.mission.zweck === 'spezial') {
      spezial.aufgabenErledigt();
      return;
    }
    progress.recordMission({ providerId: e.providerId, stage: e.mission.stage, xp: e.evaluation.xp, star: e.evaluation.star });
  });
  const offSpezial = spezial.onMeldung((m) => {
    if (m.art === 'abgeschlossen') {
      if (m.mission.geschichte) progress.completeGeschichte(m.mission.geschichte);
      else progress.completeSpecialMission(m.mission.lehrkraft);
    }
    syncRaeume();
  });
  // SM-E1: Besondere Räume sind verschlossen, bis ihr Ort entdeckt ist; eine Spezialmission, deren Schritt hineinführt,
  // öffnet den Raum für die Dauer des Schritts.
  const sperrbar = [...ENTERABLE_BUILDINGS, ...ENTERABLE_WELTEN].filter((b) => core.interiors.some((i) => i.id === b.id));
  const syncRaeume = (): void => {
    const offen = new Set(spezial.zielRaeume);
    core.gesperrteRaeume.clear();
    // Nur Räume der geladenen Welt.
    for (const b of sperrbar) if (b.sperrOrt && !progress.state.places.includes(b.sperrOrt) && !offen.has(b.id)) core.gesperrteRaeume.add(b.id);
  };
  const syncTeachers = (): void => {
    for (const id of ALLE_LEHRKRAEFTE) if (progress.state.teachers[id].found) core.discoveredTeacherIds.add(id);
    core.geloesteRaetsel.clear();
    for (const ort of RAETSEL_ORTE) if (progress.state.places.includes(ort)) core.geloesteRaetsel.add(ort);
    core.entdeckteOrte.clear();
    for (const ort of progress.state.places) core.entdeckteOrte.add(ort);
    core.begebenheiten?.erledigteSetzen(progress.state.begebenheiten ?? []);
    syncRaeume();
  };
  syncTeachers();
  const offProgress = progress.onChange(syncTeachers);
  return {
    missions,
    navi,
    spezial,
    loesen: () => {
      offCompleted();
      offSpezial();
      spezial.abbrechen();
      offProgress();
    },
  };
}
