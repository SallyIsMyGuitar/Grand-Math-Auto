#!/usr/bin/env node
/**
 * Einstieg für die Asset-Erzeugung (GRAFIK-04.1.4): ruft alle Erzeugungsskripte in fester Reihenfolge auf.
 * Aufruf (aus jedem Verzeichnis): node scripts/assets/erzeugen.mjs
 * Danach: node scripts/assets/pruefen.mjs. Reproduktionsnachweis: node scripts/assets/regression.mjs.
 */
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HIER = dirname(fileURLToPath(import.meta.url));
export const SKRIPTE = ['grafik-04-1.mjs', 'grafik-04-1-r08.mjs'];
for (const s of SKRIPTE) execFileSync(process.execPath, [join(HIER, s)], { stdio: 'inherit' });
