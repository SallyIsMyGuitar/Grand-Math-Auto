/**
 * Private Arbeitsordner der Asset-Skripte (erzeugen.mjs, regression.mjs, vorher-nachher.mjs) ohne rekursives
 * Löschen (GRAFIK-04.1.14 / GR-53: Datenerhalt vor automatischer Bereinigung).
 *
 * - anlegen(praefix): mkdtemp im temporären Verzeichnis (Rechte 0700) und sofort geöffneter Deskriptor; dessen
 *   Identität (Gerät, Inode) weist den Ordner selbst nach, solange er offen ist.
 * - erfassen(o): Bestandsaufnahme (Pfad, Typ, Identität, Größe) unmittelbar nach dem erzeugenden Schritt. Die
 *   Inhalte legen Kindprozesse an; diese Bestandsaufnahme ist der Eigentumsnachweis für sie.
 * - entfernen(o): entfernt nur erfasste Einträge mit unveränderter Identität, Typ und Größe, Ordner einzeln per
 *   rmdir. Ist der Wurzelordner ausgetauscht, wird nichts darin angefasst. Nicht erfasste, ausgetauschte oder
 *   veränderte Einträge bleiben samt ihrer übergeordneten Ordner erhalten. Liefert die Liste der Probleme;
 *   leer heißt: Ordner vollständig entfernt.
 * Grenze: Zwischen lstat und unlink bzw. rmdir bleibt ein Zeitfenster im Mikrosekundenbereich (keine
 * Deskriptor-Systemaufrufe in Node.js); eine davor abgeschlossene Ersetzung wird erkannt.
 */
import { closeSync, constants, fstatSync, lstatSync, mkdtempSync, openSync, readdirSync, rmdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';

const ORDNER_LESEN = constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW;
const ident = (s) => `${s.dev}:${s.ino}`;
const lst = (p) => {
  try { return lstatSync(p, { bigint: true }); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
};

export function anlegen(praefix) {
  const o = { p: mkdtempSync(join(tmpdir(), praefix)), fd: null, id: null, inventar: null };
  o.fd = openSync(o.p, ORDNER_LESEN);
  o.id = ident(fstatSync(o.fd, { bigint: true }));
  return o;
}

export function erfassen(o) {
  if (o.inventar) return;
  const liste = [];
  const lauf = (d) => {
    for (const n of readdirSync(d).sort()) {
      const p = join(d, n);
      const s = lstatSync(p, { bigint: true });
      liste.push({ p, ordner: s.isDirectory(), id: ident(s), groesse: s.size });
      if (s.isDirectory()) lauf(p);
    }
  };
  try { lauf(o.p); o.inventar = liste; } catch (e) { o.inventarFehler = e.message; }
}

export function entfernen(o) {
  const probleme = [];
  try {
    const wurzel = lst(o.p);
    if (!wurzel) return probleme;
    if (o.id === null || ident(wurzel) !== o.id) { probleme.push(`${o.p} ausgetauscht oder nicht als eigener nachweisbar, nicht angetastet`); return probleme; }
    if (!o.inventar) { probleme.push(`kein Bestand erfasst${o.inventarFehler ? ` (${o.inventarFehler})` : ''}, nicht angetastet`); return probleme; }
    const bewahrt = [];
    for (const e of [...o.inventar].reverse()) {
      try {
        const s = lst(e.p);
        if (!s) continue;
        if (ident(s) !== e.id || s.isDirectory() !== e.ordner || (!e.ordner && s.size !== e.groesse)) {
          bewahrt.push(e.p); probleme.push(`${e.p}: ausgetauscht oder verändert, nicht entfernt`); continue;
        }
        if (e.ordner) {
          if (bewahrt.some((b) => b.startsWith(e.p + sep))) { bewahrt.push(e.p); continue; }
          rmdirSync(e.p);
        } else unlinkSync(e.p);
      } catch (r) {
        bewahrt.push(e.p);
        probleme.push(`${e.p}: ${r.code === 'ENOTEMPTY' || r.code === 'EEXIST' ? 'enthält nicht erfasste Einträge, nicht entfernt' : r.message}`);
      }
    }
    if (!bewahrt.length) {
      try { rmdirSync(o.p); } catch (r) {
        probleme.push(`${o.p}: ${r.code === 'ENOTEMPTY' || r.code === 'EEXIST' ? 'enthält nicht erfasste Einträge, nicht entfernt' : r.message}`);
      }
    }
  } catch (r) {
    probleme.push(`Bereinigung abgebrochen: ${r.message}`);
  } finally {
    if (o.fd !== null) {
      const fd = o.fd;
      o.fd = null;
      try { closeSync(fd); } catch (r) { probleme.push(`Deskriptor nicht geschlossen: ${r.message}`); }
    }
  }
  return probleme;
}

/** Einheitliche Meldung für die Ausgabe der Skripte. */
export const meldung = (o, probleme) => `Arbeitsordner ${o.p} nicht vollständig entfernt (zur Sichtung erhalten): ${probleme.join('; ')}`;
