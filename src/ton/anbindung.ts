// TO-1: Übersetzt Ereignisse des Spiels in Geräusche. Schritte, Türen und Motor hängen am Simulationsschritt: Steht die Welt
// (Menü, Dialog, Aufgaben), sind sie still (Z66).

import { POSTEN_PREFIX } from '../belohnung/katalog';
import type { BelohnungsSteuerung } from '../belohnung/steuerung';
import type { GameCore } from '../game/core';
import type { MissionController } from '../missions/controller';
import type { MissionState } from '../missions/types';
import type { SpezialMotor } from '../missions/spezial';
import type { ProgressEvent, ProgressStore } from '../progress';
import type { KlangName } from './klaenge';
import type { Musik } from './musik';
import type { Tonwerk } from './tonwerk';

/** Strecke zwischen zwei Schrittgeräuschen (px); bei 80 px/s knapp drei Schritte je Sekunde. */
export const SCHRITTLAENGE = 28;
/** Ein Zusammenstoß ist erst ab diesem Tempoverlust in einem Simulationsschritt hörbar (px/s). */
export const STOSS_AB = 60;
/** Abstand der Vogelrufe in Sekunden (von, bis). */
export const VOGEL_PAUSE = [7, 18] as const;
const VOEGEL = ['vogelA', 'vogelB', 'vogelC'] as const;

export function klangFuer(e: ProgressEvent): KlangName | null {
  switch (e.kind) {
    case 'place_found':
    case 'begebenheit':
    case 'belohnung_frei':
    case 'special_unlocked':
      return 'entdeckt';
    case 'star':
      return 'stern';
    case 'tor':
      return e.erstes ? 'geschafft' : 'punkt';
    case 'medaille':
      return e.medaille ? 'geschafft' : 'punkt';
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
export function tonAnbinden({ core, missions, progress, spezial, belohnung }: TonQuellen, ton: Pick<Tonwerk, 'spiele' | 'fahren' | 'motorAus'>, musik: Pick<Musik, 'pausieren'>, zufall: () => number = Math.random): () => void {
  let x = core.player.x;
  let y = core.player.y;
  let strecke = 0;
  let raum = core.interiorId;
  let fahrzeug = core.activeVehicleId;
  let tempo = 0;
  const pause = (): number => VOGEL_PAUSE[0] + zufall() * (VOGEL_PAUSE[1] - VOGEL_PAUSE[0]);
  let bisVogel = pause();

  const schritt = (dt: number): void => {
    const p = core.player;
    const weg = Math.hypot(p.x - x, p.y - y);
    x = p.x;
    y = p.y;
    if (core.interiorId !== raum) {
      raum = core.interiorId;
      strecke = 0;
      ton.spiele('tuer');
    } else if (core.mode === 'onFoot' && !core.faehrtMit && core.activeVehicleId === fahrzeug && weg < SCHRITTLAENGE) {
      // Größere Sprünge (Einsteigen in die Bahn, Fähre) sind keine Schritte.
      strecke += weg;
      if (strecke >= SCHRITTLAENGE) {
        strecke -= SCHRITTLAENGE;
        ton.spiele(raum === null ? 'schritt' : 'schrittInnen');
      }
    }
    const v = core.activeVehicle;
    if (core.activeVehicleId !== fahrzeug) {
      const kind = (v ?? core.vehicles.find((f) => f.id === fahrzeug))?.kind;
      fahrzeug = core.activeVehicleId;
      tempo = v?.speed ?? 0;
      ton.spiele(kind === 'fahrrad' ? 'klingel' : 'autotuer');
      if (!v) ton.motorAus();
    }
    if (v) {
      ton.fahren(v.kind, v.speed);
      if (core.touchingObstacle && Math.abs(tempo) - Math.abs(v.speed) >= STOSS_AB) ton.spiele('stoss');
      tempo = v.speed;
    }
    if (raum === null && (bisVogel -= dt) <= 0) {
      bisVogel = pause();
      ton.spiele(VOEGEL[Math.floor(zufall() * VOEGEL.length)] ?? 'vogelA');
    }
  };
  const ansprechen = (): void => ton.spiele('ansprechen');
  core.schrittHoerer.add(schritt);
  core.gespraechHoerer.add(ansprechen);
  let bisherGeloest = geloest(missions.state);
  const ab = [
    () => core.schrittHoerer.delete(schritt),
    () => core.gespraechHoerer.delete(ansprechen),
    missions.onChanged((s) => {
      musik.pausieren(s.status !== 'idle');
      const n = geloest(s);
      if (n > bisherGeloest) ton.spiele('richtig');
      bisherGeloest = n;
    }),
    missions.onCompleted(() => ton.spiele('geschafft')),
    progress.onChange((_s, events) => {
      for (const e of events) {
        // BS-2: Freischaltungen anderer Welten werden nicht eingeblendet und bleiben deshalb auch still.
        if (e.kind === 'belohnung_frei' && !core.belohnungsPosten.some((p) => p.id === POSTEN_PREFIX + e.spiel)) continue;
        const k = klangFuer(e);
        if (k) ton.spiele(k);
      }
    }),
    spezial.onMeldung((m) => {
      if (m.art === 'start') ton.spiele('los');
      else if (m.art === 'abgeholt' || m.art === 'gefunden') ton.spiele('punkt');
      else if (m.art === 'gespraech') ton.spiele('ansprechen');
    }),
    belohnung.onMeldung((m) => {
      if (m.art === 'start' || m.art === 'los') ton.spiele('los');
      else if (m.art === 'ring' || m.art === 'station' || m.art === 'halt') ton.spiele('punkt');
      else if (m.art === 'huetchen') ton.spiele('stoss');
      else if (m.art === 'zwischen' && m.klang) ton.spiele(m.klang);
    }),
  ];
  return () => {
    for (const f of ab) f();
    ton.motorAus();
    musik.pausieren(false);
  };
}
