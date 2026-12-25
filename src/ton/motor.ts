// TO-4: Drehzahl und Last der Motoren. Ein einfaches Getriebe macht aus dem Tempo den bekannten Verlauf: hochdrehen, schalten,
// weiterziehen.

import type { VehicleKind } from '../entities/vehicle';
import type { Motorart } from './klaenge';

export interface MotorWerte {
  readonly art: Motorart;
  /** Tonhöhe der Bauart (1 = wie berechnet). */
  readonly tempo: number;
  readonly laut: number;
  readonly gaenge: number;
}
const werte = (art: Motorart, tempo = 1, laut = 1, gaenge = 3): MotorWerte => ({ art, tempo, laut, gaenge });

/** Das Fahrrad hat keinen Motor. */
export const MOTOREN: Readonly<Record<VehicleKind, MotorWerte | null>> = {
  kleinwagen: werte('klein'),
  taxi: werte('klein', 0.94),
  postauto: werte('klein', 0.9),
  cabrio: werte('sport', 1.06, 1.05),
  gelaendewagen: werte('diesel', 0.96),
  wohnmobil: werte('diesel', 0.86),
  lieferwagen: werte('diesel', 1.04),
  bus: werte('lkw', 1.02),
  muellwagen: werte('lkw', 0.94),
  kipplaster: werte('lkw', 0.9),
  holztransporter: werte('lkw', 0.84),
  traktor: werte('traktor', 1, 1, 2),
  motorroller: werte('roller', 1, 1, 1),
  quad: werte('quad', 1, 1, 2),
  fahrrad: null,
};

/** Drehzahl relativ zur berechneten Schleife: Leerlauf, nach dem Schalten, vor dem Schalten. */
const LEERLAUF = 0.46;
const UNTEN = 0.74;
const OBEN = 1.42;

export class Getriebe {
  private gang = 0;
  private drehzahl = LEERLAUF;
  private last = 0;
  private vorher = 0;

  constructor(private readonly gaenge: number) {}

  /** `anteil`: Tempo zu Höchsttempo; `beschleunigung`: Anteil der vollen Beschleunigung. Liefert Drehzahl und Last (0 bis 1). */
  schritt(dt: number, anteil: number, beschleunigung: number): { readonly drehzahl: number; readonly last: number } {
    const a = Math.min(1, Math.abs(anteil));
    // Hochschalten an der oberen Grenze, Zurückschalten etwas später: Der Gang springt nicht hin und her.
    if (a * this.gaenge > this.gang + 1 && this.gang < this.gaenge - 1) this.gang++;
    else if (a * this.gaenge < this.gang - 0.2) this.gang--;
    const imGang = Math.min(1, Math.max(0, a * this.gaenge - this.gang));
    const unten = this.gang === 0 ? LEERLAUF : UNTEN;
    const ziel = a < 0.02 ? LEERLAUF : unten + (OBEN - unten) * imGang ** 0.85;
    this.drehzahl += (ziel - this.drehzahl) * (1 - Math.exp(-dt / 0.07));
    // Bei gehaltenem Höchsttempo bleibt etwas Gas stehen.
    const gas = beschleunigung > 0.1 ? 1 : a > 0.9 && a >= this.vorher - 1e-6 ? 0.6 : 0;
    this.last += (gas - this.last) * (1 - Math.exp(-dt / 0.09));
    this.vorher = a;
    return { drehzahl: this.drehzahl, last: this.last };
  }
}
