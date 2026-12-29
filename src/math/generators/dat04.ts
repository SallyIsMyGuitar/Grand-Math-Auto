// M05-DAT-04: Vierfeldertafel ausfüllen und auswerten (GW5-50, Frau Zufall).
// LehrplanPLUS Realschule 5, Lernbereich 6.
//
// Tafel mit zwei Merkmalen, Zeilen- und Spaltensummen sowie Gesamtzahl. Gesucht ist das Feld mit „?“; leere Felder
// sind ebenfalls unbekannt. Ein Löser über die sechs Summenbeziehungen stellt sicher, dass das gesuchte Feld eindeutig
// bestimmbar ist, und liefert die Rechenschritte in der Reihenfolge, in der sie möglich sind.
// Niveau 1: nur das gesuchte Feld fehlt (ein Rechenschritt).
// Niveau 2: drei Felder fehlen, das gesuchte braucht zwei Schritte.
// Niveau 3: Angaben nur im Text, die Tafel ist leer; das gesuchte Feld braucht mindestens zwei Schritte.

import type { TabelleFigure } from '../types';
import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { satz, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-DAT-04';

interface Kontext {
  readonly id: string;
  readonly einleitung: string;
  readonly zeilen: readonly [string, string];
  readonly spalten: readonly [string, string];
  readonly ding: string;
  /** Kleinste und größte sinnvolle Gesamtzahl. */
  readonly gesamt: readonly [number, number];
  /** Beschreibung eines Feldes in Worten (Zeile z, Spalte s; 2 = gesamt). */
  readonly feld: (z: number, s: number) => string;
}

function kontext(id: string, einleitung: string, zeilen: [string, string], spalten: [string, string], ding: string, zw: [string, string], sw: [string, string], alle: string, gesamt: readonly [number, number]): Kontext {
  return {
    id, einleitung, zeilen, spalten, ding, gesamt,
    feld: (z, s) => {
      if (z === 2 && s === 2) return `${alle} insgesamt`;
      if (z === 2) return `${alle}, die ${sw[s]}`;
      if (s === 2) return `${zw[z]} insgesamt`;
      return `${zw[z]}, die ${sw[s]}`;
    },
  };
}

const KONTEXTE: readonly Kontext[] = [
  kontext('haustier', 'In der Klasse 7c wurde gefragt, wer ein Haustier hat.', ['Mädchen', 'Jungen'], ['mit Haustier', 'ohne Haustier'], 'Kinder', ['Mädchen', 'Jungen'], ['ein Haustier haben', 'kein Haustier haben'], 'Kinder', [18, 32]),
  kontext('schwimmen', 'Im Schwimmkurs des Freibads wurde notiert, wer schon schwimmen kann.', ['Kinder', 'Erwachsene'], ['Schwimmer', 'Nichtschwimmer'], 'Personen', ['Kinder', 'Erwachsene'], ['schwimmen können', 'nicht schwimmen können'], 'Personen', [8, 40]),
  kontext('fahrrad', 'Auf dem Pausenhof wurden Kinder gefragt, ob sie mit dem Fahrrad zur Schule kommen.', ['7. Klassen', '8. Klassen'], ['mit Fahrrad', 'ohne Fahrrad'], 'Kinder', ['Kinder der 7. Klassen', 'Kinder der 8. Klassen'], ['mit dem Fahrrad kommen', 'nicht mit dem Fahrrad kommen'], 'Kinder', [20, 76]),
  kontext('verein', 'Im Sportverein spielt jedes Kind entweder Fußball oder Handball.', ['Mädchen', 'Jungen'], ['Fußball', 'Handball'], 'Kinder', ['Mädchen', 'Jungen'], ['Fußball spielen', 'Handball spielen'], 'Kinder', [20, 76]),
];

type Gitter = number[][]; // 3 × 3, Index 2 = Summe

function tafel(rand: RandomSource): Gitter {
  const [a, b, c, d] = [rand.int(2, 19), rand.int(2, 19), rand.int(2, 19), rand.int(2, 19)];
  return [
    [a, b, a + b],
    [c, d, c + d],
    [a + c, b + d, a + b + c + d],
  ];
}

const ZELLEN: readonly [number, number][] = [0, 1, 2].flatMap((z) => [0, 1, 2].map((s) => [z, s] as [number, number]));
const key = (z: number, s: number): number => z * 3 + s;

interface Schritt {
  readonly z: number;
  readonly s: number;
  readonly text: string;
  readonly formel: string;
}

/** Bestimmt unbekannte Felder schrittweise; liefert Schritte bis zum Zielfeld oder null, wenn es unbestimmbar ist. */
function loese(g: Gitter, unbekannt: ReadonlySet<number>, ziel: number, k: Kontext): { schritte: Schritt[]; tiefe: number } | null {
  const offen = new Set(unbekannt);
  const schritte: Schritt[] = [];
  let runde = 0;
  // Gleichungen: Zeile z (x0 + x1 = x2) und Spalte s (y0 + y1 = y2).
  const gleichungen: [number, number][][] = [
    ...[0, 1, 2].map((z) => [[z, 0], [z, 1], [z, 2]] as [number, number][]),
    ...[0, 1, 2].map((s) => [[0, s], [1, s], [2, s]] as [number, number][]),
  ];
  while (offen.has(ziel)) {
    runde += 1;
    const neu: Schritt[] = [];
    for (const gl of gleichungen) {
      const fehlend = gl.filter(([z, s]) => offen.has(key(z, s)));
      if (fehlend.length !== 1) continue;
      const [fz, fs] = fehlend[0]!;
      if (neu.some((n) => n.z === fz && n.s === fs)) continue;
      const [[z0, s0], [z1, s1], [z2, s2]] = gl as [[number, number], [number, number], [number, number]];
      const wert = (z: number, s: number): number => g[z]![s]!;
      const zeile = z0 === z1;
      const was = zeile ? `Zeile „${fz === 2 ? 'gesamt' : k.zeilen[fz]}“` : `Spalte „${fs === 2 ? 'gesamt' : k.spalten[fs]}“`;
      let formel: string;
      if (fz === z2 && fs === s2) formel = `${wert(z0, s0)} + ${wert(z1, s1)} = ${wert(z2, s2)}`;
      else {
        const anderes = fz === z0 && fs === s0 ? wert(z1, s1) : wert(z0, s0);
        formel = `${wert(z2, s2)} - ${anderes} = ${wert(fz, fs)}`;
      }
      neu.push({ z: fz, s: fs, text: `${was}: ${k.feld(fz, fs)}`, formel });
    }
    if (neu.length === 0) return null;
    for (const n of neu) offen.delete(key(n.z, n.s));
    schritte.push(...neu);
  }
  // Nur die für das Ziel nötigen Schritte behalten wäre aufwendig; alle Schritte bis zum Ziel sind nachvollziehbar.
  const bisZiel = schritte.slice(0, schritte.findIndex((x) => key(x.z, x.s) === ziel) + 1);
  return { schritte: bisZiel, tiefe: runde };
}

function figur(k: Kontext, g: Gitter, unbekannt: ReadonlySet<number>, ziel: number): TabelleFigure {
  const zelle = (z: number, s: number): string => (key(z, s) === ziel ? '?' : unbekannt.has(key(z, s)) ? '' : String(g[z]![s]));
  return {
    kind: 'tabelle',
    spalten: ['', k.spalten[0], k.spalten[1], 'gesamt'],
    zeilen: [0, 1, 2].map((z) => [z === 2 ? 'gesamt' : k.zeilen[z]!, zelle(z, 0), zelle(z, 1), zelle(z, 2)]),
  };
}

function aufgabe(rand: RandomSource, variant: string, anzahlUnbekannt: number, tiefeOk: (t: number) => boolean, ausText: boolean): ZwDraft {
  for (let versuch = 0; versuch < 200; versuch++) {
    const k = rand.pick(KONTEXTE);
    const g = tafel(rand);
    if (g[2]![2]! < k.gesamt[0] || g[2]![2]! > k.gesamt[1]) continue;
    const gewaehlt = waehle(rand, ZELLEN.map(([z, s]) => key(z, s)), anzahlUnbekannt);
    const ziel = gewaehlt[0]!;
    const unbekannt = new Set(ausText ? ZELLEN.map(([z, s]) => key(z, s)).filter((x) => !new Set(gewaehlt.slice(1)).has(x) || x === ziel) : gewaehlt);
    // Bei Textaufgaben sind die „gewählten“ Felder außer dem Ziel die bekannten Angaben.
    const bekannt = ausText ? gewaehlt.slice(1) : [];
    const l = loese(g, unbekannt, ziel, k);
    if (!l || !tiefeOk(l.tiefe)) continue;
    const zz = Math.floor(ziel / 3);
    const zs = ziel % 3;
    const wert = g[zz]![zs]!;
    const angaben = bekannt.map((x) => `${k.feld(Math.floor(x / 3), x % 3)}: ${g[Math.floor(x / 3)]![x % 3]}`);
    const prompt = ausText
      ? `${k.einleitung} Bekannt ist: ${angaben.join('; ')}. Trage die Angaben in Gedanken in die Vierfeldertafel ein und bestimme die Anzahl im Feld mit dem Fragezeichen (${k.feld(zz, zs)}).`
      : `${k.einleitung} Die Vierfeldertafel ist unvollständig. Bestimme die Anzahl im Feld mit dem Fragezeichen (${k.feld(zz, zs)}).`;
    return {
      variant,
      params: { kontext: k.id, werte: g.flat(), ziel, unbekannt: [...unbekannt].sort((a, b) => a - b) },
      prompt,
      figure: figur(k, g, unbekannt, ziel),
      antwort: { art: 'zahl', wert },
      hint1: { text: 'In jeder Zeile und in jeder Spalte ergeben die beiden ersten Zahlen zusammen die Zahl in der Spalte bzw. Zeile „gesamt“.', formula: null },
      hint2: {
        text: l.tiefe === 1 ? `Nutze die ${l.schritte[0]!.text.split(':')[0]}.` : `Bestimme zuerst ein anderes fehlendes Feld: ${l.schritte[0]!.text}.`,
        formula: null,
      },
      solution: [...l.schritte.map((st) => ({ text: `${st.text}:`, formula: st.formel })), satz(`Im Feld mit dem Fragezeichen steht ${wert}.`)],
    };
  }
  throw new Error(`${GENERATOR_ID}: keine passende Tafel gefunden`);
}

export const dat04 = zwGenerator(GENERATOR_ID, 'RS-M5-LB6', 5, [
  (r) => aufgabe(r, 'ein-feld', 1, (t) => t === 1, false),
  (r) => aufgabe(r, 'zwei-schritte', 3, (t) => t === 2, false),
  (r) => aufgabe(r, 'aus-text', 5, (t) => t >= 2, true),
]);
