// Geschlossener Rundkurs aus achsenparallelen Straßenstücken mit ausgerundeten Ecken (WR-1). Computergegner fahren darauf nach
// Bogenlänge; die Spielfigur steuert frei und wird nur über Kontrollpunkte gewertet. Reine Geometrie ohne Phaser.

import type { Punkt } from '../spielart';

export interface Wegpunkt extends Punkt {
  readonly heading: number;
}

type Stueck =
  | { readonly art: 'gerade'; readonly von: Punkt; readonly heading: number; readonly laenge: number; readonly ab: number }
  | { readonly art: 'bogen'; readonly mitte: Punkt; readonly r: number; readonly start: number; readonly dreh: 1 | -1; readonly laenge: number; readonly ab: number };

export class Streckenweg {
  readonly laenge: number;
  /** Bogenlänge der Kurvenmitten (Gegner bremsen davor ab). */
  readonly kurven: readonly number[];
  private readonly stuecke: readonly Stueck[];

  /** `start` liegt auf der Strecke von der letzten zur ersten Ecke; `ecken` in Fahrtrichtung. */
  constructor(start: Punkt, ecken: readonly Punkt[], radius: number) {
    const stuecke: Stueck[] = [];
    const kurven: number[] = [];
    let ab = 0;
    let von = start;
    ecken.forEach((e, i) => {
      const nach = ecken[i + 1] ?? start;
      const h1 = Math.atan2(e.y - von.y, e.x - von.x);
      const h2 = Math.atan2(nach.y - e.y, nach.x - e.x);
      const a = { x: e.x - Math.cos(h1) * radius, y: e.y - Math.sin(h1) * radius };
      const gerade = Math.hypot(a.x - von.x, a.y - von.y);
      stuecke.push({ art: 'gerade', von, heading: h1, laenge: gerade, ab });
      ab += gerade;
      const dreh = Math.sin(h2 - h1) > 0 ? 1 : -1;
      const start0 = h1 - (dreh * Math.PI) / 2;
      const mitte = { x: a.x - Math.cos(start0) * radius, y: a.y - Math.sin(start0) * radius };
      const bogen = (Math.PI / 2) * radius;
      stuecke.push({ art: 'bogen', mitte, r: radius, start: start0, dreh, laenge: bogen, ab });
      kurven.push(ab + bogen / 2);
      ab += bogen;
      von = { x: e.x + Math.cos(h2) * radius, y: e.y + Math.sin(h2) * radius };
    });
    const rest = Math.hypot(start.x - von.x, start.y - von.y);
    stuecke.push({ art: 'gerade', von, heading: Math.atan2(start.y - von.y, start.x - von.x), laenge: rest, ab });
    this.stuecke = stuecke;
    this.kurven = kurven;
    this.laenge = ab + rest;
  }

  /** Pose bei Bogenlänge `s` (über das Ziel hinaus beginnt die nächste Runde), `seite` px nach rechts versetzt. */
  bei(s: number, seite = 0): Wegpunkt {
    const t = ((s % this.laenge) + this.laenge) % this.laenge;
    const st = this.stuecke.find((k) => t < k.ab + k.laenge) ?? this.stuecke[this.stuecke.length - 1]!;
    const d = t - st.ab;
    let x: number;
    let y: number;
    let heading: number;
    if (st.art === 'gerade') {
      heading = st.heading;
      x = st.von.x + Math.cos(heading) * d;
      y = st.von.y + Math.sin(heading) * d;
    } else {
      const w = st.start + (st.dreh * d) / st.r;
      heading = w + (st.dreh * Math.PI) / 2;
      x = st.mitte.x + Math.cos(w) * st.r;
      y = st.mitte.y + Math.sin(w) * st.r;
    }
    return { x: x - Math.sin(heading) * seite, y: y + Math.cos(heading) * seite, heading };
  }

  /** Abstand zur nächsten Kurvenmitte (vorwärts und rückwärts, über die Startlinie hinweg). */
  kurvenAbstand(s: number): number {
    const t = ((s % this.laenge) + this.laenge) % this.laenge;
    return Math.min(...this.kurven.map((k) => Math.min(Math.abs(t - k), this.laenge - Math.abs(t - k))));
  }
}
