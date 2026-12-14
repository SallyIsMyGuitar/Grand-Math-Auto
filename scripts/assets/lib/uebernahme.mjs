/**
 * Transaktionale Zielübernahme der Asset-Erzeugung (GRAFIK-N02; Neufassung GRAFIK-04.1.12; Fehler- und
 * Bereinigungsstrategie GRAFIK-04.1.14 / GR-53).
 *
 * uebernehmen(quelle, ziel, dateien, stoerung?) überträgt die relativen Pfade aus dem Arbeitsordner ins Ziel.
 *
 * Leitsatz (GR-53): Datenerhalt vor automatischer Bereinigung, Einfachheit vor Vollautomatisierung.
 * Eine einzige Regel gilt für jede Löschung: Entfernt wird nur, was diese Übernahme selbst angelegt hat und was
 * im Augenblick des Entfernens über einen noch offenen Deskriptor als dieselbe Datei bzw. derselbe Ordner
 * nachgewiesen ist (Gerät, Inode; ein offener Deskriptor verhindert, dass der Inode neu vergeben wird). Es gibt
 * keine rekursive Löschung. Ordner werden nur einzeln per rmdir entfernt (scheitert bei fremdem Inhalt).
 * Was nicht nachweisbar eigen ist, bleibt erhalten und wird mit Pfad gemeldet.
 *
 * Ablauf:
 * 0. Vorprüfung ohne jede Änderung: relative Pfade ohne „..“, Quellen sind reguläre Dateien; im Ziel darf weder
 *    ein Pfadbestandteil noch eine Zieldatei ein Symlink sein, keine Datei-/Ordnerkonflikte. Von jeder
 *    vorhandenen Zieldatei werden Identität (Gerät, Inode) und SHA-256 festgehalten.
 * 1. Jede angelegte Ressource wird unmittelbar nach dem Anlegen in der Liste `eigene` erfasst (Ordner nach mkdir,
 *    Dateien mit dem Deskriptor aus dem exklusiven Öffnen) – auch die Ordner des Ziels, die Sperre, der
 *    Transaktionsordner und das Protokoll. Alle Phasen (Zielordner, Sperre, Staging, Übernahme) liegen in einem
 *    gemeinsamen Fehlerblock; der Abschluss (abschliessen) ist für Erfolg und Fehler derselbe.
 * 2. Sperre ziel/.gma-uebernahme.lock (O_EXCL); eine vorhandene Sperre bricht ohne Änderung ab.
 * 3. Transaktionsordner ziel/.gma-uebernahme-XXXXXX mit neu/ (Staging), alt/ (Sicherung), quarantaene/ und
 *    protokoll.jsonl. Staging-Dateien werden exklusiv angelegt und vollständig geschrieben (Rückgabewerte von
 *    write werden ausgewertet, Nullfortschritt bricht ab); ihr offener Deskriptor ist der Eigentumsnachweis.
 * 4. Je Datei, jeder erfolgreiche Schritt wird sofort erfasst und protokolliert (fsync), bevor der nächste
 *    fehleranfällige Schritt beginnt: vorhandene Zieldatei per rename nach alt/ (dort gegen die Vorprüfung
 *    verglichen, sonst Abbruch „konkurrierender Schreiber“), Installation per link (exklusiv, nie überschreibend).
 * 5. Rücksicherung bei Fehlern: installierte Datei per rename in einen eigenen Quarantäneordner; nur die nach
 *    Identität UND Inhalt eigene Fassung wird später entfernt, eine fremde wird exklusiv zurückgelegt und bleibt
 *    zusätzlich in der Quarantäne erhalten. Originale exklusiv zurück (link, Symlinks per symlink). Eigene
 *    Zielordner einzeln per rmdir.
 * 6. Abschluss mit getrennter Erfassung: Dateibestand (Rücksicherung), Verzeichnisbestand (eigene Zielordner),
 *    Bereinigung (Transaktionsordner, Sperre, Deskriptoren). Der Status steht erst nach allen Schritten fest:
 *    - Rücksicherung unvollständig → der Transaktionsordner wird gar nicht angefasst („Sicherung erhalten: …“).
 *    - „wiederhergestellt“ nur, wenn Datei- und Verzeichnisbestand dem Ausgangszustand entsprechen; technische
 *      Bereinigungsfehler werden zusätzlich gemeldet.
 *    - Erfolg ohne Ausnahme nur bei vollständiger Bereinigung; sonst Ausnahme „abgeschlossen, Bereinigung
 *      unvollständig“ mit Pfad zur Sichtung.
 *    Ausnahmen tragen `status` (unveraendert | wiederhergestellt | unvollstaendig | bereinigung-unvollstaendig)
 *    und gegebenenfalls `sicherung` (Pfad des erhaltenen Transaktionsordners).
 *
 * Grenzen (das Dateisystem gewährleistet nicht mehr; ausdrücklich keine weitergehende Garantie):
 * - Node.js bietet weder Dateisperren noch unlinkat/renameat2 auf Deskriptoren. Zwischen dem Identitätsvergleich
 *   (lstat gegen den offenen Deskriptor) und unlink/rmdir bleibt ein Zeitfenster im Mikrosekundenbereich. Eine
 *   vor dem Vergleich abgeschlossene Ersetzung wird immer erkannt.
 * - Symlinks lassen sich nicht ohne Folgen öffnen: Ein in die Sicherung verschobener Symlink wird über lstat
 *   unmittelbar nach dem eigenen rename identifiziert.
 * - Ein Schreiber mit offenem Deskriptor kann eine Datei unabhängig von ihrem Namen ändern; Inhalte werden
 *   deshalb zusätzlich per SHA-256 verglichen, wo es auf sie ankommt.
 * - Wird ein Pfadbestandteil während der Übernahme durch einen Symlink ersetzt, folgen die Systemaufrufe ihm.
 * - Die Sperre koordiniert nur Übernahmen dieses Skripts. Nach einem Absturz oder bei nicht nachweisbarer
 *   Eigentümerschaft bleiben Sperre und Transaktionsordner liegen und müssen nach Sichtung von Hand entfernt werden.
 * - Ziel und Transaktionsordner müssen auf demselben Dateisystem liegen (sonst EXDEV, dann Abbruch).
 *
 * stoerung (nur für Tests, nicht über den CLI-Einstieg erreichbar):
 *   nachDateien: Abbruch, sobald so viele Dateien installiert sind.
 *   punkt(name, info): wird an jedem benannten Punkt aufgerufen und darf werfen (Fehlersimulation) oder als
 *   konkurrierender Schreiber Dateien ändern. Namen: vor-ordner, nach-ordner, vor-sichern, nach-sichern,
 *   vor-installieren, nach-installieren, vor-abschluss, rueck-vor-entfernen, rueck-nach-entfernen,
 *   rueck-vor-wiederherstellen, rueck-vor-ordner, aufraeumen. info: { f, p, ziel, tx }.
 */
import { constants, closeSync, fstatSync, fsyncSync, linkSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, readlinkSync, renameSync, rmdirSync, symlinkSync, unlinkSync, writeSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { dirname, isAbsolute, join, normalize, sep } from 'node:path';

export const SPERRE = '.gma-uebernahme.lock';
export const TX_PRAEFIX = '.gma-uebernahme-';
/** Öffnen ohne Symlinks zu folgen: Dateien nur lesend, Ordner nur als Ordner. */
const DATEI_LESEN = constants.O_RDONLY | constants.O_NOFOLLOW;
const ORDNER_LESEN = constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW;

const hash = (daten) => createHash('sha256').update(daten).digest('hex');
const ident = (s) => `${s.dev}:${s.ino}`;
export function lst(p) {
  try { return lstatSync(p, { bigint: true }); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}

/**
 * Schreibt alle Bytes oder bricht kontrolliert ab: Der Rückgabewert von write wird ausgewertet, Teilwrites werden
 * fortgesetzt, Nullfortschritt ist ein Fehler (keine Endlosschleife). Fehler nach einem Teilwrite nennen die
 * bereits geschriebenen Bytes.
 */
export function vollSchreiben(fd, daten) {
  const puffer = Buffer.isBuffer(daten) ? daten : Buffer.from(daten);
  let pos = 0;
  while (pos < puffer.length) {
    let n;
    try { n = writeSync(fd, puffer, pos, puffer.length - pos); } catch (e) {
      throw pos ? Object.assign(new Error(`${e.message} (nach ${pos} von ${puffer.length} Bytes)`), { code: e.code }) : e;
    }
    if (!(n > 0)) throw Object.assign(new Error(`kein Schreibfortschritt nach ${pos} von ${puffer.length} Bytes`), { code: 'EIO' });
    pos += n;
  }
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

const fehlerMit = (meldung, status, sicherung) => Object.assign(new Error(meldung), { status, ...(sicherung ? { sicherung } : {}) });

export function uebernehmen(quelle, ziel, dateien, stoerung = {}) {
  const punkt = (name, info = {}) => stoerung.punkt?.(name, { ziel, ...info });
  // 0. Vorprüfung (keine Änderung)
  for (const f of dateien) {
    const s = lst(join(quelle, f));
    if (!s?.isFile()) throw fehlerMit(`Quelle ${join(quelle, f)} ist keine reguläre Datei; keine Übernahme, Ziel ${ziel} unverändert.`, 'unveraendert');
  }
  const konflikte = zielKonflikte(ziel, dateien);
  if (konflikte.length) throw fehlerMit(`Zielkonflikt, keine Übernahme, Ziel ${ziel} unverändert: ${konflikte.join('; ')}`, 'unveraendert');
  const vorgefunden = new Map(); // f -> { id, hash }
  for (const f of dateien) {
    const s = lst(join(ziel, f));
    if (s) vorgefunden.set(f, { id: ident(s), hash: hash(readFileSync(join(ziel, f))) });
  }

  /**
   * Zentrale Zustandsverwaltung. eigene: angelegte Ressourcen in Anlagereihenfolge
   * { p, art: 'ziel-ordner' | 'tx' | 'tx-ordner' | 'protokoll' | 'staging' | 'sicherung' | 'quarantaene',
   *   ordner, fd, id, link?, behalten?, weg? }. schritte: Änderungen am Zielbestand.
   */
  const eigene = [];
  const schritte = []; // { art: 'gesichert' | 'installiert', f, e? }
  const neu = new Map(); // f -> { e, hash } der Staging-Datei
  const sperre = join(ziel, SPERRE);
  let sperrE = null, tx = null, journal = null, journalFehler = null;
  const SPERR_MELDUNG = `Übernahme gesperrt: ${sperre} existiert (andere Übernahme aktiv oder abgebrochen; nach Sichtung des Transaktionsordners entfernen)`;

  const ordnerErfassen = (d, art) => { // unmittelbar nach erfolgreichem mkdir
    const e = { p: d, art, ordner: true, fd: null, id: null };
    eigene.push(e);
    e.fd = openSync(d, ORDNER_LESEN);
    e.id = ident(fstatSync(e.fd, { bigint: true }));
    return e;
  };
  const dateiAnlegen = (p, art, inhalt) => { // exklusiv; Deskriptor = Eigentumsnachweis
    const e = { p, art, ordner: false, fd: openSync(p, 'wx'), id: null };
    eigene.push(e);
    e.id = ident(fstatSync(e.fd, { bigint: true }));
    if (inhalt !== undefined) vollSchreiben(e.fd, inhalt);
    return e;
  };
  const protokoll = (eintrag) => {
    if (!journal) return;
    if (journalFehler) throw new Error(journalFehler); // defektes Protokoll wird nie weiter beschrieben
    try {
      vollSchreiben(journal.fd, `${JSON.stringify({ zeit: new Date().toISOString(), ...eintrag })}\n`);
      fsyncSync(journal.fd);
    } catch (e) { journalFehler = e.message; throw e; }
  };
  const zielOrdner = (d) => {
    const fehlend = [];
    for (let x = d; !lst(x); x = dirname(x)) fehlend.push(x);
    for (const x of fehlend.reverse()) {
      punkt('vor-ordner', { p: x });
      try { mkdirSync(x); } catch (e) { if (e.code === 'EEXIST') continue; throw e; } // fremd angelegt: nicht unser Ordner
      const e = ordnerErfassen(x, 'ziel-ordner');
      protokoll({ schritt: 'ordner', d: x, id: e.id });
      punkt('nach-ordner', { p: x });
    }
  };
  const txOrdner = (d) => { // nur innerhalb des eigenen Transaktionsordners; mkdir nicht rekursiv
    const fehlend = [];
    for (let x = d; x !== tx && !lst(x); x = dirname(x)) fehlend.push(x);
    for (const x of fehlend.reverse()) { mkdirSync(x); ordnerErfassen(x, 'tx-ordner'); }
  };

  let fehler = null, phase = 'zielordner';
  try {
    // 1. Zielordner und Sperre
    zielOrdner(ziel);
    phase = 'sperre';
    let fd;
    try { fd = openSync(sperre, 'wx'); } catch (e) {
      if (e.code === 'EEXIST') { phase = 'gesperrt'; throw new Error(SPERR_MELDUNG); }
      throw e;
    }
    sperrE = { p: sperre, art: 'sperre', ordner: false, fd, id: null };
    phase = 'sperr-init';
    sperrE.id = ident(fstatSync(fd, { bigint: true }));
    vollSchreiben(fd, `${process.pid}-${randomBytes(6).toString('hex')}\n`);

    // 2. Transaktionsordner und Staging
    phase = 'staging';
    tx = mkdtempSync(join(ziel, TX_PRAEFIX));
    ordnerErfassen(tx, 'tx');
    for (const u of ['neu', 'alt', 'quarantaene']) { mkdirSync(join(tx, u)); ordnerErfassen(join(tx, u), 'tx-ordner'); }
    journal = dateiAnlegen(join(tx, 'protokoll.jsonl'), 'protokoll');
    protokoll({ schritt: 'beginn', ziel, dateien: dateien.length });
    for (const f of dateien) {
      const s = join(tx, 'neu', f);
      txOrdner(dirname(s));
      const inhalt = readFileSync(join(quelle, f));
      neu.set(f, { e: dateiAnlegen(s, 'staging', inhalt), hash: hash(inhalt) });
    }
    protokoll({ schritt: 'staging', dateien: dateien.length });

    // 3. Übernahme
    phase = 'uebernahme';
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
        txOrdner(dirname(a));
        if (lst(a)) throw new Error(`Sicherungspfad ${a} fremd belegt`);
        try { renameSync(p, a); } catch (e) {
          if (e.code === 'ENOENT') throw new Error(`konkurrierender Schreiber: ${p} wurde seit der Prüfung entfernt`);
          throw e;
        }
        const ae = { p: a, art: 'sicherung', ordner: false, fd: null, id: null };
        eigene.push(ae);
        schritte.push({ art: 'gesichert', f, e: ae }); // sofort erfasst
        protokoll({ schritt: 'gesichert', f });
        const v = vorgefunden.get(f), s = lstatSync(a, { bigint: true });
        if (s.isSymbolicLink()) { ae.id = ident(s); ae.link = true; } else if (s.isFile()) {
          ae.fd = openSync(a, DATEI_LESEN);
          ae.id = ident(fstatSync(ae.fd, { bigint: true }));
        }
        if (!v) throw new Error(`konkurrierender Schreiber: ${p} wurde während der Übernahme angelegt`);
        if (!s.isFile() || ae.id !== v.id || hash(readFileSync(ae.fd)) !== v.hash) {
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
    fehler = e;
  }
  return abschliessen();

  // ---- Abschluss: Rücksicherung, Bereinigung und Status in einer Stelle ----
  function abschliessen() {
    const dateiProbleme = [], verzProbleme = [], bereinigung = [], sperrHinweise = [], journalNotiz = [];
    const bewahrt = []; // Pfade, die erhalten bleiben (blockieren übergeordnete Ordner)
    const enthaeltTx = (d) => d === ziel || ziel.startsWith(d + sep); // enthält Sperre und Transaktionsordner
    let zurueck = 0, entfernt = 0;

    if (fehler) {
      try { ({ zurueck, entfernt } = ruecksichern(dateiProbleme)); } catch (r) { dateiProbleme.push(`Rücksicherung abgebrochen: ${r.message}`); }
      for (const e of [...eigene].reverse()) {
        if (e.art !== 'ziel-ordner' || enthaeltTx(e.p)) continue;
        try { punkt('rueck-vor-ordner', { p: e.p, tx }); } catch (r) {
          bewahrt.push(e.p); verzProbleme.push(`Verzeichnis ${e.p}: ${r.message}`); schliessen(e, bereinigung); continue;
        }
        entfernen(e, verzProbleme, bereinigung, bewahrt);
      }
    }
    const unvollstaendig = dateiProbleme.length + verzProbleme.length > 0;
    if (unvollstaendig && journal) {
      try { protokoll({ schritt: 'rueck-unvollstaendig', probleme: [...dateiProbleme, ...verzProbleme] }); } catch (j) {
        journalNotiz.push(`Protokoll nicht fortgeschrieben: ${j.message}`);
      }
    }

    // Transaktionsordner: bei unvollständiger Rücksicherung unangetastet (Datenerhalt), sonst eintragsweise
    const txEintrag = eigene.find((e) => e.art === 'tx');
    if (tx && !unvollstaendig) {
      try {
        punkt('aufraeumen', { tx });
        for (const e of [...eigene].reverse()) if (e.art !== 'ziel-ordner') entfernen(e, bereinigung, bereinigung, bewahrt);
        if (!txEintrag) bereinigung.push(`Transaktionsordner ${tx} nicht als eigener nachweisbar, nicht entfernt`);
      } catch (r) { bereinigung.push(`Transaktionsordner ${tx} nicht entfernt: ${r.message}`); }
    }
    const txErhalten = Boolean(tx) && !txEintrag?.weg;
    for (const e of eigene) if (e.art !== 'ziel-ordner') schliessen(e, bereinigung);

    // Sperre
    if (sperrE) entfernen(sperrE, sperrHinweise, sperrHinweise, bewahrt);

    // Eigene Ordner, die Sperre oder Transaktionsordner enthalten: erst danach, nur wenn beide entfernt sind
    if (fehler) {
      for (const e of [...eigene].reverse()) {
        if (e.art !== 'ziel-ordner' || !enthaeltTx(e.p)) continue;
        if (txErhalten || (sperrE && !sperrE.weg)) {
          if (!unvollstaendig) verzProbleme.push(`Verzeichnis ${e.p}: nicht entfernt, enthält die erhaltene Sperre bzw. den Transaktionsordner`);
          bewahrt.push(e.p);
          continue;
        }
        entfernen(e, verzProbleme, bereinigung, bewahrt);
      }
    }
    for (const e of eigene) schliessen(e, bereinigung);

    // Status: erst nach allen Schritten
    const liste = (l) => l.join('; ');
    const sicht = txErhalten ? ` Zur Sichtung erhalten: ${tx}.` : '';
    if (!fehler) {
      const alle = [...bereinigung, ...sperrHinweise];
      if (!alle.length) return dateien.length;
      throw fehlerMit(`Übernahme ins Ziel ${ziel} abgeschlossen, Bereinigung unvollständig: ${liste(alle)}.${sicht}`, 'bereinigung-unvollstaendig', txErhalten ? tx : undefined);
    }
    const verz = verzProbleme.length ? `, Verzeichnisbestand NICHT wiederhergestellt (${liste(verzProbleme)})` : '';
    const zusatz = (l) => (l.length ? `; Bereinigungsfehler: ${liste(l)}` : '');
    if (phase === 'gesperrt' || phase === 'sperr-init' || !tx) {
      // Keine Zieldatei wurde angefasst
      const zielText = verz ? `Ziel ${ziel}: Dateibestand unverändert${verz}` : `Ziel ${ziel} unverändert`;
      const status = verz ? 'unvollstaendig' : 'unveraendert';
      if (phase === 'gesperrt') throw fehlerMit(`${fehler.message}. ${zielText}${zusatz([...bereinigung, ...sperrHinweise])}.`, status);
      if (phase === 'sperr-init') {
        throw fehlerMit(`Sperre ${sperre} konnte nicht initialisiert werden (${fehler.message}); keine Übernahme, ${zielText}; ${sperrHinweise.length ? liste(sperrHinweise) : 'Sperre entfernt'}${zusatz(bereinigung)}.`, status);
      }
      throw fehlerMit(`Übernahme fehlgeschlagen vor dem Staging (${fehler.message}); ${zielText}${zusatz([...bereinigung, ...sperrHinweise])}.`, status);
    }
    const technisch = [...bereinigung, ...sperrHinweise];
    if (unvollstaendig || verzProbleme.length) {
      const alle = [...dateiProbleme, ...verzProbleme];
      const ende = txErhalten ? `Sicherung erhalten: ${tx}` : `Dateibestand zurückgeschrieben (${zurueck} Dateien zurückgeschrieben, ${entfernt} neue entfernt), Transaktionsordner entfernt`;
      throw fehlerMit(`Übernahme fehlgeschlagen (${fehler.message}); Rücksicherung UNVOLLSTÄNDIG (${alle.length} Fehler: ${liste(alle)})${journalNotiz.length ? `; Journalfehler: ${liste(journalNotiz)}` : ''}${zusatz(technisch)}. ${ende}`, 'unvollstaendig', txErhalten ? tx : undefined);
    }
    throw fehlerMit(`Übernahme fehlgeschlagen (${fehler.message}); Zielbestand ${ziel} wiederhergestellt (${zurueck} Dateien zurückgeschrieben, ${entfernt} neue entfernt)${zusatz(technisch)}.${sicht}`, 'wiederhergestellt', txErhalten ? tx : undefined);
  }

  function ruecksichern(probleme) {
    let zurueck = 0, entfernt = 0, n = 0;
    const fremdBelegt = new Set();
    for (const s of [...schritte].reverse()) {
      const { art, f } = s;
      const p = join(ziel, f);
      try {
        if (art === 'installiert') {
          punkt('rueck-vor-entfernen', { f, p, tx });
          const qd = join(tx, 'quarantaene', String(n++));
          mkdirSync(qd);
          ordnerErfassen(qd, 'tx-ordner');
          const q = join(qd, 'inhalt'); // Name in einem eigenen, neuen Ordner: rename überschreibt nichts Fremdes
          try { renameSync(p, q); } catch (r) {
            if (r.code === 'ENOENT') continue; // fremd entfernt: nichts zu entfernen
            throw r;
          }
          const qe = { p: q, art: 'quarantaene', ordner: false, fd: null, id: null };
          eigene.push(qe);
          punkt('rueck-nach-entfernen', { f, p, q, tx });
          const soll = neu.get(f);
          let eigen = false;
          try {
            qe.fd = openSync(q, DATEI_LESEN);
            qe.id = ident(fstatSync(qe.fd, { bigint: true }));
            eigen = qe.id === soll.e.id && hash(readFileSync(qe.fd)) === soll.hash;
          } catch { /* Symlink oder nicht lesbar: nicht die eigene Fassung */ }
          if (eigen) { if (!vorgefunden.has(f)) entfernt++; continue; }
          qe.behalten = true; // fremde Fassung: nie automatisch entfernen
          zuruecklegen(q, p);
          fremdBelegt.add(f);
          probleme.push(`${f}: zwischenzeitlich fremd verändert, nicht angetastet`);
        } else {
          if (fremdBelegt.has(f)) { probleme.push(`Rücksicherung ${f}: Pfad fremd belegt, Original in der Sicherung`); continue; }
          punkt('rueck-vor-wiederherstellen', { f, p, tx });
          try {
            if (s.e.link) symlinkSync(readlinkSync(s.e.p), p); else linkSync(s.e.p, p);
          } catch (r) {
            throw new Error(r.code === 'EEXIST' ? 'Pfad zwischenzeitlich fremd belegt, nicht überschrieben' : r.message);
          }
          zurueck++;
        }
      } catch (r) { probleme.push(`Rücksicherung ${f}: ${r.message}`); }
    }
    return { zurueck, entfernt };
  }

  /** Fremde Fassung exklusiv an ihren Pfad zurück (nie überschreibend); die Quarantänekopie bleibt erhalten. */
  function zuruecklegen(q, p) {
    const s = lstatSync(q);
    if (s.isSymbolicLink()) symlinkSync(readlinkSync(q), p);
    else if (s.isDirectory()) { if (lst(p)) throw Object.assign(new Error('Pfad belegt'), { code: 'EEXIST' }); renameSync(q, p); }
    else linkSync(q, p);
  }

  /**
   * Entfernt eine eigene Ressource nach der einen Regel (siehe Kopf). Probleme gehen nach `probleme`,
   * Deskriptorfehler nach `technisch`; was bleibt, wird in `bewahrt` vermerkt (blockiert übergeordnete Ordner).
   */
  function entfernen(e, probleme, technisch, bewahrt) {
    try {
      if (e.weg) return;
      const s = lst(e.p);
      if (!s) { e.weg = true; return; } // nicht mehr vorhanden: nichts zu entfernen
      if (e.behalten) { bewahrt.push(e.p); return; }
      const nachweis = e.id !== null && (e.fd !== null || e.link) && ident(s) === e.id;
      if (!nachweis) { bewahrt.push(e.p); probleme.push(nichtEigen(e)); return; }
      if (e.ordner) {
        if (bewahrt.some((b) => b.startsWith(e.p + sep))) { bewahrt.push(e.p); return; } // Inhalt blieb (bereits gemeldet)
        rmdirSync(e.p); // entfernt nur leere Ordner
      } else unlinkSync(e.p);
      e.weg = true;
    } catch (r) {
      bewahrt.push(e.p);
      probleme.push(entfernFehler(e, r));
    } finally {
      schliessen(e, technisch);
    }
  }

  function schliessen(e, probleme) {
    if (e.fd === null) return;
    const fd = e.fd;
    e.fd = null; // nie zweimal schließen
    try { closeSync(fd); } catch (r) {
      const name = e.art === 'protokoll' ? 'Protokoll' : e.art === 'sperre' ? 'Sperrdeskriptor' : `${e.ordner ? 'Verzeichnis' : 'Datei'}deskriptor ${e.p}`;
      probleme.push(`${name} nicht geschlossen: ${r.message}`);
    }
  }

  function nichtEigen(e) {
    if (e.art === 'sperre') {
      return e.id === null ? `Sperre ${e.p} nicht als eigene nachweisbar, nicht entfernt (nach Sichtung von Hand entfernen)` : `Sperre ${e.p} ist nicht mehr die eigene, nicht entfernt`;
    }
    if (e.art === 'tx') return `Transaktionsordner ${e.p} ausgetauscht oder nicht als eigener nachweisbar, nicht entfernt`;
    return e.ordner ? `Verzeichnis ${e.p}: ausgetauscht oder nicht als eigenes nachweisbar, nicht entfernt` : `Datei ${e.p}: ausgetauscht oder nicht als eigene nachweisbar, nicht entfernt`;
  }

  function entfernFehler(e, r) {
    if (e.art === 'sperre') return `Sperre ${e.p} nicht entfernt: ${r.message}`;
    const fremd = r.code === 'ENOTEMPTY' || r.code === 'EEXIST';
    if (e.art === 'tx') return `Transaktionsordner ${e.p}: ${fremd ? 'enthält fremden Inhalt, nicht entfernt' : r.message}`;
    return e.ordner ? `Verzeichnis ${e.p}: ${fremd ? 'enthält fremden Inhalt, nicht entfernt' : r.message}` : `Datei ${e.p}: ${r.message}`;
  }
}
