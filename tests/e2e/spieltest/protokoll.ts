// Protokoll des Spieltests: je Welt eine JSON-Datei (nach jedem Abschnitt gesichert), am Ende JSON und Markdown über alle Welten.
import type { WeltId } from '../../../src/world/welten';

export type MissionsArt = 'auftrag' | 'spezialmission' | 'geschichte' | 'raetsel';

export interface MissionsEintrag {
  art: MissionsArt;
  id: string;
  titel: string;
  lehrkraft: string;
  stufe: number;
  ergebnis: 'geschafft' | 'abgebrochen';
  aufgaben: number;
  kernaufgaben: number;
  xp: number;
  stern: boolean | null;
  sekunden: number;
}

export interface Fehler {
  minute: number;
  abschnitt: string;
  meldung: string;
  bild: string | null;
}

export interface WeltProtokoll {
  welt: WeltId;
  /** Zeitpunkte in Millisekunden (Date.now). */
  start: number;
  ende: number;
  /** false, solange der Lauf nicht regulär zu Ende ging (Absturz des Testprozesses). */
  vollstaendig: boolean;
  runden: number;
  missionen: MissionsEintrag[];
  aufgaben: { gesamt: number; falscheAntworten: number; hinweise: number; musterloesungen: number; antwortformen: Record<string, number>; familien: Record<string, number> };
  /** Je angesprochener Lehrkraft die Seiten, von denen aus der Dialog aufging. */
  lehrkraefte: Record<string, string[]>;
  lehrkraefteGesamt: number;
  spezialmissionenGesamt: number;
  geschichtenGesamt: number;
  laufwegPx: number;
  teleports: number;
  spielstandGeladen: number;
  weltwechsel: number;
  buchGeprueft: number;
  neuBegonnen: number;
  fehler: Fehler[];
  konsole: { minute: number; text: string }[];
  hinweise: string[];
  bilder: string[];
}

export const leeresProtokoll = (welt: WeltId): WeltProtokoll => ({
  welt, start: Date.now(), ende: Date.now(), vollstaendig: false, runden: 0, missionen: [],
  aufgaben: { gesamt: 0, falscheAntworten: 0, hinweise: 0, musterloesungen: 0, antwortformen: {}, familien: {} },
  lehrkraefte: {}, lehrkraefteGesamt: 0, spezialmissionenGesamt: 0, geschichtenGesamt: 0,
  laufwegPx: 0, teleports: 0, spielstandGeladen: 0, weltwechsel: 0, buchGeprueft: 0, neuBegonnen: 0, fehler: [], konsole: [], hinweise: [], bilder: [],
});

const verschiedene = (p: WeltProtokoll, art: MissionsArt): number => new Set(p.missionen.filter((m) => m.art === art && m.ergebnis === 'geschafft').map((m) => m.id)).size;
const stufe = (p: WeltProtokoll, s: number): number => p.missionen.filter((m) => m.art === 'auftrag' && m.stufe === s && m.ergebnis === 'geschafft').length;
const zelle = (s: string): string => s.replace(/\s+/g, ' ').replaceAll('|', '\\|').slice(0, 400);

/** Zusammenfassung als Markdown. */
export function alsMarkdown(welten: readonly WeltProtokoll[], solMinuten: number): string {
  const sekunden = welten.length ? (Math.max(...welten.map((w) => w.ende)) - Math.min(...welten.map((w) => w.start))) / 1000 : 0;
  const summe = (f: (p: WeltProtokoll) => number): number => welten.reduce((s, p) => s + f(p), 0);
  const zeile = (name: string, f: (p: WeltProtokoll) => string | number, gesamt: string | number): string => `| ${name} | ${welten.map(f).join(' | ')} | ${gesamt} |`;
  const zahl = (name: string, f: (p: WeltProtokoll) => number): string => zeile(name, f, summe(f));
  const von = (name: string, ist: (p: WeltProtokoll) => number, alle: (p: WeltProtokoll) => number): string => zeile(name, (p) => `${ist(p)} von ${alle(p)}`, `${summe(ist)} von ${summe(alle)}`);
  const fehler = welten.flatMap((p) => p.fehler.map((f) => ({ welt: p.welt, ...f })));
  const konsole = welten.flatMap((p) => p.konsole.map((k) => ({ welt: p.welt, ...k })));
  const unfertig = welten.filter((p) => !p.vollstaendig).map((p) => p.welt);
  return [
    '# Protokoll Spieltest', '',
    `- Beginn: ${welten.length ? new Date(Math.min(...welten.map((w) => w.start))).toISOString() : 'kein Lauf'}`,
    `- Laufzeit (Wanduhr): ${(sekunden / 60).toFixed(1)} Minuten, verlangt ${solMinuten}`,
    `- Fehler: ${fehler.length}, Konsolenfehler: ${konsole.length}`,
    ...(unfertig.length ? [`- Nicht regulär beendet: ${unfertig.join(', ')}`] : []), '',
    `| | ${welten.map((p) => p.welt).join(' | ')} | Gesamt |`, `|---|${welten.map(() => '---:|').join('')}---:|`,
    zeile('Laufzeit in Minuten', (p) => ((p.ende - p.start) / 60_000).toFixed(1), '–'),
    zahl('Missionen geschafft', (p) => p.missionen.filter((m) => m.ergebnis === 'geschafft').length),
    zahl('Missionen absichtlich abgebrochen', (p) => p.missionen.filter((m) => m.ergebnis === 'abgebrochen').length),
    ...[1, 2, 3].map((s) => zahl(`Aufträge Stufe ${s}`, (p) => stufe(p, s))),
    von('Lehrkräfte angesprochen', (p) => Object.keys(p.lehrkraefte).length, (p) => p.lehrkraefteGesamt),
    von('Spezialmissionen', (p) => verschiedene(p, 'spezialmission'), (p) => p.spezialmissionenGesamt),
    von('Geschichten', (p) => verschiedene(p, 'geschichte'), (p) => p.geschichtenGesamt),
    zahl('Zugangsrätsel', (p) => verschiedene(p, 'raetsel')),
    zahl('Aufgaben bearbeitet', (p) => p.aufgaben.gesamt),
    zahl('davon Kernaufgaben', (p) => p.missionen.reduce((s, m) => s + m.kernaufgaben, 0)),
    zahl('falsche Antworten', (p) => p.aufgaben.falscheAntworten),
    zahl('Hinweise', (p) => p.aufgaben.hinweise),
    zahl('Musterlösungen', (p) => p.aufgaben.musterloesungen),
    zahl('Laufweg per Tastatur in px', (p) => Math.round(p.laufwegPx)),
    zahl('Teleports', (p) => p.teleports),
    zahl('Spielstand gesichert und geladen', (p) => p.spielstandGeladen),
    zahl('Weltwechsel', (p) => p.weltwechsel),
    zahl('Abenteuerbuch geprüft', (p) => p.buchGeprueft),
    zahl('Neu begonnen', (p) => p.neuBegonnen), '',
    '## Fehler', '',
    ...(fehler.length ? ['| Welt | Minute | Abschnitt | Meldung | Bild |', '|---|---:|---|---|---|', ...fehler.map((f) => `| ${f.welt} | ${f.minute} | ${zelle(f.abschnitt)} | ${zelle(f.meldung)} | ${f.bild ?? ''} |`)] : ['Keine.']), '',
    '## Konsolenfehler', '',
    ...(konsole.length ? ['| Welt | Minute | Text |', '|---|---:|---|', ...konsole.map((k) => `| ${k.welt} | ${k.minute} | ${zelle(k.text)} |`)] : ['Keine.']), '',
    '## Missionen', '',
    '| Welt | Art | Kennung | Titel | Stufe | Ergebnis | Aufgaben | XP | Stern | Sekunden |', '|---|---|---|---|---:|---|---:|---:|---|---:|',
    ...welten.flatMap((p) => p.missionen.map((m) => `| ${p.welt} | ${m.art} | ${m.id} | ${zelle(m.titel)} | ${m.stufe} | ${m.ergebnis} | ${m.aufgaben} | ${m.xp} | ${m.stern === null ? '–' : m.stern ? 'ja' : 'nein'} | ${m.sekunden} |`)), '',
    '## Lehrkräfte und Seiten', '',
    ...welten.flatMap((p) => Object.entries(p.lehrkraefte).map(([id, s]) => `- ${id}: ${s.join(', ')}`)), '',
    '## Anmerkungen', '',
    ...(welten.some((p) => p.hinweise.length) ? welten.flatMap((p) => p.hinweise.map((h) => `- ${p.welt}: ${zelle(h)}`)) : ['Keine.']), '',
    '## Bilder', '', ...welten.flatMap((p) => p.bilder.map((b) => `- ${b}`)), '',
  ].join('\n');
}
