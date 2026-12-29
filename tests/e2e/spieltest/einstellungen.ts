// Einstellungen des Spieltests (Umgebungsvariablen). Ausgabe und Build liegen außerhalb des Repos.
import { existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { WELT_IDS, type WeltId } from '../../../src/world/welten';

const env = process.env;
/** Spielzeit in Minuten (Wanduhr). */
export const MINUTEN = Number(env['GMA_SPIELTEST_MIN'] ?? 30);
if (!(MINUTEN > 0)) throw new Error('GMA_SPIELTEST_MIN muss eine Zahl größer als 0 sein');
/** Protokoll (JSON, Markdown) und Bilder. */
export const AUSGABE = resolve(env['GMA_SPIELTEST_AUSGABE'] ?? join(tmpdir(), 'gma-spieltest'));
export const DIST = resolve(env['GMA_SPIELTEST_DIST'] ?? join(tmpdir(), 'gma-spieltest-dist'));
// Der Build leert den Ordner: nur leere Ordner oder ein früherer Build (index.html) sind erlaubt.
if (existsSync(DIST) && readdirSync(DIST).length > 0 && !(existsSync(join(DIST, 'index.html')) && existsSync(join(DIST, 'assets')))) throw new Error(`GMA_SPIELTEST_DIST ist kein Build-Ordner: ${DIST}`);
export const PORT = Number(env['GMA_SPIELTEST_PORT'] ?? 4184);
/** Auswahl der Welten, z. B. „wurzelburg,termstadt“; Vorgabe alle vier. */
export const WELTEN: readonly WeltId[] = env['GMA_SPIELTEST_WELTEN'] ? WELT_IDS.filter((w) => env['GMA_SPIELTEST_WELTEN']!.split(',').includes(w)) : WELT_IDS;
export const WORKER = Number(env['GMA_SPIELTEST_WORKER'] ?? 4);
