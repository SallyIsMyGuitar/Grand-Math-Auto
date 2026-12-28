// Fasst die Protokolle der Welten zu `protokoll.json` und `protokoll.md` zusammen.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUSGABE, MINUTEN, WELTEN } from './einstellungen';
import { alsMarkdown, type WeltProtokoll } from './protokoll';

export default function zusammenfassen(): void {
  const dateien = readdirSync(AUSGABE);
  const welten = WELTEN.filter((w) => dateien.includes(`welt-${w}.json`)).map((w) => JSON.parse(readFileSync(join(AUSGABE, `welt-${w}.json`), 'utf8')) as WeltProtokoll);
  const sekunden = welten.length ? (Math.max(...welten.map((w) => w.ende)) - Math.min(...welten.map((w) => w.start))) / 1000 : 0;
  writeFileSync(join(AUSGABE, 'protokoll.json'), JSON.stringify({ minutenVerlangt: MINUTEN, laufzeitSekunden: Math.round(sekunden), welten }, null, 2));
  writeFileSync(join(AUSGABE, 'protokoll.md'), alsMarkdown(welten, MINUTEN));
  console.log(`Protokoll: ${join(AUSGABE, 'protokoll.md')}`);
}
