// Räumt Protokolle eines früheren Laufs weg und prüft, dass der Build keine Testmissionen enthält.
import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { AUSGABE, DIST } from './einstellungen';

export default function vorbereiten(): void {
  mkdirSync(AUSGABE, { recursive: true });
  for (const f of readdirSync(AUSGABE)) if (/^(protokoll|welt-).*\.(json|md)$|^bild-.*\.png$/.test(f)) rmSync(join(AUSGABE, f));
  const js = readdirSync(join(DIST, 'assets')).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(DIST, 'assets', f), 'utf8')).join('\n');
  for (const marke of ['test-spezial-', 'Testraummission', 'test-geschichte-', 'mission-lehrkraft-01', 'mission-terminal-01']) {
    if (js.includes(marke)) throw new Error(`Der Build des Spieltests enthält Ersatz-Missionen („${marke}“)`);
  }
  if (!js.includes('teleportPlayer')) throw new Error('Der Build des Spieltests hat keine Testschnittstelle');
}
