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
