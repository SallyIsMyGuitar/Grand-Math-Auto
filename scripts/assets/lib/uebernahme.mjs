/**
 * Sichere Zielübernahme der Asset-Erzeugung (GRAFIK-N02, überarbeitet GRAFIK-04.1.9).
 *
 * uebernehmen(quelle, ziel, dateien, stoerung?) kopiert die relativen Pfade aus dem Arbeitsordner ins Ziel:
 * - Zielkonflikte (Verzeichnis an einem Dateipfad, Datei an einem Ordnerpfad) werden vor jeder Änderung geprüft.
 * - Vorhandene Zieldateien werden zuerst in eine eigene Sicherung kopiert.
 * - Jede Datei wird über eine exklusiv angelegte, eindeutig benannte temporäre Datei (COPYFILE_EXCL) und rename
 *   geschrieben. Bereinigt werden nur selbst angelegte temporäre Dateien; fremde Dateien und Verzeichnisse – auch
 *   solche mit Namen auf .gma-neu – bleiben unberührt.
 * - Bei einem Fehler: Bereinigung und Rücksicherung laufen unabhängig voneinander; jeder Wiederherstellungsschritt
 *   wird einzeln versucht. Nur wenn alles wiederhergestellt ist, wird die Sicherung entfernt und Erfolg gemeldet;
 *   sonst bleibt sie erhalten und ihr Pfad steht in der Fehlermeldung.
 * stoerung (nur für Tests, nicht über den CLI-Einstieg erreichbar): { nachDateien, nachKopie(tmp), bereinigung(tmp),
 * ruecksicherung(datei) }
 * – Funktionen, die zur Fehlerprovokation an der jeweiligen Stelle werfen dürfen.
 */
import { constants, copyFileSync, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, rmdirSync, statSync } from 'node:fs';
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

export function uebernehmen(quelle, ziel, dateien, stoerung = {}) {
  const konflikte = zielKonflikte(ziel, dateien);
  if (konflikte.length) throw new Error(`Zielkonflikt, keine Übernahme, Ziel ${ziel} unverändert: ${konflikte.join('; ')}`);
  const sicherung = mkdtempSync(join(tmpdir(), 'gma-sicherung-'));
  const kennung = `${process.pid}-${randomBytes(6).toString('hex')}`;
  const gesichert = [], angelegt = [], ordner = [], temporaer = new Set();
  let fertig = 0;
  try {
    for (const f of dateien) {
      if (stoerung.nachDateien !== undefined && fertig >= stoerung.nachDateien) {
        throw new Error(`kontrollierter Testabbruch nach ${stoerung.nachDateien} übernommenen Dateien`);
      }
      const p = join(ziel, f);
      const fehlend = [];
      for (let d = dirname(p); !existsSync(d); d = dirname(d)) fehlend.push(d);
      for (const d of fehlend.reverse()) { mkdirSync(d); ordner.push(d); }
      if (existsSync(p)) {
        mkdirSync(dirname(join(sicherung, f)), { recursive: true });
        copyFileSync(p, join(sicherung, f), constants.COPYFILE_EXCL);
        gesichert.push(f);
      } else angelegt.push(f);
      const tmp = `${p}.gma-neu-${kennung}`;
      copyFileSync(join(quelle, f), tmp, constants.COPYFILE_EXCL); // exklusiv: scheitert, statt Fremdes zu überschreiben
      temporaer.add(tmp);
      stoerung.nachKopie?.(tmp);
      renameSync(tmp, p);
      temporaer.delete(tmp);
      fertig++;
    }
  } catch (e) {
    const probleme = [];
    // Bereinigung nur eigener temporärer Dateien; Fehler hier verhindern die Rücksicherung nicht
    for (const tmp of temporaer) {
      try { stoerung.bereinigung?.(tmp); rmSync(tmp, { force: true }); } catch (b) { probleme.push(`Bereinigung ${tmp}: ${b.message}`); }
    }
    let zurueck = 0, entfernt = 0;
    for (const f of gesichert) {
      try { stoerung.ruecksicherung?.(f); copyFileSync(join(sicherung, f), join(ziel, f)); zurueck++; } catch (r) { probleme.push(`Rücksicherung ${f}: ${r.message}`); }
    }
    for (const f of angelegt) {
      try { rmSync(join(ziel, f), { force: true }); entfernt++; } catch (r) { probleme.push(`Entfernen ${f}: ${r.message}`); }
    }
    for (const d of ordner.reverse()) { try { rmdirSync(d); } catch { /* nicht leer: Fremdinhalt bleibt */ } }
    const rueck = probleme.filter((x) => !x.startsWith('Bereinigung'));
    if (rueck.length) {
      throw new Error(`Übernahme fehlgeschlagen (${e.message}); Rücksicherung UNVOLLSTÄNDIG (${rueck.length} Fehler: ${rueck.join('; ')}). Sicherung erhalten: ${sicherung}`);
    }
    rmSync(sicherung, { recursive: true, force: true });
    const hinweis = probleme.length ? `; Bereinigungsfehler: ${probleme.join('; ')}` : '';
    throw new Error(`Übernahme fehlgeschlagen (${e.message}); Zielbestand ${ziel} wiederhergestellt (${zurueck} Dateien zurückgeschrieben, ${entfernt} neue entfernt)${hinweis}.`);
  }
  rmSync(sicherung, { recursive: true, force: true });
  return dateien.length;
}
