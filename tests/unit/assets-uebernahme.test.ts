/**
 * Transaktionale Zielübernahme (GRAFIK-N02, Neufassung GRAFIK-04.1.12): Review-Gegenproben, Fehler- und
 * Konkurrenzsimulationen. Synthetische Daten in temporären Ordnern, kein ImageMagick nötig.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const LIB = resolve(__dirname, '../../scripts/assets/lib/uebernahme.mjs');
const NODE = process.execPath;

/** Bestand mit lstat: Dateien (SHA-256), Ordner, Symlinks (Ziel). */
function bestand(basis: string) {
  const m = new Map<string, string>();
  const walk = (d: string): void => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      const s = lstatSync(p);
      const k = relative(basis, p);
      if (s.isSymbolicLink()) m.set(k, `link:${readlinkSync(p)}`);
      else if (s.isDirectory()) { m.set(`${k}/`, 'dir'); walk(p); }
      else m.set(k, createHash('sha256').update(readFileSync(p)).digest('hex'));
    }
  };
  walk(basis);
  return m;
}
const leser = (p: string) => readFileSync(p, 'utf8');

/** Quelle: drei vorhandene Zieldateien werden ersetzt, drei neue in neuen Unterordnern angelegt. */
const DATEIEN = ['a/eins.txt', 'a/zwei.txt', 'b/drei.txt', 'neu/x/vier.txt', 'neu/x/fuenf.txt', 'neu/y/sechs.txt'];
const VORHANDEN = ['a/eins.txt', 'a/zwei.txt', 'b/drei.txt'];

let tmp: string;
let quelle: string;
let vorlage: string;
beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'gma-uebernahme-'));
  quelle = join(tmp, 'quelle');
  for (const f of DATEIEN) { mkdirSync(join(quelle, f, '..'), { recursive: true }); writeFileSync(join(quelle, f), `neu:${f}`); }
  vorlage = join(tmp, 'vorlage');
  for (const f of VORHANDEN) { mkdirSync(join(vorlage, f, '..'), { recursive: true }); writeFileSync(join(vorlage, f), `alt:${f}`); }
  writeFileSync(join(vorlage, 'fremd.txt'), 'bleibt');
});
afterAll(() => { if (tmp) rmSync(tmp, { recursive: true, force: true }); });

let nr = 0;
function ziel() {
  const z = join(tmp, `z${++nr}`);
  cpSync(vorlage, z, { recursive: true });
  return z;
}

/** Ruft uebernehmen() in einem eigenen Prozess auf; stoerung ist JS-Quelltext mit Zugriff auf z und fs. */
function uebernahme(z: string, stoerung = '{}', dateien = DATEIEN, q = quelle, io = '') {
  const code = `
    import { uebernehmen } from ${JSON.stringify(LIB)};
    import * as fs from 'node:fs';
    import { join } from 'node:path';
    import { createRequire, syncBuiltinESMExports } from 'node:module';
    // E/A-Fehlersimulation (GRAFIK-04.1.13): ersetzt Funktionen des fs-Moduls; die benannten ESM-Importe der
    // Bibliothek folgen über syncBuiltinESMExports. Kein Eingriff in den Produktionscode nötig.
    const cfs = createRequire(process.cwd() + '/')('node:fs');
    const pfadVon = new Map();
    const oOpen = cfs.openSync;
    cfs.openSync = function (p, ...r) { const fd = oOpen.call(this, p, ...r); pfadVon.set(fd, String(p)); return fd; };
    syncBuiltinESMExports();
    const ist = (fd, endung) => (pfadVon.get(fd) ?? '').endsWith(endung);
    const stoere = (name, wenn) => {
      const o = cfs[name];
      cfs[name] = function (...a) { if (wenn(...a)) throw Object.assign(new Error('EIO: simulierter E/A-Fehler (' + name + ')'), { code: 'EIO' }); return o.apply(this, a); };
      syncBuiltinESMExports();
    };
    ${io}
    const { writeFileSync, renameSync, mkdirSync, rmdirSync, rmSync, symlinkSync, unlinkSync, readFileSync } = fs;
    const [q, z] = [process.argv[1], process.argv[2]];
    const dateien = JSON.parse(process.argv[3]);
    const zaehler = {};
    const nth = (name, k) => (zaehler[name] = (zaehler[name] ?? 0) + 1) === k;
    const fremdErsetzen = (p, inhalt) => { const t = p + '.fremd-tmp'; writeFileSync(t, inhalt); renameSync(t, p); };
    const stoerung = ${stoerung};
    try { uebernehmen(q, z, dateien, stoerung); console.log('OK'); } catch (e) { console.log(e.message); console.log('STATUS ' + e.status + ' ' + (e.sicherung ?? '-')); process.exit(1); }`;
  const r = spawnSync(NODE, ['--input-type=module', '-e', code, q, z, JSON.stringify(dateien)], { encoding: 'utf8' });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}
const sicherung = (out: string) => (out.match(/Sicherung erhalten: (\S+)/) as RegExpMatchArray)[1] as string;
const ohneTransaktion = (m: Map<string, string>) => [...m.keys()].filter((k) => k.includes('.gma-uebernahme'));
const ZEIT = 60_000;

describe('Transaktionale Übernahme: Grundablauf', () => {
  it('erfolgreiche Übernahme ersetzt und legt an, hinterlässt weder Sperre noch Transaktionsordner', () => {
    const z = ziel();
    const r = uebernahme(z);
    expect(r.out.trim()).toBe('OK');
    for (const f of DATEIEN) expect(leser(join(z, f))).toBe(`neu:${f}`);
    expect(leser(join(z, 'fremd.txt'))).toBe('bleibt');
    expect(ohneTransaktion(bestand(z))).toEqual([]);
    expect(uebernahme(z).out.trim()).toBe('OK'); // wiederholbar
  });

  it('Abbruch nach 5 Dateien: vollständige Rücksicherung per Bestands- und Hashvergleich (Zähler stimmen)', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{ nachDateien: 5 }');
    expect(r.code).toBe(1);
    expect(r.out).toContain('Übernahme fehlgeschlagen (kontrollierter Testabbruch nach 5 übernommenen Dateien); Zielbestand');
    expect(r.out).toContain('wiederhergestellt (3 Dateien zurückgeschrieben, 2 neue entfernt)');
    expect(bestand(z)).toEqual(vorher);
  });

  it('fremde Einträge mit Arbeitsdatei-ähnlichen Namen bleiben bei Erfolg und Abbruch unberührt', () => {
    for (const st of ['{}', '{ nachDateien: 4 }']) {
      const z = ziel();
      mkdirSync(join(z, 'a/eins.txt.gma-neu'));
      writeFileSync(join(z, 'a/eins.txt.gma-neu/inhalt.txt'), 'fremdes Verzeichnis');
      writeFileSync(join(z, 'a/zwei.txt.gma-neu'), 'fremde Datei');
      writeFileSync(join(z, '.gma-uebernahme-fremd'), 'fremd');
      uebernahme(z, st);
      expect(leser(join(z, 'a/eins.txt.gma-neu/inhalt.txt'))).toBe('fremdes Verzeichnis');
      expect(leser(join(z, 'a/zwei.txt.gma-neu'))).toBe('fremde Datei');
      expect(leser(join(z, '.gma-uebernahme-fremd'))).toBe('fremd');
    }
  });

  it('Sperre: eine vorhandene Sperre bricht ohne jede Änderung ab; eine fremd ersetzte Sperre wird nicht entfernt', () => {
    const z = ziel();
    writeFileSync(join(z, '.gma-uebernahme.lock'), 'andere Übernahme');
    const vorher = bestand(z);
    const r = uebernahme(z);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Übernahme gesperrt: ${join(z, '.gma-uebernahme.lock')} existiert`);
    expect(bestand(z)).toEqual(vorher);
    const z2 = ziel();
    const r2 = uebernahme(z2, `{ punkt: (n) => { if (n === 'vor-abschluss') { unlinkSync(join(z, '.gma-uebernahme.lock')); writeFileSync(join(z, '.gma-uebernahme.lock'), 'fremde Sperre'); } } }`);
    expect(r2.code).toBe(1);
    expect(r2.out).toContain('Sperre');
    expect(r2.out).toContain('ist nicht mehr die eigene, nicht entfernt');
    expect(leser(join(z2, '.gma-uebernahme.lock'))).toBe('fremde Sperre');
  });

  it('Transaktionsprotokoll: jeder erfolgreiche Teilschritt steht in der erhaltenen Sicherung, in Reihenfolge', () => {
    const z = ziel();
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'rueck-vor-wiederherstellen' && i.f === 'a/eins.txt') throw new Error('Rücksicherung gestört'); if (n === 'nach-installieren' && i.f === 'neu/x/vier.txt') throw new Error('Abbruch'); } }`);
    expect(r.code).toBe(1);
    const tx = sicherung(r.out);
    const eintraege = leser(join(tx, 'protokoll.jsonl')).trim().split('\n').map((z) => JSON.parse(z));
    const folge = eintraege.map((e) => (e.f ? `${e.schritt}:${e.f}` : e.schritt));
    expect(folge.slice(0, 2)).toEqual(['beginn', 'staging']);
    const erwartet = ['gesichert:a/eins.txt', 'installiert:a/eins.txt', 'gesichert:a/zwei.txt', 'installiert:a/zwei.txt', 'gesichert:b/drei.txt', 'installiert:b/drei.txt', 'installiert:neu/x/vier.txt'];
    expect(folge.filter((s) => /^(gesichert|installiert):/.test(s))).toEqual(erwartet);
    expect(folge.at(-1)).toBe('rueck-unvollstaendig');
  });
});

describe('Review-Gegenproben (zweites Review zu PR #37)', () => {
  it('P1: unmittelbar nach der Installation eingesetzte fremde Datei wird weder als eigene registriert noch überschrieben', () => {
    for (const art of ['ersetzen', 'in-place']) {
      const z = ziel();
      const vorher = bestand(z);
      const schreiben = art === 'ersetzen' ? `fremdErsetzen(i.p, 'FOREIGN')` : `writeFileSync(i.p, 'FOREIGN')`;
      const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'nach-installieren' && i.f === 'a/zwei.txt') ${schreiben}; if (n === 'vor-abschluss') throw new Error('Abbruch'); } }`);
      expect(r.code).toBe(1);
      expect(r.out).toContain('Rücksicherung UNVOLLSTÄNDIG');
      expect(r.out).toContain('a/zwei.txt: zwischenzeitlich fremd verändert, nicht angetastet');
      expect(r.out).not.toContain('wiederhergestellt (');
      expect(leser(join(z, 'a/zwei.txt'))).toBe('FOREIGN');
      const tx = sicherung(r.out);
      expect(existsSync(tx)).toBe(true);
      expect(leser(join(tx, 'alt', 'a/zwei.txt'))).toBe('alt:a/zwei.txt');
      const nachher = bestand(z);
      for (const [k, v] of vorher) if (k !== 'a/zwei.txt') expect(nachher.get(k)).toBe(v);
    }
  });

  it('P1: zwischen letzter Prüfung und Rückschreiben erscheinende fremde Fassung wird nicht überschrieben; Sicherung bleibt', () => {
    const z = ziel();
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'rueck-vor-wiederherstellen' && i.f === 'a/eins.txt') writeFileSync(i.p, 'FOREIGN'); if (n === 'vor-abschluss') throw new Error('Abbruch'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Rücksicherung a/eins.txt: Pfad zwischenzeitlich fremd belegt, nicht überschrieben');
    expect(r.out).not.toContain('wiederhergestellt (');
    expect(leser(join(z, 'a/eins.txt'))).toBe('FOREIGN');
    expect(leser(join(sicherung(r.out), 'alt', 'a/eins.txt'))).toBe('alt:a/eins.txt');
  });

  it('P2: gelingt link und scheitert der Folgeschritt, wird die installierte Datei trotzdem zurückgenommen', () => {
    for (const f of ['neu/x/vier.txt', 'a/eins.txt']) {
      const z = ziel();
      const vorher = bestand(z);
      const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'nach-installieren' && i.f === ${JSON.stringify(f)}) throw new Error('Folgeschritt gestört'); } }`);
      expect(r.code).toBe(1);
      expect(r.out).toContain('Übernahme fehlgeschlagen (Folgeschritt gestört); Zielbestand');
      expect(r.out).toContain('wiederhergestellt (');
      expect(bestand(z)).toEqual(vorher);
    }
  });

  it('P2: ein vor der Bereinigung ausgetauschter leerer Ordner wird nicht entfernt', () => {
    const z = ziel();
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'vor-abschluss') throw new Error('Abbruch'); if (n === 'rueck-vor-ordner' && i.p === join(z, 'neu/y')) { rmdirSync(i.p); mkdirSync(i.p); } } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Verzeichnis ${join(z, 'neu/y')}: ausgetauscht oder nicht als eigenes nachweisbar, nicht entfernt`);
    expect(r.out).toContain('Rücksicherung UNVOLLSTÄNDIG');
    expect(lstatSync(join(z, 'neu/y')).isDirectory()).toBe(true);
    expect(existsSync(sicherung(r.out))).toBe(true);
  });

  it('P2: vorhandener Symlink an einer Zieldatei wird vor der Übernahme abgelehnt, nichts geändert, Linkziel unberührt', () => {
    const z = ziel();
    const aussen = join(tmp, `aussen${nr}.txt`);
    writeFileSync(aussen, 'außerhalb');
    rmSync(join(z, 'a/zwei.txt'));
    symlinkSync(aussen, join(z, 'a/zwei.txt'));
    const vorher = bestand(z);
    const r = uebernahme(z);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Zielkonflikt, keine Übernahme, Ziel ${z} unverändert: ${join(z, 'a/zwei.txt')} ist ein Symlink (abgelehnt)`);
    expect(bestand(z)).toEqual(vorher);
    expect(lstatSync(join(z, 'a/zwei.txt')).isSymbolicLink()).toBe(true);
    expect(leser(aussen)).toBe('außerhalb');
  });

  it('P2: Symlink als Pfadbestandteil oder als Ziel selbst wird vor der Übernahme abgelehnt', () => {
    const z = ziel();
    const aussen = join(tmp, `aussenordner${nr}`);
    mkdirSync(aussen);
    symlinkSync(aussen, join(z, 'neu'));
    const r = uebernahme(z);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`${join(z, 'neu')} ist ein Symlink (abgelehnt)`);
    expect(readdirSync(aussen)).toEqual([]);
    const z2 = join(tmp, `zlink${nr}`);
    symlinkSync(z, z2);
    const r2 = uebernahme(z2);
    expect(r2.code).toBe(1);
    expect(r2.out).toContain(`${z2} ist ein Symlink (abgelehnt)`);
  });

  it('P2: während der Übernahme eingesetzter Symlink wird erkannt und bei der Rücksicherung als Symlink wiederhergestellt', () => {
    const z = ziel();
    const aussen = join(tmp, `aussen-lauf${nr}.txt`);
    writeFileSync(aussen, 'außerhalb');
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'vor-sichern' && i.f === 'a/zwei.txt') { unlinkSync(i.p); symlinkSync(${JSON.stringify(aussen)}, i.p); } } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`konkurrierender Schreiber: ${join(z, 'a/zwei.txt')} wurde seit der Prüfung verändert`);
    expect(r.out).toContain('wiederhergestellt (');
    expect(lstatSync(join(z, 'a/zwei.txt')).isSymbolicLink()).toBe(true);
    expect(readlinkSync(join(z, 'a/zwei.txt'))).toBe(aussen);
    expect(leser(aussen)).toBe('außerhalb');
  });
});

describe('Frühere Gegenproben (04.1.9/04.1.11), auf die neue Architektur übertragen', () => {
  it('konkurrierender Schreiber legt eine neue Zieldatei an: nicht gelöscht, Ordner mit fremdem Inhalt gemeldet', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'vor-installieren' && i.f === 'neu/x/vier.txt') writeFileSync(i.p, 'fremder Schreiber'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Übernahme fehlgeschlagen (konkurrierender Schreiber: ${join(z, 'neu/x/vier.txt')} wurde während der Übernahme angelegt)`);
    expect(r.out).toContain(`Verzeichnis ${join(z, 'neu/x')}: enthält fremden Inhalt, nicht entfernt`);
    expect(r.out).toContain('Rücksicherung UNVOLLSTÄNDIG');
    expect(leser(join(z, 'neu/x/vier.txt'))).toBe('fremder Schreiber');
    const nachher = bestand(z);
    for (const [k, v] of vorher) expect(nachher.get(k)).toBe(v);
    const zusatz = [...nachher.keys()].filter((k) => !vorher.has(k) && !k.includes('.gma-uebernahme'));
    expect(zusatz.sort()).toEqual(['neu/', 'neu/x/', 'neu/x/vier.txt']);
  });

  it('vorhandene Zieldatei wird vor dem Ersetzen fremd verändert: Abbruch, die vorgefundene Fassung wird wiederhergestellt', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'vor-sichern' && i.f === 'b/drei.txt') writeFileSync(i.p, 'fremder Schreiber'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`konkurrierender Schreiber: ${join(z, 'b/drei.txt')} wurde seit der Prüfung verändert`);
    expect(r.out).toContain('wiederhergestellt (');
    expect(leser(join(z, 'b/drei.txt'))).toBe('fremder Schreiber');
    const nachher = bestand(z);
    for (const [k, v] of vorher) if (k !== 'b/drei.txt') expect(nachher.get(k)).toBe(v);
  });

  it('fremde Datei in einem selbst angelegten Ordner: Ordner bleibt, Fehler wird gemeldet, Sicherung erhalten', () => {
    const z = ziel();
    const r = uebernahme(z, `{ nachDateien: 5, punkt: (n, i) => { if (n === 'nach-installieren' && i.f === 'neu/x/fuenf.txt') writeFileSync(join(z, 'neu/x/fremd.txt'), 'fremd'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Rücksicherung UNVOLLSTÄNDIG (1 Fehler: Verzeichnis ${join(z, 'neu/x')}: enthält fremden Inhalt, nicht entfernt)`);
    expect(leser(join(z, 'neu/x/fremd.txt'))).toBe('fremd');
    expect(existsSync(join(z, 'neu/x/vier.txt'))).toBe(false);
    expect(existsSync(sicherung(r.out))).toBe(true);
  });

  it('Fehler während der Rücksicherung einer Datei: übrige wiederhergestellt, Sicherung mit Original erhalten und gemeldet', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, `{ nachDateien: 5, punkt: (n, i) => { if (n === 'rueck-vor-wiederherstellen' && i.f === 'a/zwei.txt') throw new Error('Rücksicherung gestört'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Rücksicherung UNVOLLSTÄNDIG (1 Fehler: Rücksicherung a/zwei.txt: Rücksicherung gestört)');
    expect(leser(join(sicherung(r.out), 'alt', 'a/zwei.txt'))).toBe('alt:a/zwei.txt');
    const nachher = bestand(z);
    for (const [k, v] of vorher) if (k !== 'a/zwei.txt') expect(nachher.get(k)).toBe(v);
    expect(existsSync(join(z, 'a/zwei.txt'))).toBe(false);
  });

  it('Fehler beim Entfernen des Transaktionsordners verhindert die Rücksicherung nicht und wird gemeldet', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, `{ nachDateien: 4, punkt: (n) => { if (n === 'aufraeumen') throw new Error('Bereinigung gestört'); } }`);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/wiederhergestellt \(3 Dateien zurückgeschrieben, 1 neue entfernt\); Bereinigungsfehler: Transaktionsordner \S+\.gma-uebernahme-\w+ nicht entfernt: Bereinigung gestört/);
    const nachher = bestand(z);
    for (const k of ohneTransaktion(nachher)) nachher.delete(k);
    expect(nachher).toEqual(vorher);
  });
});

/**
 * Systematische Simulation: An jedem benannten Punkt (1. und 2. Auftreten) wird entweder ein Fehler geworfen oder
 * ein konkurrierender Schreiber setzt eine Markierungsdatei; zusätzlich wird vor dem Abschluss abgebrochen.
 * Invarianten: Fremde Markierungen bleiben an ihrem Pfad; jede andere Datei entspricht dem Ausgangsbestand oder ihr
 * Original liegt in der gemeldeten Sicherung; „wiederhergestellt“ heißt exakt Ausgangsbestand ohne Rückstände.
 */
describe('Systematische Fehler- und Konkurrenzsimulation', () => {
  const PUNKTE = ['vor-ordner', 'nach-ordner', 'vor-sichern', 'nach-sichern', 'vor-installieren', 'nach-installieren', 'vor-abschluss',
    'rueck-vor-entfernen', 'rueck-nach-entfernen', 'rueck-vor-wiederherstellen', 'rueck-vor-ordner', 'aufraeumen'];

  function pruefeInvarianten(z: string, vorher: Map<string, string>, r: { out: string }) {
    const nachher = bestand(z);
    const tx = r.out.match(/Sicherung erhalten: (\S+)/)?.[1];
    if (r.out.includes('wiederhergestellt (') && !r.out.includes('Bereinigungsfehler')) {
      expect(nachher).toEqual(vorher);
      return;
    }
    for (const [k, v] of vorher) {
      if (k.endsWith('/') || nachher.get(k) === v) continue;
      // abweichend: nur zulässig, wenn eine fremde Fassung den Pfad belegt und das Original gesichert ist
      expect(tx, `${k} abweichend ohne Sicherung: ${r.out}`).toBeTruthy();
      const alt = join(tx as string, 'alt', k);
      expect(existsSync(alt) && createHash('sha256').update(readFileSync(alt)).digest('hex') === v, `${k}: Original nicht in der Sicherung`).toBe(true);
    }
  }

  it('alle Punkte: Fehler an jeder Stelle führen zu exakter Wiederherstellung oder zu gemeldeter, erhaltener Sicherung', () => {
    let erreicht = 0;
    for (const p of PUNKTE) for (const k of [1, 2]) {
      const z = ziel();
      const vorher = bestand(z);
      const r = uebernahme(z, `{ punkt: (n) => { if (n === ${JSON.stringify(p)} && nth(n, ${k})) { console.log('ERREICHT'); throw new Error('simulierter Fehler'); } if (n === 'vor-abschluss') throw new Error('Abbruch'); } }`);
      expect(r.code).toBe(1);
      if (r.out.includes('ERREICHT')) erreicht++;
      if (!p.startsWith('rueck-') && p !== 'aufraeumen') {
        expect(r.out, `${p}/${k}`).toContain('wiederhergestellt (');
        expect(bestand(z), `${p}/${k}`).toEqual(vorher);
      } else {
        pruefeInvarianten(z, vorher, r);
        if (r.out.includes('UNVOLLSTÄNDIG')) expect(existsSync(sicherung(r.out))).toBe(true);
      }
    }
    expect(erreicht).toBeGreaterThanOrEqual(20);
  }, ZEIT);

  it('alle Punkte: ein konkurrierender Schreiber verliert an keiner Stelle Daten, und es wird nie Fremdes überschrieben', () => {
    let erreicht = 0;
    for (const p of PUNKTE) for (const k of [1, 2]) {
      const z = ziel();
      const vorher = bestand(z);
      const marke = `FREMD-${p}-${k}`;
      // Datei-Punkte: fremde Fassung an den Dateipfad (ersetzen); Ordner-Punkte: fremde Datei in den Ordner
      const r = uebernahme(z, `{ punkt: (n, i) => {
        if (n === ${JSON.stringify(p)} && nth(n, ${k}) && i.p) {
          let ziel = i.f ? i.p : join(i.p, 'fremd-marke.txt');
          try { if (i.f) fremdErsetzen(ziel, ${JSON.stringify(marke)}); else { mkdirSync(i.p, { recursive: true }); writeFileSync(ziel, ${JSON.stringify(marke)}); } console.log('MARKE ' + ziel); } catch (e) { console.log('NICHT GESETZT ' + e.message); }
        }
        if (n === 'vor-abschluss') throw new Error('Abbruch');
      } }`);
      const gesetzt = r.out.match(/MARKE (\S+)/)?.[1];
      if (gesetzt) {
        erreicht++;
        expect(existsSync(gesetzt), `${p}/${k}: Markierung ${gesetzt} verloren: ${r.out}`).toBe(true);
        expect(leser(gesetzt), `${p}/${k}`).toBe(marke);
        const rel = relative(z, gesetzt);
        vorher.set(rel, createHash('sha256').update(marke).digest('hex')); // der Pfad gehört nun dem Fremden
        for (let d = join(rel, '..'); d !== '.'; d = join(d, '..')) if (!vorher.has(`${d}/`)) vorher.set(`${d}/`, 'dir');
      }
      expect(r.code).toBe(1);
      pruefeInvarianten(z, vorher, r);
    }
    expect(erreicht).toBeGreaterThanOrEqual(12);
  }, ZEIT);
});

/**
 * Drittes unabhängiges Review (GRAFIK-04.1.13): E/A-Fehler bei Sperre, Journal und Bereinigung. Geprüft werden
 * jeweils Zielbestand, Sicherungserhalt, Sperrzustand, Fehlerstatus und Diagnose.
 */
describe('E/A-Fehler bei Sperre, Journal und Bereinigung (drittes Review)', () => {
  const SP = '.gma-uebernahme.lock';
  const rest = (z: string) => ohneTransaktion(bestand(z));
  const ohneSperre = (m: Map<string, string>) => { m.delete(SP); return m; };

  it('E/A-Fehler beim Schreiben der bereits angelegten Sperrdatei: Sperre entfernt, Ziel unverändert, Diagnose', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{}', DATEIEN, quelle, `stoere('writeSync', (fd) => ist(fd, '${SP}'));`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Sperre ${join(z, SP)} konnte nicht initialisiert werden (EIO: simulierter E/A-Fehler (writeSync))`);
    expect(r.out).toContain('Ziel ' + z + ' unverändert; Sperre entfernt');
    expect(bestand(z)).toEqual(vorher);
    expect(rest(z)).toEqual([]);
  });

  it('Fehler bei der Sperrinitialisierung (fstat): nicht als eigene nachweisbare Sperre bleibt und wird gemeldet', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{}', DATEIEN, quelle, `stoere('fstatSync', (fd) => ist(fd, '${SP}'));`);
    expect(r.code).toBe(1);
    expect(r.out).toContain('konnte nicht initialisiert werden (EIO: simulierter E/A-Fehler (fstatSync))');
    expect(r.out).toContain(`Sperre ${join(z, SP)} nicht als eigene nachweisbar, nicht entfernt`);
    expect(existsSync(join(z, SP))).toBe(true);
    expect(ohneSperre(bestand(z))).toEqual(vorher);
    expect(rest(z)).toEqual([SP]); // kein Transaktionsordner
  });

  it('Fehler vor dem Staging (Transaktionsordner): Ziel unverändert gemeldet, keine Sperre, keine unvollständige Meldung', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{}', DATEIEN, quelle, `stoere('mkdtempSync', () => true);`);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Übernahme fehlgeschlagen vor dem Staging (EIO: simulierter E/A-Fehler (mkdtempSync)); Ziel ' + z + ' unverändert.');
    expect(r.out).not.toContain('UNVOLLSTÄNDIG');
    expect(bestand(z)).toEqual(vorher);
  });

  // Journal defekt ab dem Eintrag „installiert“ der ersten Datei: alle weiteren Journalschreibvorgänge scheitern
  const JOURNAL_DEFEKT = `let defekt = false; stoere('writeSync', (fd, d) => { if (ist(fd, 'protokoll.jsonl') && String(d).includes('"schritt":"installiert"')) defekt = true; return defekt && ist(fd, 'protokoll.jsonl'); });`;

  it('Journalfehler nach erfolgreicher Installation und Rücksicherungsfehler: Diagnose vollständig, Sicherung erhalten, Sperre frei', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'rueck-vor-entfernen' && i.f === 'a/eins.txt') throw new Error('Rücksicherung gestört'); } }`, DATEIEN, quelle, JOURNAL_DEFEKT);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Übernahme fehlgeschlagen (EIO: simulierter E/A-Fehler (writeSync)); Rücksicherung UNVOLLSTÄNDIG');
    expect(r.out).toContain('Rücksicherung a/eins.txt: Rücksicherung gestört');
    expect(r.out).toContain('Journalfehler: Protokoll nicht fortgeschrieben: EIO: simulierter E/A-Fehler (writeSync)');
    const tx = sicherung(r.out);
    expect(tx.startsWith(join(z, '.gma-uebernahme-'))).toBe(true);
    expect(leser(join(tx, 'alt', 'a/eins.txt'))).toBe('alt:a/eins.txt'); // Original gesichert
    expect(leser(join(z, 'a/eins.txt'))).toBe('neu:a/eins.txt'); // nicht zurückgenommen, gemeldet
    expect(existsSync(join(z, SP))).toBe(false);
    const nachher = bestand(z);
    for (const k of ohneTransaktion(nachher)) nachher.delete(k);
    nachher.delete('a/eins.txt');
    const soll = new Map(vorher); soll.delete('a/eins.txt');
    expect(nachher).toEqual(soll);
  });

  it('derselbe Journalfehler bei erfolgreicher Rücksicherung: exakter Ausgangsbestand, keine Rückstände', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{}', DATEIEN, quelle, JOURNAL_DEFEKT);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Übernahme fehlgeschlagen (EIO: simulierter E/A-Fehler (writeSync)); Zielbestand ' + z + ' wiederhergestellt (1 Dateien zurückgeschrieben, 0 neue entfernt).');
    expect(bestand(z)).toEqual(vorher);
  });

  it('Fehler beim Synchronisieren des Journals: Rücksicherung, exakter Ausgangsbestand', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{}', DATEIEN, quelle, `let n = 0; stoere('fsyncSync', (fd) => ist(fd, 'protokoll.jsonl') && ++n >= 4);`);
    expect(r.code).toBe(1);
    expect(r.out).toContain('(EIO: simulierter E/A-Fehler (fsyncSync)); Zielbestand ' + z + ' wiederhergestellt');
    expect(bestand(z)).toEqual(vorher);
  });

  it('Fehler beim Schließen des Journals überspringt keine Bereinigung (Erfolg und Rücksicherung)', () => {
    const io = `stoere('closeSync', (fd) => ist(fd, 'protokoll.jsonl'));`;
    const z = ziel();
    const r = uebernahme(z, '{}', DATEIEN, quelle, io);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Übernahme ins Ziel ${z} abgeschlossen, Bereinigung unvollständig: Protokoll nicht geschlossen: EIO: simulierter E/A-Fehler (closeSync)`);
    for (const f of DATEIEN) expect(leser(join(z, f))).toBe(`neu:${f}`);
    expect(rest(z)).toEqual([]); // Transaktionsordner und Sperre entfernt
    const z2 = ziel();
    const vorher = bestand(z2);
    const r2 = uebernahme(z2, '{ nachDateien: 4 }', DATEIEN, quelle, io);
    expect(r2.code).toBe(1);
    expect(r2.out).toContain('wiederhergestellt (3 Dateien zurückgeschrieben, 1 neue entfernt); Bereinigungsfehler: Protokoll nicht geschlossen: EIO');
    expect(bestand(z2)).toEqual(vorher);
  });

  it('Fehler bei der Sperrbereinigung: gemeldet, Sperre bleibt nur bei gescheitertem Entfernen; übrige Bereinigung erfolgt', () => {
    const z = ziel();
    const r = uebernahme(z, '{}', DATEIEN, quelle, `stoere('unlinkSync', (p) => String(p).endsWith('${SP}'));`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Bereinigung unvollständig: Sperre ${join(z, SP)} nicht entfernt: EIO: simulierter E/A-Fehler (unlinkSync)`);
    expect(rest(z)).toEqual([SP]); // Transaktionsordner entfernt, Sperre gemeldet erhalten
    for (const f of DATEIEN) expect(leser(join(z, f))).toBe(`neu:${f}`);
    const z2 = ziel();
    const vorher = bestand(z2);
    const r2 = uebernahme(z2, '{ nachDateien: 4 }', DATEIEN, quelle, `stoere('closeSync', (fd) => ist(fd, '${SP}'));`);
    expect(r2.code).toBe(1);
    expect(r2.out).toContain('wiederhergestellt (3 Dateien zurückgeschrieben, 1 neue entfernt); Bereinigungsfehler: Sperrdeskriptor nicht geschlossen: EIO: simulierter E/A-Fehler (closeSync)');
    expect(bestand(z2)).toEqual(vorher); // Sperre trotzdem entfernt, eigene Ordner entfernt
  });
});

/**
 * Viertes unabhängiges Review (GRAFIK-04.1.14, GR-53): Datenerhalt vor automatischer Bereinigung. Geprüft werden
 * jeweils Datei- und Verzeichnisbestand, Inhalte, Sicherungserhalt, Sperre, Fehlerstatus und Diagnose.
 */
describe('Fehler- und Bereinigungsstrategie GR-53 (viertes Review)', () => {
  const SP = '.gma-uebernahme.lock';
  const rest = (z: string) => ohneTransaktion(bestand(z));
  const status = (out: string) => (out.match(/STATUS (\S+) (\S+)/) as RegExpMatchArray).slice(1, 3);
  const neueDateien = (z: string) => { for (const f of DATEIEN) expect(leser(join(z, f)), f).toBe(`neu:${f}`); };
  /** Ersetzt den Transaktionsordner durch einen fremden Ordner mit fremd.txt (Austausch vor der Bereinigung). */
  const TAUSCH = `const tauschen = (tx) => { renameSync(tx, tx + '-weg'); mkdirSync(tx); writeFileSync(join(tx, 'fremd.txt'), 'fremd'); console.log('GETAUSCHT ' + tx); };`;
  const getauscht = (out: string) => (out.match(/GETAUSCHT (\S+)/) as RegExpMatchArray)[1] as string;

  it('P1: vor der Bereinigung ausgetauschter Transaktionsordner mit fremdem Inhalt bleibt erhalten (Erfolg und Rücksicherung)', () => {
    for (const st of ['', 'nachDateien: 4,']) {
      const z = ziel();
      const vorher = bestand(z);
      const r = uebernahme(z, `(() => { ${TAUSCH} return { ${st} punkt: (n, i) => { if (n === 'aufraeumen') tauschen(i.tx); } }; })()`);
      expect(r.code).toBe(1);
      const tx = getauscht(r.out);
      expect(leser(join(tx, 'fremd.txt'))).toBe('fremd');
      expect(r.out).toContain(`Transaktionsordner ${tx} ausgetauscht oder nicht als eigener nachweisbar, nicht entfernt`);
      expect(r.out).not.toContain('\nOK');
      if (st) {
        expect(r.out).toContain('wiederhergestellt (3 Dateien zurückgeschrieben, 1 neue entfernt); Bereinigungsfehler:');
        expect(status(r.out)).toEqual(['wiederhergestellt', tx]);
        const nachher = bestand(z);
        for (const k of ohneTransaktion(nachher)) nachher.delete(k);
        expect(nachher).toEqual(vorher);
      } else {
        expect(r.out).toContain(`Übernahme ins Ziel ${z} abgeschlossen, Bereinigung unvollständig:`);
        expect(status(r.out)).toEqual(['bereinigung-unvollstaendig', tx]);
        neueDateien(z);
      }
      expect(existsSync(join(z, SP))).toBe(false);
    }
  });

  it('P1: Austausch des Transaktionsordners beim Schließen des Journals (Reviewfall) löscht den Ersatz nicht', () => {
    const z = ziel();
    const io = `${TAUSCH.replace('const tauschen', 'globalThis.tauschen')}
      const oClose = cfs.closeSync; let getan = false;
      cfs.closeSync = function (fd) { const p = pfadVon.get(fd) ?? ''; const r = oClose.call(this, fd); if (!getan && p.endsWith('protokoll.jsonl')) { getan = true; tauschen(p.slice(0, -'/protokoll.jsonl'.length)); } return r; };
      syncBuiltinESMExports();`;
    const r = uebernahme(z, '{}', DATEIEN, quelle, io);
    expect(r.code).toBe(1);
    const tx = getauscht(r.out);
    expect(leser(join(tx, 'fremd.txt'))).toBe('fremd');
    expect(r.out).toContain(`Bereinigung unvollständig: Transaktionsordner ${tx} ausgetauscht oder nicht als eigener nachweisbar, nicht entfernt`);
    neueDateien(z);
  });

  it('P1: fremde Dateien im Transaktionsordner (neue Datei, ersetzte Staging-Datei) werden nicht entfernt, Pfad gemeldet', () => {
    const z = ziel();
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'aufraeumen') { writeFileSync(join(i.tx, 'neu', 'fremd.txt'), 'fremd'); fremdErsetzen(join(i.tx, 'neu', 'a', 'eins.txt'), 'FREMD'); } } }`);
    expect(r.code).toBe(1);
    const [st, tx] = status(r.out);
    expect(st).toBe('bereinigung-unvollstaendig');
    expect(r.out).toContain(`Datei ${join(tx as string, 'neu', 'a', 'eins.txt')}: ausgetauscht oder nicht als eigene nachweisbar, nicht entfernt`);
    expect(r.out).toContain(`Zur Sichtung erhalten: ${tx}`);
    expect(leser(join(tx as string, 'neu', 'fremd.txt'))).toBe('fremd');
    expect(leser(join(tx as string, 'neu', 'a', 'eins.txt'))).toBe('FREMD');
    expect(existsSync(join(tx as string, 'neu', 'b', 'drei.txt'))).toBe(false); // eigene Staging-Datei entfernt
    neueDateien(z);
  });

  it('Anlegen von Zielordner und Sperre: Fehler bei mkdir und open der Sperre hinterlassen keine eigenen Ordner', () => {
    for (const [io, erwartet] of [
      ["stoere('mkdirSync', (p) => String(p) === Z);", 'EIO: simulierter E/A-Fehler (mkdirSync)'],
      [`stoere('openSync', (p) => String(p).endsWith('${SP}'));`, 'EIO: simulierter E/A-Fehler (openSync)'],
    ] as const) {
      const basisOrdner = join(tmp, `nz${++nr}`);
      const z = join(basisOrdner, 'a', 'b');
      const r = uebernahme(z, '{}', DATEIEN, quelle, `const Z = process.argv[2]; ${io}`);
      expect(r.code).toBe(1);
      expect(r.out).toContain(`Übernahme fehlgeschlagen vor dem Staging (${erwartet}); Ziel ${z} unverändert.`);
      expect(status(r.out)).toEqual(['unveraendert', '-']);
      expect(existsSync(basisOrdner)).toBe(false); // alle selbst angelegten Ordner einzeln entfernt
    }
  });

  it('Öffnen eines angelegten Zielordners scheitert: Ordner nicht nachweisbar, bleibt, Verzeichnisbestand gemeldet', () => {
    const z = join(tmp, `nz${++nr}`);
    const r = uebernahme(z, '{}', DATEIEN, quelle, `const Z = process.argv[2]; let k = 0; stoere('openSync', (p) => String(p) === Z && ++k === 1);`);
    expect(r.code).toBe(1);
    expect(r.out).toContain(`Übernahme fehlgeschlagen vor dem Staging (EIO: simulierter E/A-Fehler (openSync)); Ziel ${z}: Dateibestand unverändert, Verzeichnisbestand NICHT wiederhergestellt (Verzeichnis ${z}: ausgetauscht oder nicht als eigenes nachweisbar, nicht entfernt).`);
    expect(status(r.out)).toEqual(['unvollstaendig', '-']);
    expect(readdirSync(z)).toEqual([]);
  });

  it('Schließen sämtlicher Deskriptortypen scheitert: gemeldet, nie Status 0, Bereinigung trotzdem vollständig', () => {
    const faelle: Array<[string, string, string]> = [
      ['Zielordner', "(p) => p === join(Z, 'neu', 'x')", 'Verzeichnisdeskriptor ZIEL/neu/x nicht geschlossen'],
      ['Transaktionsordner', '(p) => /\\.gma-uebernahme-\\w+$/.test(p)', 'Verzeichnisdeskriptor ZIEL/.gma-uebernahme-'],
      ['Ordner im Transaktionsordner', "(p) => p.includes('.gma-uebernahme-') && p.endsWith('/neu')", '/neu nicht geschlossen'],
      ['Staging-Datei', "(p) => p.includes('.gma-uebernahme-') && p.includes('/neu/') && p.endsWith('vier.txt')", '/neu/neu/x/vier.txt nicht geschlossen'],
      ['Sicherung', "(p) => p.includes('.gma-uebernahme-') && p.includes('/alt/') && p.endsWith('eins.txt')", '/alt/a/eins.txt nicht geschlossen'],
      ['Protokoll', "(p) => p.endsWith('protokoll.jsonl')", 'Protokoll nicht geschlossen'],
      ['Sperre', `(p) => p.endsWith('${SP}')`, 'Sperrdeskriptor nicht geschlossen'],
    ];
    for (const [name, wenn, erwartet] of faelle) {
      const z = ziel();
      const r = uebernahme(z, '{}', DATEIEN, quelle, `const Z = process.argv[2]; stoere('closeSync', (fd) => (${wenn})(pfadVon.get(fd) ?? ''));`);
      expect(r.code, name).toBe(1);
      expect(r.out, name).toContain(`Übernahme ins Ziel ${z} abgeschlossen, Bereinigung unvollständig:`);
      expect(r.out, name).toContain(erwartet.replace('ZIEL', z));
      expect(status(r.out)[0], name).toBe('bereinigung-unvollstaendig');
      neueDateien(z);
      expect(rest(z), name).toEqual([]); // entfernt wird vor dem Schließen: kein Rückstand
    }
    // Quarantäne in der Rücksicherung
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{ nachDateien: 4 }', DATEIEN, quelle, `stoere('closeSync', (fd) => (pfadVon.get(fd) ?? '').includes('/quarantaene/'));`);
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/wiederhergestellt \(3 Dateien zurückgeschrieben, 1 neue entfernt\); Bereinigungsfehler: Dateideskriptor \S+\/quarantaene\/\d+\/inhalt nicht geschlossen/);
    expect(bestand(z)).toEqual(vorher);
  });

  it('fehlgeschlagene verzögerte Verzeichnisbereinigung: kein „wiederhergestellt“, wenn ein zuvor fehlender Ordner bleibt', () => {
    const z = join(tmp, `nz${++nr}`, 'ziel');
    const r = uebernahme(z, '{ nachDateien: 2 }', DATEIEN, quelle, `const Z = process.argv[2]; stoere('rmdirSync', (p) => String(p) === Z);`);
    expect(r.code).toBe(1);
    expect(r.out).not.toContain('wiederhergestellt (');
    expect(r.out).toContain(`Rücksicherung UNVOLLSTÄNDIG (1 Fehler: Verzeichnis ${z}: EIO: simulierter E/A-Fehler (rmdirSync))`);
    expect(r.out).toContain('Dateibestand zurückgeschrieben (0 Dateien zurückgeschrieben, 2 neue entfernt), Transaktionsordner entfernt');
    expect(status(r.out)).toEqual(['unvollstaendig', '-']);
    expect(readdirSync(z)).toEqual([]); // Datei-, Transaktions- und Sperrbestand vollständig entfernt, nur der Ordner bleibt
    // nicht verzögerter Ordner: Sicherung bleibt
    const z2 = ziel();
    const r2 = uebernahme(z2, '{ nachDateien: 6, punkt: (n) => { if (n === "vor-abschluss") throw new Error("Abbruch"); } }', DATEIEN, quelle, `stoere('rmdirSync', (p) => String(p).endsWith('/neu/y'));`);
    expect(r2.code).toBe(1);
    expect(r2.out).toContain(`Rücksicherung UNVOLLSTÄNDIG (1 Fehler: Verzeichnis ${join(z2, 'neu/y')}: EIO: simulierter E/A-Fehler (rmdirSync))`);
    expect(existsSync(sicherung(r2.out))).toBe(true);
  });

  /** Teilwrites: höchstens ein Byte je Aufruf (auch für die frühere Zeichenketten-Signatur). */
  const TEILWRITE = (endung: string, modus: 'eins' | 'null' | 'dann-fehler') => `
    const oW = cfs.writeSync; let k = 0;
    cfs.writeSync = function (fd, b, ...r) {
      if (!ist(fd, ${JSON.stringify(endung)})) return oW.call(this, fd, b, ...r);
      k++;
      if (${JSON.stringify(modus)} === 'null') return 0;
      if (${JSON.stringify(modus)} === 'dann-fehler' && k > 1) throw Object.assign(new Error('EIO: simulierter E/A-Fehler (writeSync)'), { code: 'EIO' });
      const n = ${JSON.stringify(modus)} === 'dann-fehler' ? 2 : 1;
      if (typeof b === 'string') return oW.call(this, fd, b.slice(0, n));
      const [off = 0, len = b.length - off] = r;
      return oW.call(this, fd, b, off, Math.min(len, n));
    };
    syncBuiltinESMExports();`;

  it('Teilwrites werden fortgesetzt: vollständige Sperrkennung und gültiges JSONL', () => {
    const z = ziel();
    const r = uebernahme(z, `{ punkt: (n) => { if (n === 'vor-abschluss') console.log('SPERRE ' + JSON.stringify(fs.readFileSync(join(z, '${SP}'), 'utf8'))); } }`, DATEIEN, quelle, TEILWRITE(SP, 'eins'));
    expect(r.out).toMatch(/SPERRE "\d+-[0-9a-f]{12}\\n"/);
    expect(r.out.trim().split('\n').at(-1)).toBe('OK');
    const z2 = ziel();
    const r2 = uebernahme(z2, `{ punkt: (n, i) => { if (n === 'rueck-vor-wiederherstellen' && i.f === 'a/eins.txt') throw new Error('Rücksicherung gestört'); if (n === 'vor-abschluss') throw new Error('Abbruch'); } }`, DATEIEN, quelle, TEILWRITE('protokoll.jsonl', 'eins'));
    expect(r2.code).toBe(1);
    const zeilen = leser(join(sicherung(r2.out), 'protokoll.jsonl')).trim().split('\n').map((l) => JSON.parse(l));
    expect(zeilen.map((e) => e.schritt).at(-1)).toBe('rueck-unvollstaendig');
    expect(zeilen.filter((e) => e.schritt === 'installiert')).toHaveLength(6);
  });

  it('Nullfortschritt und Fehler nach Teilwrite: kontrollierter Abbruch ohne Endlosschleife, Status korrekt', () => {
    const z = ziel();
    const vorher = bestand(z);
    const r = uebernahme(z, '{}', DATEIEN, quelle, TEILWRITE(SP, 'null'));
    expect(r.code).toBe(1);
    expect(r.out).toMatch(/konnte nicht initialisiert werden \(kein Schreibfortschritt nach 0 von \d+ Bytes\); keine Übernahme, Ziel \S+ unverändert; Sperre entfernt\./);
    expect(bestand(z)).toEqual(vorher);
    const z2 = ziel();
    const r2 = uebernahme(z2, '{}', DATEIEN, quelle, TEILWRITE('protokoll.jsonl', 'null'));
    expect(r2.code).toBe(1);
    expect(r2.out).toMatch(/Übernahme fehlgeschlagen \(kein Schreibfortschritt nach 0 von \d+ Bytes\); Zielbestand \S+ wiederhergestellt \(0 Dateien zurückgeschrieben, 0 neue entfernt\)\./);
    expect(bestand(z2)).toEqual(vorher);
    const z3 = ziel();
    const r3 = uebernahme(z3, '{}', DATEIEN, quelle, TEILWRITE('protokoll.jsonl', 'dann-fehler'));
    expect(r3.code).toBe(1);
    expect(r3.out).toMatch(/Übernahme fehlgeschlagen \(EIO: simulierter E\/A-Fehler \(writeSync\) \(nach 2 von \d+ Bytes\)\); Zielbestand \S+ wiederhergestellt/);
    expect(bestand(z3)).toEqual(vorher);
    expect(status(r3.out)[0]).toBe('wiederhergestellt');
  });

  it('unvollständige Rücksicherung mit zusätzlichen Bereinigungsfehlern: alles gemeldet, Sicherung erhalten, kein Fehler verdrängt', () => {
    const z = ziel();
    const io = `stoere('unlinkSync', (p) => String(p).endsWith('${SP}')); stoere('closeSync', (fd) => ist(fd, 'protokoll.jsonl'));`;
    const r = uebernahme(z, `{ punkt: (n, i) => { if (n === 'rueck-vor-wiederherstellen' && i.f === 'a/zwei.txt') throw new Error('Rücksicherung gestört'); if (n === 'vor-abschluss') throw new Error('Abbruch'); } }`, DATEIEN, quelle, io);
    expect(r.code).toBe(1);
    expect(r.out).toContain('Übernahme fehlgeschlagen (Abbruch); Rücksicherung UNVOLLSTÄNDIG (1 Fehler: Rücksicherung a/zwei.txt: Rücksicherung gestört)');
    expect(r.out).toContain('Protokoll nicht geschlossen: EIO: simulierter E/A-Fehler (closeSync)');
    expect(r.out).toContain(`Sperre ${join(z, SP)} nicht entfernt: EIO: simulierter E/A-Fehler (unlinkSync)`);
    const tx = sicherung(r.out);
    expect(status(r.out)).toEqual(['unvollstaendig', tx]);
    expect(leser(join(tx, 'alt', 'a/zwei.txt'))).toBe('alt:a/zwei.txt');
    expect(existsSync(join(z, SP))).toBe(true);
  });

  it('regulärer Ablauf: Erfolg ohne Meldung und ohne Rückstände, Wiederholung ebenso', () => {
    const z = join(tmp, `nz${++nr}`, 'neu-angelegt');
    for (let k = 0; k < 2; k++) {
      const r = uebernahme(z);
      expect(r.out.trim()).toBe('OK');
      expect(r.code).toBe(0);
      neueDateien(z);
      expect(rest(z)).toEqual([]);
    }
  });
});
