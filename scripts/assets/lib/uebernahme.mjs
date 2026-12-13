/**
 * Sichere Zielübernahme der Asset-Erzeugung (GRAFIK-N02, überarbeitet GRAFIK-04.1.9 und GRAFIK-04.1.11).
 *
 * uebernehmen(quelle, ziel, dateien, stoerung?) kopiert die relativen Pfade aus dem Arbeitsordner ins Ziel:
 * - Zielkonflikte (Verzeichnis an einem Dateipfad, Datei an einem Ordnerpfad) werden vor jeder Änderung geprüft.
 * - Vorhandene Zieldateien werden zuerst in eine eigene Sicherung kopiert; ihr Dateizustand (Gerät, Inode, ctime)
 *   wird festgehalten.
 * - Jede Datei wird über eine exklusiv angelegte, eindeutig benannte temporäre Datei (COPYFILE_EXCL) geschrieben.
 *   Neue Zieldateien werden mit link() exklusiv angelegt (scheitert, wenn ein konkurrierender Schreiber die Datei
 *   inzwischen angelegt hat); vorhandene werden nur ersetzt, wenn sie seit der Sicherung unverändert sind.
 * - Eigentümerschaft: Nach jeder Installation wird der Zustand der eigenen Datei festgehalten. Die Rücksicherung
 *   fasst ausschließlich Dateien an, die nachweislich noch die eigene Fassung sind. Fremde oder zwischenzeitlich
 *   veränderte Dateien werden weder gelöscht noch überschrieben; das wird als unvollständige Wiederherstellung
 *   gemeldet. Bereinigt werden nur selbst angelegte temporäre Dateien.
 * - Selbst angelegte Verzeichnisse werden entfernt; scheitert das (z. B. fremder Inhalt), ist die Wiederherstellung
 *   unvollständig – der Fehler wird nicht verschluckt.
 * - Nur wenn alles wiederhergestellt ist, wird die Sicherung entfernt; sonst bleibt sie erhalten und ihr Pfad steht
 *   in der Fehlermeldung (Fehlerstatus über die geworfene Ausnahme, Exit-Code 1 im CLI).
 * Grenze: Zwischen Zustandsprüfung und rename/unlink bleibt ein kurzes Zeitfenster (keine Dateisperren in Node.js);
 * konkurrierende Schreiber sind im Projekt nicht vorgesehen, werden aber in allen prüfbaren Fällen erkannt.
 * stoerung (nur für Tests, nicht über den CLI-Einstieg erreichbar): { nachDateien, nachKopie(tmp, datei),
 * bereinigung(tmp), ruecksicherung(datei) } – Funktionen, die zur Fehlerprovokation an der jeweiligen Stelle werfen
 * oder einen konkurrierenden Schreiber nachbilden dürfen.
 */
import { constants, copyFileSync, existsSync, linkSync, lstatSync, mkdirSync, mkdtempSync, renameSync, rmSync, rmdirSync, statSync, unlinkSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join, sep } from 'node:path';

export function zielKonflikte(ziel, dateien) {
  const k = [];
  if (existsSync(ziel) && !statSync(ziel).isDirectory()) k.push(`${ziel} ist eine Datei, erwartet Verzeichnis`);
  for (const f of dateien) {
    const p = join(ziel, f);
    if (existsSync(p) && statSync(p).isDirectory()) k.push(`${p} ist ein Verzeichnis`);
    const teile = f.split(sep);
    for (let i = 1; i < teile.length; i++) {
      const d = join(ziel, ...teile.slice(0, i));
      if (existsSync(d) && !statSync(d).isDirectory()) k.push(`${d} ist eine Datei, erwartet Verzeichnis`);
    }
  }
  return [...new Set(k)];
}

/** Dateizustand für den Eigentümerschaftsvergleich; null, wenn nichts am Pfad liegt. */
function zustand(p) {
  try {
    const s = lstatSync(p, { bigint: true });
    return `${s.dev}:${s.ino}:${s.ctimeNs}:${s.size}:${s.isFile() ? 'f' : 'x'}`;
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

export function uebernehmen(quelle, ziel, dateien, stoerung = {}) {
  const konflikte = zielKonflikte(ziel, dateien);
  if (konflikte.length) throw new Error(`Zielkonflikt, keine Übernahme, Ziel ${ziel} unverändert: ${konflikte.join('; ')}`);
  const sicherung = mkdtempSync(join(tmpdir(), 'gma-sicherung-'));
  const kennung = `${process.pid}-${randomBytes(6).toString('hex')}`;
  const eigene = []; // { f, war: Zustand vor der Übernahme oder null, ist: Zustand der eigenen Fassung }
  const ordner = [], temporaer = new Set();
  try {
    for (const f of dateien) {
      if (stoerung.nachDateien !== undefined && eigene.length >= stoerung.nachDateien) {
        throw new Error(`kontrollierter Testabbruch nach ${stoerung.nachDateien} übernommenen Dateien`);
      }
      const p = join(ziel, f);
      const fehlend = [];
      for (let d = dirname(p); !existsSync(d); d = dirname(d)) fehlend.push(d);
      for (const d of fehlend.reverse()) { mkdirSync(d); ordner.push(d); }
      const war = zustand(p);
      if (war) {
        mkdirSync(dirname(join(sicherung, f)), { recursive: true });
        copyFileSync(p, join(sicherung, f), constants.COPYFILE_EXCL);
      }
      const tmp = `${p}.gma-neu-${kennung}`;
      copyFileSync(join(quelle, f), tmp, constants.COPYFILE_EXCL); // exklusiv: scheitert, statt Fremdes zu überschreiben
      temporaer.add(tmp);
      stoerung.nachKopie?.(tmp, f);
      if (war === null) {
        try { linkSync(tmp, p); } catch (e) {
          throw new Error(e.code === 'EEXIST' ? `konkurrierender Schreiber: ${p} wurde während der Übernahme angelegt` : e.message);
        }
        unlinkSync(tmp);
      } else {
        if (zustand(p) !== war) throw new Error(`konkurrierender Schreiber: ${p} wurde seit der Sicherung verändert`);
        renameSync(tmp, p);
      }
      temporaer.delete(tmp);
      eigene.push({ f, war, ist: zustand(p) });
    }
  } catch (e) {
    const probleme = [], hinweise = [];
    // Bereinigung nur eigener temporärer Dateien; Fehler hier verhindern die Rücksicherung nicht
    for (const tmp of temporaer) {
      try { stoerung.bereinigung?.(tmp); rmSync(tmp, { force: true }); } catch (b) { hinweise.push(`Bereinigung ${tmp}: ${b.message}`); }
    }
    let zurueck = 0, entfernt = 0;
    for (const { f, war, ist } of eigene.reverse()) {
      const p = join(ziel, f);
      try {
        if (zustand(p) !== ist) { probleme.push(`${f}: zwischenzeitlich fremd verändert, nicht angetastet`); continue; }
        if (war === null) { unlinkSync(p); entfernt++; continue; }
        stoerung.ruecksicherung?.(f);
        const tmp = `${p}.gma-alt-${kennung}`;
        copyFileSync(join(sicherung, f), tmp, constants.COPYFILE_EXCL);
        try {
          if (zustand(p) !== ist) throw new Error('zwischenzeitlich fremd verändert, nicht angetastet');
          renameSync(tmp, p);
        } catch (r) { rmSync(tmp, { force: true }); throw r; }
        zurueck++;
      } catch (r) { probleme.push(`Rücksicherung ${f}: ${r.message}`); }
    }
    for (const d of ordner.reverse()) {
      try { rmdirSync(d); } catch (r) {
        probleme.push(`Verzeichnis ${d}: ${r.code === 'ENOTEMPTY' || r.code === 'EEXIST' ? 'enthält fremden Inhalt, nicht entfernt' : r.message}`);
      }
    }
    if (probleme.length) {
      const extra = hinweise.length ? `; Bereinigungsfehler: ${hinweise.join('; ')}` : '';
      throw new Error(`Übernahme fehlgeschlagen (${e.message}); Rücksicherung UNVOLLSTÄNDIG (${probleme.length} Fehler: ${probleme.join('; ')}${extra}). Sicherung erhalten: ${sicherung}`);
    }
    rmSync(sicherung, { recursive: true, force: true });
    const hinweis = hinweise.length ? `; Bereinigungsfehler: ${hinweise.join('; ')}` : '';
    throw new Error(`Übernahme fehlgeschlagen (${e.message}); Zielbestand ${ziel} wiederhergestellt (${zurueck} Dateien zurückgeschrieben, ${entfernt} neue entfernt)${hinweis}.`);
  }
  rmSync(sicherung, { recursive: true, force: true });
  return dateien.length;
}
