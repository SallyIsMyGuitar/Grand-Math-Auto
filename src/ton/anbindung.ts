// TO-1/TO-4: Übersetzt Ereignisse des Spiels in Geräusche. Alles aus der Spielwelt hängt am Simulationsschritt: Steht die Welt
// (Menü, Dialog, Aufgaben), verstummt sie (Z66).

import { POSTEN_PREFIX } from '../belohnung/katalog';
import type { BelohnungsSteuerung } from '../belohnung/steuerung';
import type { GameCore } from '../game/core';
import type { MissionController } from '../missions/controller';
import type { MissionState } from '../missions/types';
import type { SpezialMotor } from '../missions/spezial';
import type { ProgressEvent, ProgressStore } from '../progress';
import { MUSIK_LEISER, stufe, type Einzelklang, type Klangart } from './klaenge';
import type { Musik } from './musik';
import { raumklang, schauplatz, SCHRITT, type Raumklang } from './schauplatz';
import type { Tonwerk } from './tonwerk';
import { Fahrklang, Umgebung } from './umgebung';

/** Strecke zwischen zwei Schrittgeräuschen (px); bei 80 px/s knapp drei Schritte je Sekunde. */
export const SCHRITTLAENGE = 28;
/** Ein Zusammenstoß ist erst ab diesem Tempoverlust in einem Simulationsschritt hörbar (px/s). */
export const STOSS_AB = 60;
/** Takt der Umgebung und des Fahrklangs (s). */
const UMGEBUNG_TAKT = 0.1;
const FAHR_TAKT = 0.05;

export function klangFuer(e: ProgressEvent): Einzelklang | null {
  switch (e.kind) {
    case 'place_found':
    case 'teacher_found':
    case 'begebenheit':
    case 'belohnung_frei':
    case 'special_unlocked':
      return 'entdeckt';
    case 'star':
      return 'stern';
    case 'tor':
      return e.erstes ? 'geschafft' : 'punkt';
    case 'medaille':
      return e.medaille ? 'medaille' : 'punkt';
    case 'special_done':
    case 'geschichte_done':
      return 'geschafft';
    case 'rank':
    case 'master_badge':
    case 'gesamtauszeichnung':
      return 'auszeichnung';
    default:
      return null;
  }
}

const geloest = (s: MissionState): number => (s.status === 'idle' ? 0 : s.mission.tasks.filter((t) => t.progress.result === 'solved').length);

export interface TonQuellen {
  readonly core: GameCore;
  readonly missions: MissionController;
  readonly progress: ProgressStore;
  readonly spezial: SpezialMotor;
  readonly belohnung: BelohnungsSteuerung;
}

/** Liefert die Abmeldefunktion. */
export function tonAnbinden(
  { core, missions, progress, spezial, belohnung }: TonQuellen,
  ton: Pick<Tonwerk, 'spiele' | 'spieleWelt' | 'schleife' | 'schleifeAus' | 'weltPuls' | 'weltStille' | 'raumklang'>,
  musik: Pick<Musik, 'pausieren' | 'zuruecknehmen'>,
  zufall: () => number = Math.random,
): () => void {
  const ort = schauplatz(core.map, core.interiors);
  const umgebung = new Umgebung(core, ort, ton, zufall);
  const fahrt = new Fahrklang(core, ort, ton);
  let x = core.player.x;
  let y = core.player.y;
  let strecke = 0;
  let raum = core.interiorId;
  let klangraum: Raumklang | null = core.currentInterior ? raumklang(core.currentInterior) : null;
  let fahrzeug = core.activeVehicleId;
  let tempo = 0;
  let wind = 0;
  let seitUmgebung = UMGEBUNG_TAKT;
  let seitFahrt = 0;
  let etappen = 0;

  const signal = (name: Einzelklang, art?: Klangart): void => {
    ton.spiele(name, art);
    const leiser = MUSIK_LEISER[name];
    if (leiser !== undefined) musik.zuruecknehmen(leiser);
  };

  const schritt = (dt: number): void => {
    ton.weltPuls();
    const p = core.player;
    const weg = Math.hypot(p.x - x, p.y - y);
    x = p.x;
    y = p.y;
    if (core.interiorId !== raum) {
      raum = core.interiorId;
      strecke = 0;
      const neu = core.currentInterior ? raumklang(core.currentInterior) : null;
      ton.spieleWelt((neu ?? klangraum)?.tuer ?? 'tuer');
      klangraum = neu;
      ton.raumklang(neu?.hall ?? 0);
    } else if (core.mode === 'onFoot' && !core.faehrtMit && core.activeVehicleId === fahrzeug && weg < SCHRITTLAENGE) {
      // Größere Sprünge (Einsteigen in die Bahn, Fähre) sind keine Schritte.
      strecke += weg;
      if (strecke >= SCHRITTLAENGE) {
        strecke -= SCHRITTLAENGE;
        ton.spieleWelt(SCHRITT[klangraum?.schritt ?? ort.untergrund(x, y)], { laut: 0.82 + 0.36 * zufall(), tempo: 0.95 + 0.1 * zufall() });
      }
    }
    const v = core.activeVehicle;
    if (core.activeVehicleId !== fahrzeug) {
      const kind = core.vehicles.find((f) => f.id === fahrzeug)?.kind;
      fahrzeug = core.activeVehicleId;
      tempo = v?.speed ?? 0;
      if (v) fahrt.einsteigen(belohnung.lauf !== null);
      else {
        fahrt.aussteigen();
        if (kind !== 'fahrrad') ton.spieleWelt('autotuer');
        wind = 0;
      }
    }
    if (v) {
      const verlust = Math.abs(tempo) - Math.abs(v.speed);
      if (core.touchingObstacle && verlust >= STOSS_AB) ton.spieleWelt('stoss', { laut: Math.min(1, 0.35 + verlust / 260), tempo: 0.92 + 0.16 * zufall() });
      tempo = v.speed;
      seitFahrt += dt;
      if (seitFahrt >= FAHR_TAKT) {
        wind = fahrt.schritt(seitFahrt);
        seitFahrt = 0;
      }
    }
    if (klangraum === null) umgebung.ereignisse();
    seitUmgebung += dt;
    if (seitUmgebung >= UMGEBUNG_TAKT) {
      if (klangraum) umgebung.drinnen(seitUmgebung, klangraum);
      else umgebung.draussen(seitUmgebung, wind);
      seitUmgebung = 0;
    }
  };
  /** Tiere antworten mit ihrer eigenen Stimme. */
  const ansprechen = (id: string): void => {
    const tier = /^tier:(\D*)/.exec(id)?.[1] ?? '';
    const stimme = (['kuh', 'schaf', 'ente', 'hund'] as const).find((t) => tier.includes(t));
    signal(stimme ?? 'ansprechen');
  };
  core.schrittHoerer.add(schritt);
  core.gespraechHoerer.add(ansprechen);
  core.klangHoerer.add(signal);
  let bisherGeloest = geloest(missions.state);
  const ab = [
    () => core.schrittHoerer.delete(schritt),
    () => core.gespraechHoerer.delete(ansprechen),
    () => core.klangHoerer.delete(signal),
    missions.onChanged((s) => {
      musik.pausieren(s.status !== 'idle');
      const n = geloest(s);
      if (n > bisherGeloest) signal('richtig', { tempo: stufe(n - 1) });
      bisherGeloest = n;
    }),
    missions.onCompleted(() => signal('geschafft')),
    progress.onChange((_s, events) => {
      for (const e of events) {
        // BS-2: Freischaltungen anderer Welten werden nicht eingeblendet und bleiben deshalb auch still.
        if (e.kind === 'belohnung_frei' && !core.belohnungsPosten.some((p) => p.id === POSTEN_PREFIX + e.spiel)) continue;
        const k = klangFuer(e);
        if (k) signal(k);
      }
    }),
    spezial.onMeldung((m) => {
      if (m.art === 'start') signal('los');
      else if (m.art === 'abgeholt' || m.art === 'gefunden') signal('punkt');
      else if (m.art === 'gespraech') signal('ansprechen');
    }),
    belohnung.onMeldung((m) => {
      if (m.art === 'start') {
        etappen = 0;
        signal('los');
      } else if (m.art === 'los') signal('startschuss');
      else if (m.art === 'ring' || m.art === 'station' || m.art === 'halt') signal('punkt', { tempo: stufe(etappen++) });
      else if (m.art === 'huetchen') ton.spieleWelt('huetchen');
      else if (m.art === 'zwischen' && m.klang) signal(m.klang, m.tempo ? { tempo: m.tempo } : undefined);
    }),
  ];
  return () => {
    for (const f of ab) f();
    ton.weltStille();
    ton.raumklang(0);
    musik.pausieren(false);
  };
}
