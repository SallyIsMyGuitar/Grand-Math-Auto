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
    const { writeFileSync, renameSync, mkdirSync, rmdirSync, rmSync, symlinkSync, unlinkSync } = fs;
    const [q, z] = [process.argv[1], process.argv[2]];
    const dateien = JSON.parse(process.argv[3]);
    const zaehler = {};
    const nth = (name, k) => (zaehler[name] = (zaehler[name] ?? 0) + 1) === k;
    const fremdErsetzen = (p, inhalt) => { const t = p + '.fremd-tmp'; writeFileSync(t, inhalt); renameSync(t, p); };
    const stoerung = ${stoerung};
    try { uebernehmen(q, z, dateien, stoerung); console.log('OK'); } catch (e) { console.log(e.message); process.exit(1); }`;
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
