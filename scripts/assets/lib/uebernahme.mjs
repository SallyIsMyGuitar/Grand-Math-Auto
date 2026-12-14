/**
 * Transaktionale Zielübernahme der Asset-Erzeugung (GRAFIK-N02; Neufassung GRAFIK-04.1.12).
 *
 * uebernehmen(quelle, ziel, dateien, stoerung?) überträgt die relativen Pfade aus dem Arbeitsordner ins Ziel.
 *
 * Architektur (Staging, exklusive Übernahme, Transaktionsprotokoll):
 * 0. Vorprüfung ohne jede Änderung: relative Pfade ohne „..“, Quellen sind reguläre Dateien; im Ziel darf weder
 *    ein Pfadbestandteil noch eine Zieldatei ein Symlink sein (Ablehnung vor der Übernahme), keine Datei-/Ordner-
 *    konflikte. Von jeder vorhandenen Zieldatei werden Identität (Gerät, Inode) und SHA-256 festgehalten.
 * 1. Sperre: ziel/.gma-uebernahme.lock wird exklusiv angelegt (O_EXCL). Zwei koordinierte Übernahmen schließen
 *    sich damit aus; eine vorhandene Sperre bricht ohne Änderung ab.
 * 2. Transaktionsordner ziel/.gma-uebernahme-XXXXXX (dasselbe Dateisystem wie das Ziel) mit neu/ (Staging),
 *    alt/ (Sicherung), quarantaene/ und protokoll.jsonl. Alle neuen Dateien werden zuerst vollständig nach neu/
 *    kopiert. Die Staging-Datei bleibt bis zum Ende verlinkt: Ihr Inode kann deshalb von keiner anderen Datei
 *    belegt werden, und (Gerät, Inode) ist zusammen mit dem SHA-256 der Quelle ein belastbarer Eigentumsnachweis
 *    (ein nachträgliches lstat allein genügt nicht, weil es nicht unterscheidet, wer die Datei angelegt hat).
 * 3. Je Datei, jeder erfolgreiche Schritt wird sofort im Speicher und danach im Protokoll (fsync) erfasst, bevor
 *    der nächste fehleranfällige Schritt beginnt:
 *    - fehlende Ordner: mkdir (nicht rekursiv); der Ordner wird sofort erfasst, danach geöffnet. Der offene
 *      Deskriptor hält den Inode fest, sodass ein ausgetauschter Ordner sicher erkannt wird.
 *    - vorhandene Zieldatei: rename in die Sicherung alt/ (verschiebt die Datei selbst, keine Kopie). In der
 *      privaten Sicherung wird geprüft, ob sie noch der Vorprüfung entspricht; sonst Abbruch (konkurrierender
 *      Schreiber), und die Rücksicherung stellt genau die vorgefundene Fassung wieder her.
 *    - Installation: link(neu/f, ziel/f). link legt exklusiv an und überschreibt nie (EEXIST = fremder Schreiber).
 *      Es gibt keinen Folgeschritt mehr, der nach einer gelungenen Installation scheitern könnte, ohne dass die
 *      Installation bereits erfasst ist.
 * 4. Rücksicherung in umgekehrter Reihenfolge, ohne fremde Daten zu überschreiben oder zu löschen:
 *    - installierte Datei: rename(ziel/f → quarantaene/) nimmt atomar, was dort liegt. Nur wenn Identität UND
 *      Inhalt der eigenen Fassung entsprechen, bleibt sie in der Quarantäne; eine fremde Fassung wird exklusiv
 *      (link bzw. symlink, nie überschreibend) zurückgelegt und als unvollständige Wiederherstellung gemeldet.
 *    - gesicherte Datei: exklusiv zurück (link für Dateien, symlink für Symlinks). Belegt inzwischen eine fremde
 *      Datei den Pfad, bleibt diese unangetastet und die Sicherung erhalten.
 *    - eigener Ordner: nur entfernen, wenn er nach Identität (offener Deskriptor) noch der eigene ist; rmdir
 *      entfernt ausschließlich leere Ordner. Ausgetauschte oder nicht leere Ordner bleiben und werden gemeldet.
 *    Vollständig → Transaktionsordner entfernt, Meldung „wiederhergestellt“. Unvollständig → Transaktionsordner
 *    mit Sicherung und Protokoll bleibt erhalten; Fehlerstatus (Ausnahme, im CLI Exit-Code 1) nennt seinen Pfad.
 * 5. Fehlerbehandlung (GRAFIK-04.1.13): Scheitert die Initialisierung einer bereits angelegten Sperre (fstat,
 *    Schreiben der Kennung), wird sie kontrolliert abgeschlossen: entfernt, wenn sie über den offenen Deskriptor
 *    als eigene nachgewiesen ist, sonst belassen und gemeldet. Journalfehler im Fehlerpfad verhindern weder die
 *    Bereinigung noch die Diagnose; die Meldung nennt ursprünglichen Fehler, Rücksicherungsfehler, Journalfehler
 *    und den tatsächlichen Sicherungspfad. Die Bereinigung sichert jeden Schritt einzeln ab (Protokoll schließen,
 *    Transaktionsordner, Sperre, Sperrdeskriptor, eigene Ordner), ein Fehler überspringt keinen Folgeschritt.
 *
 * Grenzen (das Dateisystem gewährleistet nicht mehr; ausdrücklich keine weitergehende Garantie):
 * - Node.js bietet weder Dateisperren noch renameat2/openat. Zwischen einer Prüfung und dem folgenden
 *   Systemaufruf bleibt ein Zeitfenster im Mikrosekundenbereich. Die Architektur hält diese Fenster so, dass
 *   kein Dateiinhalt verloren gehen kann: Dateien werden nur exklusiv angelegt (link/symlink) oder in private
 *   Ordner verschoben, nie überschrieben oder ungeprüft gelöscht. Im Restfenster vor rmdir könnte allenfalls ein
 *   in diesem Augenblick an die Stelle eines eigenen leeren Ordners gesetzter, ebenfalls leerer fremder Ordner
 *   entfernt werden.
 * - Ein Schreiber, der einen Deskriptor auf eine Datei offen hält, kann sie unabhängig von ihrem Namen ändern;
 *   das ist nicht erkennbar.
 * - Wird ein Pfadbestandteil während der Übernahme durch einen Symlink ersetzt, folgen die Systemaufrufe ihm
 *   (kein openat); die Vorprüfung lehnt nur zum Zeitpunkt der Prüfung vorhandene Symlinks ab.
 * - Die Sperre koordiniert nur Übernahmen dieses Skripts, keine fremden Programme. Nach einem Absturz bleibt
 *   sie mit dem Transaktionsordner liegen und muss nach Sichtung von Hand entfernt werden.
 * - Ziel und Transaktionsordner müssen auf demselben Dateisystem liegen (sonst EXDEV, dann Abbruch).
 * Konkurrierende Schreiber sind im Projekt nicht vorgesehen; die Übernahme erkennt sie in den geprüften Fällen.
 *
 * stoerung (nur für Tests, nicht über den CLI-Einstieg erreichbar):
 *   nachDateien: Abbruch, sobald so viele Dateien installiert sind.
 *   punkt(name, info): wird an jedem benannten Punkt aufgerufen und darf werfen (Fehlersimulation) oder als
 *   konkurrierender Schreiber Dateien ändern. Namen: vor-ordner, nach-ordner, vor-sichern, nach-sichern,
 *   vor-installieren, nach-installieren, vor-abschluss, rueck-vor-entfernen, rueck-nach-entfernen,
 *   rueck-vor-wiederherstellen, rueck-vor-ordner, aufraeumen. info: { f, p, ziel, tx }.
 */
import { constants, closeSync, copyFileSync, existsSync, fstatSync, fsyncSync, linkSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, readlinkSync, readdirSync, renameSync, rmSync, rmdirSync, symlinkSync, unlinkSync, writeSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { dirname, isAbsolute, join, normalize, sep } from 'node:path';

export const SPERRE = '.gma-uebernahme.lock';
export const TX_PRAEFIX = '.gma-uebernahme-';

const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const ident = (s) => `${s.dev}:${s.ino}`;
function lst(p) {
  try { return lstatSync(p, { bigint: true }); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}

/** Vorprüfung ohne Änderung: Konflikte und Symlinks im Ziel. Liefert die Liste der Befunde. */
export function zielKonflikte(ziel, dateien) {
  const k = [];
  const z = lst(ziel);
  if (z?.isSymbolicLink()) k.push(`${ziel} ist ein Symlink (abgelehnt)`);
  else if (z && !z.isDirectory()) k.push(`${ziel} ist eine Datei, erwartet Verzeichnis`);
  for (const f of dateien) {
    if (isAbsolute(f) || normalize(f).split(sep).includes('..')) { k.push(`${f}: unzulässiger Pfad`); continue; }
    const teile = f.split(sep);
    for (let i = 1; i < teile.length; i++) {
      const d = join(ziel, ...teile.slice(0, i));
      const s = lst(d);
      if (s?.isSymbolicLink()) k.push(`${d} ist ein Symlink (abgelehnt)`);
      else if (s && !s.isDirectory()) k.push(`${d} ist eine Datei, erwartet Verzeichnis`);
    }
    const p = join(ziel, f);
    const s = lst(p);
    if (s?.isSymbolicLink()) k.push(`${p} ist ein Symlink (abgelehnt)`);
    else if (s?.isDirectory()) k.push(`${p} ist ein Verzeichnis`);
    else if (s && !s.isFile()) k.push(`${p} ist keine reguläre Datei`);
  }
  return [...new Set(k)];
}

export function uebernehmen(quelle, ziel, dateien, stoerung = {}) {
  const punkt = (name, info = {}) => stoerung.punkt?.(name, { ziel, ...info });
  // 0. Vorprüfung
  for (const f of dateien) {
    const s = lst(join(quelle, f));
    if (!s?.isFile()) throw new Error(`Quelle ${join(quelle, f)} ist keine reguläre Datei; keine Übernahme, Ziel ${ziel} unverändert.`);
  }
  const konflikte = zielKonflikte(ziel, dateien);
  if (konflikte.length) throw new Error(`Zielkonflikt, keine Übernahme, Ziel ${ziel} unverändert: ${konflikte.join('; ')}`);
  const vorgefunden = new Map(); // f -> { id, hash }
  for (const f of dateien) {
    const s = lst(join(ziel, f));
    if (s) vorgefunden.set(f, { id: ident(s), hash: sha(join(ziel, f)) });
  }

  const ordner = []; // { d, fd, id } – selbst angelegt, in Anlagereihenfolge
  const schritte = []; // { art: 'gesichert' | 'installiert', f }
  const offeneFd = [];
  const zielOrdner = (d) => {
    const fehlend = [];
    for (let x = d; !lst(x); x = dirname(x)) fehlend.push(x);
    for (const x of fehlend.reverse()) {
      punkt('vor-ordner', { p: x });
      try { mkdirSync(x); } catch (e) { if (e.code === 'EEXIST') continue; throw e; } // fremd angelegt: nicht unser Ordner
      const o = { d: x, fd: null, id: null };
      ordner.push(o); // sofort erfasst, noch vor dem Öffnen
      o.fd = openSync(x, 'r');
      offeneFd.push(o.fd);
      o.id = ident(fstatSync(o.fd, { bigint: true }));
      protokoll({ schritt: 'ordner', d: x, id: o.id });
      punkt('nach-ordner', { p: x });
    }
  };

  // 1. Sperre (Zielordner bei Bedarf anlegen)
  let tx = null, protoFd = null, sperrFd = null;
  const protokoll = (eintrag) => {
    if (protoFd === null) return;
    writeSync(protoFd, `${JSON.stringify({ zeit: new Date().toISOString(), ...eintrag })}\n`);
    fsyncSync(protoFd);
  };
  zielOrdner(ziel);
  const sperre = join(ziel, SPERRE);
  try {
    sperrFd = openSync(sperre, 'wx');
  } catch (e) {
    if (e.code === 'EEXIST') {
      aufgebenOrdner();
      throw new Error(`Übernahme gesperrt: ${sperre} existiert (andere Übernahme aktiv oder abgebrochen; nach Sichtung des Transaktionsordners entfernen). Ziel ${ziel} unverändert.`);
    }
    throw e;
  }
  // Die Sperre existiert ab hier: Jeder Fehler der Initialisierung führt zu einem kontrollierten Abschluss
  // (GRAFIK-04.1.13). Entfernt wird sie nur, wenn sie über den offenen Deskriptor als eigene nachgewiesen ist.
  let sperrId = null;
  try {
    sperrId = ident(fstatSync(sperrFd, { bigint: true }));
    writeSync(sperrFd, `${process.pid}-${randomBytes(6).toString('hex')}\n`);
  } catch (e) {
    const h = sperreFreigeben();
    aufgebenOrdner();
    throw new Error(`Sperre ${sperre} konnte nicht initialisiert werden (${e.message}); keine Übernahme, Ziel ${ziel} unverändert${h.length ? `; ${h.join('; ')}` : `; Sperre entfernt`}.`);
  }

  const neu = new Map(); // f -> { id, hash } der Staging-Datei
  try {
    // 2. Transaktionsordner und Staging
    tx = mkdtempSync(join(ziel, TX_PRAEFIX));
    for (const u of ['neu', 'alt', 'quarantaene']) mkdirSync(join(tx, u));
    protoFd = openSync(join(tx, 'protokoll.jsonl'), 'wx');
    protokoll({ schritt: 'beginn', ziel, dateien: dateien.length });
    for (const f of dateien) {
      const s = join(tx, 'neu', f);
      mkdirSync(dirname(s), { recursive: true });
      copyFileSync(join(quelle, f), s, constants.COPYFILE_EXCL);
      neu.set(f, { id: ident(lstatSync(s, { bigint: true })), hash: sha(s) });
    }
    protokoll({ schritt: 'staging', dateien: dateien.length });

    // 3. Übernahme
    let installiert = 0;
    for (const f of dateien) {
      if (stoerung.nachDateien !== undefined && installiert >= stoerung.nachDateien) {
        throw new Error(`kontrollierter Testabbruch nach ${stoerung.nachDateien} übernommenen Dateien`);
      }
      const p = join(ziel, f);
      zielOrdner(dirname(p));
      if (vorgefunden.has(f) || lst(p)) {
        punkt('vor-sichern', { f, p, tx });
        const a = join(tx, 'alt', f);
        mkdirSync(dirname(a), { recursive: true });
        try { renameSync(p, a); } catch (e) {
          if (e.code === 'ENOENT') throw new Error(`konkurrierender Schreiber: ${p} wurde seit der Prüfung entfernt`);
          throw e;
        }
        schritte.push({ art: 'gesichert', f }); // sofort erfasst
        protokoll({ schritt: 'gesichert', f });
        const v = vorgefunden.get(f), s = lstatSync(a, { bigint: true });
        if (!v) throw new Error(`konkurrierender Schreiber: ${p} wurde während der Übernahme angelegt`);
        if (!s.isFile() || ident(s) !== v.id || sha(a) !== v.hash) {
          throw new Error(`konkurrierender Schreiber: ${p} wurde seit der Prüfung verändert`);
        }
        punkt('nach-sichern', { f, p, tx });
      }
      punkt('vor-installieren', { f, p, tx });
      try { linkSync(join(tx, 'neu', f), p); } catch (e) {
        throw new Error(e.code === 'EEXIST' ? `konkurrierender Schreiber: ${p} wurde während der Übernahme angelegt` : e.message);
      }
      schritte.push({ art: 'installiert', f }); // sofort erfasst, vor jedem weiteren Schritt
      installiert++;
      protokoll({ schritt: 'installiert', f });
      punkt('nach-installieren', { f, p, tx });
    }
    punkt('vor-abschluss', { tx });
    protokoll({ schritt: 'abgeschlossen' });
  } catch (e) {
    let ergebnis;
    try { ergebnis = ruecksichern(); } catch (r) {
      // Unerwarteter Fehler der Rücksicherung selbst: nichts ist nachgewiesen, Sicherung bleibt
      ergebnis = { probleme: [`Rücksicherung abgebrochen: ${r.message}`], zurueck: 0, entfernt: 0 };
    }
    const { probleme, zurueck, entfernt } = ergebnis;
    if (!tx && !probleme.length) {
      // Abbruch vor dem Staging: keine Zieldatei wurde angefasst
      const h = schliessen(true);
      throw new Error(`Übernahme fehlgeschlagen vor dem Staging (${e.message}); Ziel ${ziel} unverändert${h.length ? `; Bereinigungsfehler: ${h.join('; ')}` : ''}.`);
    }
    if (probleme.length) {
      // Journalfehler dürfen weder Bereinigung noch Diagnose verhindern (GRAFIK-04.1.13)
      const journal = [];
      try { protokoll({ schritt: 'rueck-unvollstaendig', probleme }); } catch (j) { journal.push(`Protokoll nicht fortgeschrieben: ${j.message}`); }
      const h = schliessen(false);
      throw new Error(`Übernahme fehlgeschlagen (${e.message}); Rücksicherung UNVOLLSTÄNDIG (${probleme.length} Fehler: ${probleme.join('; ')})${journal.length ? `; Journalfehler: ${journal.join('; ')}` : ''}${h.length ? `; Bereinigungsfehler: ${h.join('; ')}` : ''}. Sicherung erhalten: ${tx ?? '(kein Transaktionsordner)'}`);
    }
    const h = schliessen(true);
    throw new Error(`Übernahme fehlgeschlagen (${e.message}); Zielbestand ${ziel} wiederhergestellt (${zurueck} Dateien zurückgeschrieben, ${entfernt} neue entfernt)${h.length ? `; Bereinigungsfehler: ${h.join('; ')}` : ''}.`);
  }
  const h = schliessen(true);
  if (h.length) throw new Error(`Übernahme ins Ziel ${ziel} abgeschlossen, Bereinigung unvollständig: ${h.join('; ')}`);
  return dateien.length;

  // ---- Hilfsfunktionen (Zugriff auf den Transaktionszustand) ----
  function zuruecklegen(q, p) {
    // fremde Fassung aus der Quarantäne exklusiv an ihren Pfad zurück; scheitert statt zu überschreiben
    const s = lstatSync(q);
    if (s.isSymbolicLink()) symlinkSync(readlinkSync(q), p);
    else if (s.isDirectory()) { if (existsSync(p)) throw Object.assign(new Error('Pfad belegt'), { code: 'EEXIST' }); renameSync(q, p); return; }
    else linkSync(q, p);
    unlinkSync(q);
  }

  function ruecksichern() {
    const probleme = [];
    let zurueck = 0, entfernt = 0, n = 0;
    const fremdBelegt = new Set();
    for (const { art, f } of [...schritte].reverse()) {
      const p = join(ziel, f);
      try {
        if (art === 'installiert') {
          punkt('rueck-vor-entfernen', { f, p, tx });
          const q = join(tx, 'quarantaene', String(n++));
          try { renameSync(p, q); } catch (r) {
            if (r.code === 'ENOENT') continue; // fremd entfernt: nichts zu entfernen
            throw r;
          }
          punkt('rueck-nach-entfernen', { f, p, q, tx });
          const s = lstatSync(q, { bigint: true }), soll = neu.get(f);
          if (s.isFile() && ident(s) === soll.id && sha(q) === soll.hash) {
            if (!vorgefunden.has(f)) entfernt++;
            continue; // eigene Fassung bleibt in der Quarantäne (wird mit dem Transaktionsordner entfernt)
          }
          zuruecklegen(q, p);
          fremdBelegt.add(f);
          probleme.push(`${f}: zwischenzeitlich fremd verändert, nicht angetastet`);
        } else {
          if (fremdBelegt.has(f)) { probleme.push(`Rücksicherung ${f}: Pfad fremd belegt, Original in der Sicherung`); continue; }
          punkt('rueck-vor-wiederherstellen', { f, p, tx });
          const a = join(tx, 'alt', f);
          try {
            const s = lstatSync(a);
            if (s.isSymbolicLink()) symlinkSync(readlinkSync(a), p); else linkSync(a, p);
          } catch (r) {
            throw new Error(r.code === 'EEXIST' ? 'Pfad zwischenzeitlich fremd belegt, nicht überschrieben' : r.message);
          }
          zurueck++;
        }
      } catch (r) { probleme.push(`Rücksicherung ${f}: ${r.message}`); }
    }
    const zurueckgestellt = (d) => d === ziel || ziel.startsWith(d + sep); // enthält Sperre/Transaktionsordner
    for (const o of [...ordner].reverse()) {
      try {
        punkt('rueck-vor-ordner', { p: o.d, tx });
        const s = lst(o.d);
        if (!s) continue; // fremd entfernt
        if (!o.id || ident(s) !== o.id) { probleme.push(`Verzeichnis ${o.d}: ausgetauscht oder nicht als eigenes nachweisbar, nicht entfernt`); continue; }
        const eintraege = readdirSync(o.d).map((x) => join(o.d, x)).filter((x) => x !== tx && x !== sperre);
        const eigeneKinder = eintraege.filter((x) => ordner.some((u) => u.d === x));
        if (eintraege.length > eigeneKinder.length) { probleme.push(`Verzeichnis ${o.d}: enthält fremden Inhalt, nicht entfernt`); continue; }
        if (eigeneKinder.some((x) => !ordner.find((u) => u.d === x).entfernen)) continue; // eigener Unterordner blieb (bereits gemeldet)
        if (zurueckgestellt(o.d)) { o.entfernen = true; continue; } // erst nach Sperre und Transaktionsordner
        rmdirSync(o.d); // entfernt nur leere Ordner
      } catch (r) {
        probleme.push(`Verzeichnis ${o.d}: ${r.code === 'ENOTEMPTY' || r.code === 'EEXIST' ? 'enthält fremden Inhalt, nicht entfernt' : r.message}`);
      }
    }
    return { probleme, zurueck, entfernt };
  }

  /**
   * Sperre nur entfernen, wenn sie über den noch offenen Deskriptor als eigene nachgewiesen ist (der Inode kann
   * nicht neu vergeben werden, solange er offen ist), danach den Deskriptor schließen. Liefert Hinweise.
   */
  function sperreFreigeben() {
    const hinweise = [];
    if (sperrFd === null) return hinweise;
    try {
      const s = lst(sperre);
      if (s && sperrId !== null && ident(s) === sperrId) unlinkSync(sperre);
      else if (s && sperrId === null) hinweise.push(`Sperre ${sperre} nicht als eigene nachweisbar, nicht entfernt (nach Sichtung von Hand entfernen)`);
      else if (s) hinweise.push(`Sperre ${sperre} ist nicht mehr die eigene, nicht entfernt`);
    } catch (r) { hinweise.push(`Sperre ${sperre} nicht entfernt: ${r.message}`); }
    const fd = sperrFd;
    sperrFd = null;
    try { closeSync(fd); } catch (r) { hinweise.push(`Sperrdeskriptor nicht geschlossen: ${r.message}`); }
    return hinweise;
  }

  function aufgebenOrdner() {
    // Abbruch vor der Sperre: nur selbst angelegte, leere, unveränderte Ordner entfernen
    for (const o of [...ordner].reverse()) {
      try { const s = lst(o.d); if (s && o.id && ident(s) === o.id) rmdirSync(o.d); } catch { /* bleibt, nicht leer oder fremd */ }
    }
    offeneFd.forEach((fd) => { try { closeSync(fd); } catch { /* bereits geschlossen */ } });
  }

  /** Schließt die Transaktion. vollstaendig: Transaktionsordner, Sperre und leere eigene Ordner entfernen. */
  function schliessen(vollstaendig) {
    // Jeder Schritt ist für sich abgesichert: ein Fehler überspringt keinen nachfolgenden sicheren Schritt
    // (GRAFIK-04.1.13). Entfernt wird nur, was nachweislich eigen ist.
    const hinweise = [];
    if (protoFd !== null) {
      const fd = protoFd;
      protoFd = null; // auch bei Fehlern nie erneut beschreiben
      try { closeSync(fd); } catch (r) { hinweise.push(`Protokoll nicht geschlossen: ${r.message}`); }
    }
    if (vollstaendig && tx) {
      try { punkt('aufraeumen', { tx }); rmSync(tx, { recursive: true, force: false }); } catch (r) {
        hinweise.push(`Transaktionsordner ${tx} nicht entfernt: ${r.message}`);
      }
    }
    hinweise.push(...sperreFreigeben());
    if (vollstaendig || !tx) {
      for (const o of [...ordner].reverse()) {
        if (!o.entfernen) continue;
        try {
          const s = lst(o.d);
          if (s && ident(s) === o.id) rmdirSync(o.d); // rmdir entfernt nur leere Ordner
        } catch (r) { hinweise.push(`Verzeichnis ${o.d}: ${r.code === 'ENOTEMPTY' || r.code === 'EEXIST' ? 'enthält fremden Inhalt, nicht entfernt' : r.message}`); }
      }
    }
    offeneFd.forEach((fd) => { try { closeSync(fd); } catch { /* bereits geschlossen */ } });
    return hinweise;
  }
}
