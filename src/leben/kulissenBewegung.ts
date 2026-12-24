/** TB – Bewegungen der Kulissen, abhängig nur von den Simulationsschritten (kein Zufall). */

/** Stationen des Volleyballs relativ zur Feldmitte, passend zu den vier Personen am Netz. */
const BALLWEG = [[-24, -56], [-26, 44], [26, 60], [28, -44]] as const;
const FLUGZEIT = 80;

/** Ort des Volleyballs relativ zur Feldmitte und Flughöhe (0 bis 1). */
export function volleyball(steps: number): { x: number; y: number; hoehe: number } {
  const i = Math.floor(steps / FLUGZEIT);
  const t = steps / FLUGZEIT - i;
  const [a, b] = [BALLWEG[i % BALLWEG.length]!, BALLWEG[(i + 1) % BALLWEG.length]!];
  const hoehe = Math.sin(t * Math.PI);
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t - hoehe * 14, hoehe };
}

/** Winkel des Baggerarms (rad, 0 = nach Osten): zwischen Erdhaufen im Nordwesten und Grube im Norden. */
export const baggerarm = (steps: number): number => -Math.PI * 0.62 - Math.sin(steps / 90) * 0.42;

/** Tischtennisball relativ zur Plattenmitte: gleichmäßig hin und her, mit kleinem Bogen über dem Netz. */
export function tischtennisball(steps: number): { x: number; y: number } {
  const t = (steps % 88) / 44;
  const hin = t < 1 ? t : 2 - t;
  return { x: -24 + hin * 48, y: Math.sin(steps / 61) * 7 - Math.sin(hin * Math.PI) * 6 };
}
