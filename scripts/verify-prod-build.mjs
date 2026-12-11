// Prüft, dass ein Build-Ordner KEINE Testschnittstelle enthält (Schutz vor versehentlicher Veröffentlichung
// des instrumentierten E2E-Builds). Aufruf: node scripts/verify-prod-build.mjs <ordner>
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Zeichenketten, die nur im E2E-Build vorkommen dürfen. Dazu gehört die Testfixture Diedorf (ZH-R07): Sie darf weder als
 * Karte noch als Name oder Meldung im Produktionsbundle stehen (Schreibweisen „Diedorf“ und „diedorf“, auch in Kartenkennungen
 * wie „diedorf-testkarte“).
 */
export const FORBIDDEN_MARKERS = ['__gma', 'teleportPlayer', 'teleportVehicle', 'gmaBuild', 'installE2eApi', '__gmaOverlay', 'overlay-test', 'overlayTest', 'fixtureMapEntries', 'fixture-kanaele', 'Diedorf', 'diedorf'];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

/** Gibt die Fundstellen (Datei: Marker) zurück; leer = sauber. */
export function findForbidden(dir) {
  const hits = [];
  for (const file of walk(dir)) {
    if (!/\.(js|mjs|html|css|json|map)$/.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const marker of FORBIDDEN_MARKERS) if (text.includes(marker)) hits.push(`${file}: ${marker}`);
  }
  return hits;
}

if (import.meta.url === `file://${resolve(process.argv[1] ?? '')}`) {
  const dir = process.argv[2] ?? 'dist';
  const hits = findForbidden(dir);
  if (hits.length > 0) {
    console.error(`FEHLER: "${dir}" enthält Testschnittstelle (kein regulärer Produktions-Build):\n- ${hits.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`OK: "${dir}" enthält keine Testschnittstelle.`);
}
