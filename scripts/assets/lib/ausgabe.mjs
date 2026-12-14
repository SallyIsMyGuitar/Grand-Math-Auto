/**
 * Neue Ausgabeordner der Asset-Skripte (GR-54, Variante B; Grenzprüfung GR-55): Erzeugung nur in einen neu
 * angelegten, privaten, leeren Ordner. Kein Überschreiben, kein Zusammenführen, keine Übernahme ins Repository,
 * kein Löschen.
 *
 * ohne Angabe: neuer eindeutiger Ordner <tmp>/<praefix>XXXXXX (mkdtemp, Rechte 0700).
 * mit Angabe:  der Ordner wird neu angelegt (mkdir ohne „recursive“, Rechte 0700). Abgelehnt werden:
 *   - jeder vorhandene Pfad, auch ein leerer Ordner, eine Datei oder ein Symlink (EEXIST, atomar; zwei Läufe mit
 *     derselben Angabe: genau einer legt ihn an, der andere bricht ab),
 *   - ein fehlender oder ungeeigneter übergeordneter Ordner (kein rekursives Anlegen).
 * Beide Fälle (GR-55): Der übergeordnete Ordner (bei Standardziel das temporäre Verzeichnis) wird vor dem Anlegen
 * vollständig aufgelöst (realpath, Symlinks wie /var unter macOS zulässig); liegt er im Repository oder ist er das
 * Repository, wird abgelehnt. Verglichen werden ganze Pfadbestandteile, nicht Zeichenkettenpräfixe („..beweise“ ist
 * ein Ordner im Repository). Der zurückgegebene Pfad ist kanonisch (ohne Symlink-Bestandteil); neueDatei() lehnt
 * darunter jeden Symlink ab (lib/image.mjs).
 * Fehler nennen Pfad und Ursache. Erzeugte Ordner bleiben erhalten; ihr Pfad wird ausgegeben.
 */
import { mkdirSync, mkdtempSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve, isAbsolute, sep } from 'node:path';
import { ROOT } from './pfade.mjs';

/** In diesem Prozess angelegte Ausgabeordner (für Werkzeugdiagnosen, lib/image.mjs). */
export const ANGELEGT = [];

/** true, wenn der kanonische Pfad p das Repository selbst ist oder darin liegt (ganze Pfadbestandteile). */
const imRepo = (p) => {
  const r = relative(realpathSync.native(ROOT), p);
  return r === '' || !(isAbsolute(r) || r === '..' || r.startsWith(`..${sep}`));
};

export function neuerAusgabeordner(angabe, praefix = 'gma-assets-') {
  if (angabe === '') throw new Error('Ausgabeordner fehlt: --ziel <neuer ordner> erwartet.');
  const p = angabe === undefined ? null : resolve(process.cwd(), angabe);
  const anzeige = p ?? `${tmpdir()}/${praefix}XXXXXX`;
  let eltern;
  try { eltern = realpathSync.native(p ? dirname(p) : tmpdir()); } catch (e) {
    throw new Error(p ? `Ausgabeordner ${p} nicht angelegt: übergeordneter Ordner nicht vorhanden oder nicht lesbar (${e.code || e.message}); nichts geschrieben.`
      : `Ausgabeordner nicht angelegt unter ${tmpdir()} (${e.code || e.message}); nichts geschrieben.`);
  }
  if (imRepo(eltern) || (p && imRepo(join(eltern, basename(p))))) {
    throw new Error(`Ausgabeordner ${anzeige} abgelehnt: liegt im Repository (aufgelöst ${eltern}). Die Erzeugung schreibt nie ins Repository; freigegebene Dateien werden manuell übernommen. Nichts angelegt.`);
  }
  let ziel;
  try {
    if (p) { ziel = join(eltern, basename(p)); mkdirSync(ziel, { mode: 0o700 }); } else ziel = mkdtempSync(join(eltern, praefix));
  } catch (e) {
    if (!p) throw new Error(`Ausgabeordner nicht angelegt unter ${tmpdir()} (${e.code || e.message}); nichts geschrieben.`);
    const grund = e.code === 'EEXIST' ? 'Pfad existiert bereits (vorhandene Ordner, auch leere, Dateien und Symlinks werden nie verwendet)'
      : e.code === 'ENOTDIR' ? 'übergeordneter Pfad ist kein Ordner' : (e.code || e.message);
    throw new Error(`Ausgabeordner ${p} nicht angelegt: ${grund}; nichts geschrieben.`);
  }
  ANGELEGT.push(ziel);
  return ziel;
}

/**
 * Zielpfad einer neuen Ausgabedatei der Wartungsbefehle (GR-57: serie/kartenmodell.mjs --schreiben,
 * serie/rahmen-einfrieren.mjs --ausgabe). Gleiche Grenzen wie neuerAusgabeordner(): Der übergeordnete Ordner muss
 * vorhanden sein (kein rekursives Anlegen) und wird kanonisch aufgelöst; liegt er im Repository, wird abgelehnt.
 * Geschrieben wird danach ausschließlich mit neueDatei() (nie überschreibend); die Übernahme ins Repository erfolgt
 * von Hand. Liefert den kanonischen Pfad.
 */
export function neueAusgabedatei(angabe, option) {
  if (!angabe) throw new Error(`${option} <neue datei> erwartet (außerhalb des Repositorys, z. B. im temporären Verzeichnis); vorhandene Dateien werden nie überschrieben. Nichts geschrieben.`);
  const p = resolve(process.cwd(), angabe);
  let eltern;
  try { eltern = realpathSync.native(dirname(p)); } catch (e) {
    throw new Error(`Ausgabedatei ${p} nicht angelegt: übergeordneter Ordner nicht vorhanden oder nicht lesbar (${e.code || e.message}); nichts geschrieben.`);
  }
  const ziel = join(eltern, basename(p));
  if (imRepo(eltern) || imRepo(ziel)) {
    throw new Error(`Ausgabedatei ${p} abgelehnt: liegt im Repository (aufgelöst ${eltern}). Wartungsbefehle schreiben nur neue Dateien außerhalb des Repositorys; die Übernahme erfolgt von Hand. Nichts geschrieben.`);
  }
  return ziel;
}
