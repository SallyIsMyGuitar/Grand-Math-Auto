#!/usr/bin/env node
/**
 * Kartenmodell der Serienkomposition (GRAFIK-04.2.1; verbindliche Aktualitätsprüfung GRAFIK-04.2.2).
 *
 * kartenmodell.json ist ein Auszug des kompilierten RenderModels von Zahlenheim (Zäune, Stellplatzmarkierungen,
 * Poller) für die Region der Weltschicht. Die Asset-Skripte lesen ausschließlich diesen Auszug; serie/erzeugen.mjs
 * prüft vor jeder Erzeugung, dass er mit dem aktuellen RenderModel übereinstimmt (pruefeKartenmodell), und bricht
 * sonst ohne Änderung ab. Das RenderModel wird aus src/world über Vites runnerImport geladen (keine neue
 * Abhängigkeit, kein Build).
 *
 * Aufruf: node scripts/assets/serie/kartenmodell.mjs [--schreiben <neue datei>]
 *   ohne Option: nur prüfen, Exit-Code 1 bei Abweichung.
 *   --schreiben: schreibt den aktuellen Auszug ausschließlich als NEUE Datei außerhalb des Repositorys
 *   (lib/ausgabe.mjs neueAusgabedatei(), neueDatei(), nie überschreibend; GR-57). Die eingecheckte kartenmodell.json
 *   wird danach bewusst von Hand ersetzt (docs/grafik/ASSET_PRODUCTION.md 13.6).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { neueDatei } from '../lib/image.mjs';
import { neueAusgabedatei } from '../lib/ausgabe.mjs';
import { fileURLToPath } from 'node:url';
import { ROOT, quellWurzel } from '../lib/pfade.mjs';

/** Region der Weltschicht (umfasst den Ausschnitt x 2280–2800, y 1720–2080). */
export const REGION = { x: 2176, y: 1520, w: 720, h: 736 };
export const ZAUNFARBE = 0x7a5a3a;
export const QUELLE = 'RenderModel der Karte zahlenheim (src/world/spec/render.ts), vor jeder Serienerzeugung geprüft (scripts/assets/serie/kartenmodell.mjs)';
/** Pfad des Auszugs; liegt unter der Eingabewurzel (GMA_ASSET_QUELLEN für Tests). */
export const kartenmodellDatei = () => join(quellWurzel(), 'scripts/assets/serie/kartenmodell.json');

/** Auszug aus einem RenderModel (reine Funktion; identisch mit der Prüfung in tests/unit/assets-kartenmodell.test.ts). */
export function auszugAus(rm) {
  const r = REGION;
  const trifft = (b) => b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y;
  const rect = (b) => ({ x: b.x, y: b.y, w: b.w, h: b.h });
  const items = rm.items.filter((i) => trifft(i.bounds));
  return {
    quelle: QUELLE,
    region: REGION,
    zaeune: items.filter((i) => i.layer === 'prop' && i.kind === 'rect' && i.fill === ZAUNFARBE && !i.stroke).map((i) => rect(i.bounds)),
    stellplaetze: items.filter((i) => i.layer === 'marking' && i.kind === 'rect' && i.noFill && i.stroke).map((i) => ({ ...rect(i.bounds), strich: i.stroke.width })),
    poller: items.filter((i) => i.layer === 'post').map((i) => rect(i.bounds)),
  };
}

/** Aktueller Auszug aus dem kompilierten RenderModel des Repositorys. */
export async function aktuellerAuszug() {
  const { runnerImport } = await import('vite');
  const { module } = await runnerImport(join(ROOT, 'src/world/maps/index.ts'));
  const karte = module.MAP_REGISTRY.find((m) => m.key === 'zahlenheim');
  if (!karte) throw new Error('Karte zahlenheim nicht im MAP_REGISTRY gefunden');
  return auszugAus(karte.load().renderModel);
}

/** Vergleicht den Auszug in datei mit dem RenderModel; wirft mit konkreter Abweichung. */
export async function pruefeKartenmodell(datei = kartenmodellDatei()) {
  let ist;
  try { ist = JSON.parse(readFileSync(datei, 'utf8')); } catch (e) { throw new Error(`Kartenmodell nicht lesbar: ${datei} (${e.message})`); }
  const soll = await aktuellerAuszug();
  const abw = [];
  for (const k of Object.keys(soll)) {
    if (JSON.stringify(ist[k]) !== JSON.stringify(soll[k])) abw.push(`${k}: Datei ${JSON.stringify(ist[k])?.slice(0, 160)} ≠ RenderModel ${JSON.stringify(soll[k]).slice(0, 160)}`);
  }
  for (const k of Object.keys(ist)) if (!(k in soll)) abw.push(`${k}: unbekannter Schlüssel`);
  if (abw.length) throw new Error(`Kartenmodell veraltet: ${datei} weicht vom kompilierten RenderModel ab (${abw.join('; ')}). Nach gewollter Kartenänderung „node scripts/assets/serie/kartenmodell.mjs --schreiben <neue datei>“ ausführen, die Datei von Hand übernehmen und die Assets neu erzeugen.`);
  return soll;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const si = process.argv.indexOf('--schreiben');
    if (si > 0) {
      const ziel = neueAusgabedatei(process.argv[si + 1], '--schreiben');
      neueDatei(ziel, `${JSON.stringify(await aktuellerAuszug(), null, 2)}\n`);
      console.log(`Kartenmodell als neue Datei geschrieben: ${ziel}. Übernahme von Hand: cp ${ziel} ${kartenmodellDatei()}`);
    } else {
      await pruefeKartenmodell();
      console.log(`Kartenmodell aktuell: ${kartenmodellDatei()}`);
    }
  } catch (e) { console.error(`Fehler: ${e.message}`); process.exit(1); }
}
