/**
 * Neue Ausgabeordner der Asset-Skripte (GR-54, Variante B): Erzeugung nur in einen neu angelegten, privaten,
 * leeren Ordner. Kein Überschreiben, kein Zusammenführen, keine Übernahme ins Repository, kein Löschen.
 *
 * ohne Angabe: neuer eindeutiger Ordner <tmp>/<praefix>XXXXXX (mkdtemp, Rechte 0700).
 * mit Angabe:  der Ordner wird neu angelegt (mkdir ohne „recursive“, Rechte 0700). Abgelehnt werden:
 *   - jeder vorhandene Pfad, auch ein leerer Ordner, eine Datei oder ein Symlink (EEXIST, atomar; zwei Läufe mit
 *     derselben Angabe: genau einer legt ihn an, der andere bricht ab),
 *   - ein fehlender oder ungeeigneter übergeordneter Ordner (kein rekursives Anlegen),
 *   - jeder Pfad im Repository (eingecheckte Assets bleiben unberührt; Übernahme nur manuell).
 * Fehler nennen Pfad und Ursache. Erzeugte Ordner bleiben erhalten; ihr Pfad wird ausgegeben.
 */
import { mkdirSync, mkdtempSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve, isAbsolute } from 'node:path';
import { ROOT } from './pfade.mjs';

const imRepo = (p) => { const r = relative(realpathSync(ROOT), p); return r === '' || (!r.startsWith('..') && !isAbsolute(r)); };

export function neuerAusgabeordner(angabe, praefix = 'gma-assets-') {
  if (angabe === undefined) {
    try { return mkdtempSync(join(tmpdir(), praefix)); } catch (e) {
      throw new Error(`Ausgabeordner nicht angelegt unter ${tmpdir()} (${e.code || e.message}); nichts geschrieben.`);
    }
  }
  if (!angabe) throw new Error('Ausgabeordner fehlt: --ziel <neuer ordner> erwartet.');
  const p = resolve(process.cwd(), angabe);
  let eltern;
  try { eltern = realpathSync(dirname(p)); } catch (e) {
    throw new Error(`Ausgabeordner ${p} nicht angelegt: übergeordneter Ordner nicht vorhanden oder nicht lesbar (${e.code || e.message}); nichts geschrieben.`);
  }
  const ziel = join(eltern, basename(p));
  if (imRepo(ziel)) throw new Error(`Ausgabeordner ${p} abgelehnt: liegt im Repository. Die Erzeugung schreibt nie ins Repository; freigegebene Dateien werden manuell übernommen.`);
  try { mkdirSync(ziel, { mode: 0o700 }); } catch (e) {
    const grund = e.code === 'EEXIST' ? 'Pfad existiert bereits (vorhandene Ordner, auch leere, Dateien und Symlinks werden nie verwendet)'
      : e.code === 'ENOTDIR' ? 'übergeordneter Pfad ist kein Ordner' : (e.code || e.message);
    throw new Error(`Ausgabeordner ${p} nicht angelegt: ${grund}; nichts geschrieben.`);
  }
  return ziel;
}
