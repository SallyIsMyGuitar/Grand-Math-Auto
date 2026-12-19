// Testfahrer für Belohnungsspiele (BS-E1): fährt Ringe bzw. Stationen mit der echten Fahrphysik und den echten Kollidern ab.
// Kein Spielbestandteil; prüft Fahrbarkeit und liefert Richtzeiten für die Zeitmarken.
import { NO_INPUT, type GameCore, type InputFrame } from '../../src/game/core';
import type { Punkt } from '../../src/belohnung/katalog';
import { VEHICLE_PARAMS } from '../../src/entities/vehicle';
import type { BelohnungsLauf } from '../../src/belohnung/motor';
import type { Parcours } from '../../src/belohnung/katalog';

export const DT = 1 / 60;

/** Lenkt auf den Punkt zu; nimmt vor engen Kurven Gas weg bzw. bremst. */
export function fahreAuf(core: GameCore, ziel: Punkt, vorsichtig = 1): InputFrame {
  const v = core.activeVehicle!;
  const soll = Math.atan2(ziel.y - v.y, ziel.x - v.x);
  let diff = soll - v.heading;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  const steer = Math.max(-1, Math.min(1, diff * 3));
  const eng = Math.abs(diff) > 0.6;
  const zuSchnell = v.speed > 150 * vorsichtig && Math.abs(diff) > 0.3;
  const brake = (eng && v.speed > 60 * vorsichtig) || zuSchnell;
  return { ...NO_INPUT, steer, action2Held: !brake, action1Held: brake };
}


/**
 * Testfahrer für den Parcours: Slalom über die Tore, vor der Bucht nach Norden ausrichten, rückwärts einparken, eine Sekunde
 * stehen, dann vor der Haltelinie bremsen. `haltVersatz`: gewünschter Abstand der Front zur Linie beim Stehen (px).
 */
export class ParcoursFahrer {
  private phase: 'slalom' | 'anfahrt' | 'ausrichten' | 'rueck' | 'stehen' | 'raus' | 'linie' = 'slalom';
  private wegpunkt = 0;
  constructor(private readonly p: Parcours, private readonly haltVersatz = 4) {}

  eingabe(core: GameCore, lauf: BelohnungsLauf): InputFrame {
    const v = core.activeVehicle!;
    const b = this.p.bucht;
    if (this.phase === 'slalom') {
      if (lauf.station !== 'slalom') this.phase = 'anfahrt';
      else return fahreAuf(core, lauf.ziel!, 0.4);
    }
    if (this.phase === 'anfahrt') {
      const wege = [{ x: 3470, y: 3200 }, { x: b.x, y: 3205 }, { x: b.x, y: 3165 }];
      const w = wege[this.wegpunkt]!;
      if (Math.hypot(v.x - w.x, v.y - w.y) < 10) this.wegpunkt++;
      if (this.wegpunkt >= wege.length) this.phase = 'ausrichten';
      else return fahreAuf(core, w, 0.3);
    }
    if (this.phase === 'ausrichten') {
      // anhalten, dann L halten (Rückwärtsgang nach der Haltezeit)
      if (v.speed > 0) return { ...NO_INPUT, action1Held: true };
      this.phase = 'rueck';
    }
    if (this.phase === 'rueck') {
      const soll = Math.atan2(v.y - b.y, v.x - b.x);
      let diff = soll - v.heading;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      const rest = Math.hypot(v.x - b.x, v.y - b.y);
      const bremsweg = (v.speed * v.speed) / (2 * VEHICLE_PARAMS[v.kind].brakeDecel);
      if (rest <= bremsweg + 1 || (v.y > b.y)) {
        this.phase = 'stehen';
      } else return { ...NO_INPUT, steer: Math.max(-1, Math.min(1, -diff * 3)), action1Held: true };
    }
    if (this.phase === 'stehen') {
      if (v.speed < 0) return { ...NO_INPUT, action2Held: true };
      if (lauf.station === 'halten') {
        this.phase = 'raus';
        this.wegpunkt = 0;
      } else return NO_INPUT;
    }
    if (this.phase === 'raus') {
      const w = { x: b.x + 40, y: 3205 };
      if (Math.hypot(v.x - w.x, v.y - w.y) < 14) this.phase = 'linie';
      else return fahreAuf(core, w, 0.3);
    }
    const l = this.p.linie;
    const front = v.x + Math.cos(v.heading) * (VEHICLE_PARAMS[v.kind].length / 2);
    const rest = l.x - this.haltVersatz - front;
    const bremsweg = (v.speed * v.speed) / (2 * VEHICLE_PARAMS[v.kind].brakeDecel * 1.5);
    if (rest <= bremsweg) return { ...NO_INPUT, action1Held: v.speed > 0 };
    const f = fahreAuf(core, { x: l.x + 200, y: (l.y1 + l.y2) / 2 }, 0.3);
    return v.speed > 70 ? { ...f, action2Held: false } : f;
  }
}
