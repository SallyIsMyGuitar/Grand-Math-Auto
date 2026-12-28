// Frau Maß in Termstadt: Vorsilben (M07-ZEH-01, GW7-07) und Zehnerpotenzen bei Größen (M07-ZEH-02, GW7-08).
//
// ZEH-01  Niveau 1: Vorsilben Tera bis Piko und Zehnerpotenz bzw. Zahlwort. Niveau 2: alle Vorsilben Exa bis Atto,
//         Kurzzeichen. Niveau 3: zwischen zwei Vorsilben umrechnen (vernetzend); Größen vergleichen.
// ZEH-02  Niveau 1: Zahlen mit Zehnerpotenz schreiben und lesen. Niveau 2: Größen in der Grundeinheit; Zahlwörter.
//         Niveau 3: Größen umrechnen (vernetzend); Kommaschreibweise mit Zehnerpotenz; Stapelaufgabe (vernetzend).

import type { RandomSource } from '../../random';
import { LB7, dez, dezK, eine, m07, optionen, r, satz, schritt, tip, waehle, z } from './helpers';
import type { ZwDraft } from './helpers';

interface Vorsilbe {
  readonly name: string;
  readonly kurz: string;
  readonly tex: string;
  readonly hoch: number;
  readonly wort: string;
}

const v = (name: string, kurz: string, hoch: number, wort: string, tex = kurz): Vorsilbe => ({ name, kurz, tex, hoch, wort });
const VORSILBEN: readonly Vorsilbe[] = [
  v('Exa', 'E', 18, 'Trillion'),
  v('Peta', 'P', 15, 'Billiarde'),
  v('Tera', 'T', 12, 'Billion'),
  v('Giga', 'G', 9, 'Milliarde'),
  v('Mega', 'M', 6, 'Million'),
  v('Kilo', 'k', 3, 'Tausend'),
  v('Milli', 'm', -3, 'Tausendstel'),
  v('Mikro', 'µ', -6, 'Millionstel', '\\mu'),
  v('Nano', 'n', -9, 'Milliardstel'),
  v('Piko', 'p', -12, 'Billionstel'),
  v('Femto', 'f', -15, 'Billiardstel'),
  v('Atto', 'a', -18, 'Trillionstel'),
];
const GAENGIG = VORSILBEN.filter((x) => Math.abs(x.hoch) <= 12);

const EINHEITEN = [
  { name: 'Meter', kurz: 'm' },
  { name: 'Gramm', kurz: 'g' },
  { name: 'Watt', kurz: 'W' },
  { name: 'Byte', kurz: 'B' },
] as const;

const eTex = (s: Vorsilbe | null, einheit: string): string => (s === null ? `\\text{ ${einheit}}` : s.tex.startsWith('\\') ? `\\,${s.tex}\\text{${einheit}}` : `\\text{ ${s.kurz}${einheit}}`);
const zehn = (n: number): string => `10^{${n}}`;

/** Zehnerpotenz als ausgeschriebene Zahl (Klartext). */
function ausgeschrieben(hoch: number): string {
  return hoch >= 0 ? `1${'0'.repeat(hoch)}` : `0,${'0'.repeat(-hoch - 1)}1`;
}

function vorsilbeHoch(pool: readonly Vorsilbe[], variant: string) {
  return (rand: RandomSource): ZwDraft => {
    const s = rand.pick(pool);
    const e = s.hoch < 0 ? rand.pick(EINHEITEN.slice(0, 2)) : rand.pick(EINHEITEN);
    return {
      variant,
      params: { vorsilbe: s.name, hoch: s.hoch, grundeinheit: e.kurz },
      prompt: `Gib die Hochzahl an: Mit welcher Zehnerpotenz rechnest du 1 ${s.name}${e.name.toLowerCase()} (1 ${s.kurz}${e.kurz}) in ${e.name} um?`,
      promptFormula: `1${eTex(s, e.kurz)} = 10^{\\square}${eTex(null, e.kurz)}`,
      antwort: { art: 'hochzahl', basis: '10', wert: s.hoch },
      hint1: tip(`Die Vorsilbe „${s.name}“ steht für das Zahlwort „${s.wort}“.`),
      hint2: tip(s.hoch > 0 ? 'Zähle die Nullen der ausgeschriebenen Zahl.' : 'Zähle die Stellen nach dem Komma. Die Hochzahl ist negativ.'),
      solution: [satz(`${s.name} bedeutet ${s.wort}: ${ausgeschrieben(s.hoch)}.`), schritt('Als Zehnerpotenz:', `1${eTex(s, e.kurz)} = ${zehn(s.hoch)}${eTex(null, e.kurz)}`)],
    };
  };
}

function zahlwort(rand: RandomSource): ZwDraft {
  const [s, ...andere] = waehle(rand, GAENGIG, 4) as [Vorsilbe, ...Vorsilbe[]];
  const umgekehrt = rand.bool();
  return {
    variant: 'zahlwort',
    params: { vorsilbe: s.name, umgekehrt, andere: andere.map((x) => x.name) },
    prompt: umgekehrt ? `Wähle aus: Für welches Zahlwort steht die Vorsilbe „${s.name}“?` : `Wähle aus: Welche Vorsilbe steht für „${s.wort}“?`,
    antwort: { art: 'auswahl', optionen: umgekehrt ? optionen(s.wort, andere.map((x) => x.wort)) : optionen(s.name, andere.map((x) => x.name)) },
    hint1: tip('Vergrößernde Vorsilben sind Kilo, Mega, Giga und Tera. Verkleinernde Vorsilben sind Milli, Mikro, Nano und Piko.'),
    hint2: tip('Von Vorsilbe zu Vorsilbe ändert sich der Wert um den Faktor 1000.'),
    solution: [schritt(`${s.name} steht für „${s.wort}“:`, zehn(s.hoch))],
  };
}

function kurzzeichen(rand: RandomSource): ZwDraft {
  const [s, ...andere] = waehle(rand, VORSILBEN, 4) as [Vorsilbe, ...Vorsilbe[]];
  return {
    variant: 'kurzzeichen',
    params: { vorsilbe: s.name, andere: andere.map((x) => x.name) },
    prompt: `Wähle aus: Welche Zehnerpotenz gehört zum Kurzzeichen „${s.kurz}“ in 1 ${s.kurz}m?`,
    antwort: { art: 'auswahl', optionen: optionen(`${s.name}: 10 hoch ${z(s.hoch)}`, andere.map((x) => `${x.name}: 10 hoch ${z(x.hoch)}`), { richtig: `\\text{${s.name}: }${zehn(s.hoch)}`, falsch: andere.map((x) => `\\text{${x.name}: }${zehn(x.hoch)}`) }) },
    hint1: tip('Achte auf Groß- und Kleinschreibung: Große Buchstaben stehen ab Mega für große Vielfache.'),
    hint2: tip(`„${s.kurz}“ ist das Kurzzeichen für ${s.name}.`),
    solution: [schritt(`„${s.kurz}“ steht für ${s.name}:`, `1${eTex(s, 'm')} = ${zehn(s.hoch)}\\text{ m}`)],
  };
}

function zwischenVorsilben(rand: RandomSource): ZwDraft {
  let [a, b] = waehle(rand, GAENGIG, 2) as [Vorsilbe, Vorsilbe];
  if (Math.abs(a.hoch - b.hoch) > 12) b = GAENGIG[Math.min(GAENGIG.length - 1, GAENGIG.indexOf(a) + 1)]!;
  if (a === b) a = GAENGIG[GAENGIG.indexOf(a) - 1]!;
  const e = a.hoch - b.hoch;
  return {
    variant: 'zwischen-vorsilben',
    params: { vorsilben: [a.name, b.name], hoch: e },
    prompt: `Rechne ${a.name}meter in ${b.name}meter um. Gib die Hochzahl an.`,
    promptFormula: `1${eTex(a, 'm')} = 10^{\\square}${eTex(b, 'm')}`,
    antwort: { art: 'hochzahl', basis: '10', wert: e },
    hint1: tip('Schreibe beide Einheiten zuerst in Meter:', `1${eTex(a, 'm')} = ${zehn(a.hoch)}\\text{ m},\\quad 1${eTex(b, 'm')} = ${zehn(b.hoch)}\\text{ m}`),
    hint2: tip('Dividiere die Zehnerpotenzen: Subtrahiere die Hochzahlen.'),
    solution: [schritt('Zehnerpotenzen dividieren:', `${zehn(a.hoch)} : ${zehn(b.hoch)} = 10^{${a.hoch} - ${b.hoch < 0 ? `(${b.hoch})` : b.hoch}} = ${zehn(e)}`), schritt('Ergebnis:', `1${eTex(a, 'm')} = ${zehn(e)}${eTex(b, 'm')}`)],
  };
}

function groesste(rand: RandomSource): ZwDraft {
  // Aufeinanderfolgende Vorsilben; die Maßzahlen täuschen: Die größte Größe hat eine kleine Maßzahl.
  const start = rand.int(0, GAENGIG.length - 4);
  const vier = GAENGIG.slice(start, start + 4);
  const zahlen = [rand.int(1, 9), rand.int(10, 99), rand.int(100, 500), rand.int(500, 999)];
  const e = rand.pick(EINHEITEN.slice(0, 2));
  // Sprung von Kilo zu Milli ist ohnehin größer als der Faktor 1000.
  const tex = vier.map((s, i) => `${zahlen[i]}${eTex(s, e.kurz)}`);
  const txt = vier.map((s, i) => `${zahlen[i]} ${s.kurz}${e.kurz}`);
  return {
    variant: 'groesste-groesse',
    params: { groessen: txt },
    prompt: 'Wähle aus: Welche Angabe ist am größten?',
    antwort: { art: 'auswahl', optionen: optionen(txt[0]!, txt.slice(1), { richtig: tex[0]!, falsch: tex.slice(1) }) },
    hint1: tip('Vergleiche zuerst die Vorsilben, nicht die Zahlen davor.'),
    hint2: tip('Schreibe jede Angabe mit einer Zehnerpotenz in der Grundeinheit.'),
    solution: [...vier.map((s, i) => schritt(`${txt[i]}:`, `${tex[i]} = ${zahlen[i]} \\cdot ${zehn(s.hoch)}${eTex(null, e.kurz)}`)), satz(`Am größten ist ${txt[0]}.`)],
  };
}

// ---------------------------------------------------------------------------------------------------------------------

function zahlAlsZehnerpotenz(rand: RandomSource): ZwDraft {
  const m = rand.int(2, 9);
  const hoch = rand.bool() ? rand.int(3, 9) : -rand.int(2, 7);
  const zahl = hoch > 0 ? `${m}${'0'.repeat(hoch)}` : `0,${'0'.repeat(-hoch - 1)}${m}`;
  return {
    variant: 'zahl-als-zehnerpotenz',
    params: { m, hoch },
    prompt: `Schreibe die Zahl ${zahl} mit einer Zehnerpotenz. Gib die Hochzahl an.`,
    promptFormula: `${m} \\cdot 10^{\\square}`,
    antwort: { art: 'hochzahl', basis: `${m} \\cdot 10`, wert: hoch },
    hint1: tip(hoch > 0 ? `Zähle die Nullen nach der Ziffer ${m}.` : `Zähle, an welcher Stelle nach dem Komma die Ziffer ${m} steht.`),
    hint2: tip(hoch > 0 ? 'Bei Zahlen, die größer als 10 sind, ist die Hochzahl positiv.' : 'Bei Zahlen zwischen 0 und 1 ist die Hochzahl negativ.'),
    solution: [satz(hoch > 0 ? `Nach der Ziffer ${m} stehen ${hoch} Nullen.` : `Die Ziffer ${m} steht an der ${-hoch}. Stelle nach dem Komma.`), schritt('Also:', `${m} \\cdot ${zehn(hoch)}`)],
  };
}

function zahlAusschreiben(rand: RandomSource): ZwDraft {
  const m = rand.int(2, 9);
  const hoch = rand.bool() ? rand.int(2, 6) : -rand.int(1, 5);
  const wert = hoch > 0 ? r(m * 10 ** hoch) : r(m, 10 ** -hoch);
  return {
    variant: 'zahl-ausschreiben',
    params: { m, hoch },
    prompt: 'Schreibe ohne Zehnerpotenz.',
    promptFormula: `${m} \\cdot ${zehn(hoch)}`,
    antwort: { art: 'dezimal', wert },
    hint1: tip(hoch > 0 ? 'Eine positive Hochzahl gibt die Anzahl der Nullen an.' : 'Eine negative Hochzahl bedeutet: Dividiere durch die Zehnerpotenz mit positiver Hochzahl.'),
    hint2: tip('Die Zehnerpotenz ist:', `${zehn(hoch)} = ${dezK(hoch > 0 ? r(10 ** hoch) : r(1, 10 ** -hoch))}`),
    solution: [schritt('Ausschreiben:', `${m} \\cdot ${zehn(hoch)} = ${dezK(wert)}`)],
  };
}

const DINGE: readonly { satz: (g: string) => string; vorsilbe: string; einheit: string; werte: readonly [number, number][] }[] = [
  { satz: (g) => `Ein Bakterium ist etwa ${g} lang.`, vorsilbe: 'Mikro', einheit: 'm', werte: [[8, 10], [2, 1], [5, 1], [15, 10], [3, 1]] },
  { satz: (g) => `Ein Haar ist etwa ${g} dick.`, vorsilbe: 'Mikro', einheit: 'm', werte: [[50, 1], [60, 1], [70, 1], [80, 1]] },
  { satz: (g) => `Ein Virus hat einen Durchmesser von etwa ${g}.`, vorsilbe: 'Nano', einheit: 'm', werte: [[80, 1], [100, 1], [120, 1], [90, 1]] },
  { satz: (g) => `Eine Festplatte speichert ${g}.`, vorsilbe: 'Tera', einheit: 'B', werte: [[2, 1], [4, 1], [15, 10], [8, 1]] },
  { satz: (g) => `Ein Foto braucht ${g} Speicher.`, vorsilbe: 'Mega', einheit: 'B', werte: [[3, 1], [45, 10], [6, 1], [25, 10]] },
  { satz: (g) => `Ein Windpark liefert ${g}.`, vorsilbe: 'Mega', einheit: 'W', werte: [[30, 1], [45, 1], [60, 1], [75, 10]] },
  { satz: (g) => `Ein Kraftwerk liefert ${g}.`, vorsilbe: 'Giga', einheit: 'W', werte: [[14, 10], [12, 10], [1, 1], [9, 10]] },
];

function groesseGrundeinheit(rand: RandomSource): ZwDraft {
  const d = rand.pick(DINGE);
  const s = VORSILBEN.find((x) => x.name === d.vorsilbe)!;
  const [n, t] = rand.pick(d.werte);
  const w = r(n, t);
  return {
    variant: 'groesse-grundeinheit',
    params: { vorsilbe: s.name, n, t, grundeinheit: d.einheit },
    prompt: `${d.satz(`${dez(w)} ${s.kurz}${d.einheit}`)} Schreibe die Größe in ${EINHEITEN.find((e) => e.kurz === d.einheit)!.name} mit einer Zehnerpotenz. Gib die Hochzahl an.`,
    promptFormula: `${dezK(w)}${eTex(s, d.einheit)} = ${dezK(w)} \\cdot 10^{\\square}${eTex(null, d.einheit)}`,
    antwort: { art: 'hochzahl', basis: `${dezK(w)} \\cdot 10`, wert: s.hoch },
    hint1: tip('Die Maßzahl bleibt gleich. Ersetze nur die Vorsilbe durch ihre Zehnerpotenz.'),
    hint2: tip(`${s.name} steht für „${s.wort}“.`),
    solution: [schritt(`${s.name} bedeutet:`, zehn(s.hoch)), schritt('Also:', `${dezK(w)}${eTex(s, d.einheit)} = ${dezK(w)} \\cdot ${zehn(s.hoch)}${eTex(null, d.einheit)}`)],
  };
}

function zahlwoerter(rand: RandomSource): ZwDraft {
  const [m, wort, hoch, text] = rand.pick([
    [150, 'Millionen', 6, 'Die Erde ist etwa 150 Millionen km von der Sonne entfernt.'],
    [8, 'Milliarden', 9, 'Auf der Erde leben etwa 8 Milliarden Menschen.'],
    [84, 'Millionen', 6, 'In Deutschland leben etwa 84 Millionen Menschen.'],
    [228, 'Millionen', 6, 'Der Mars ist etwa 228 Millionen km von der Sonne entfernt.'],
    [778, 'Millionen', 6, 'Der Jupiter ist etwa 778 Millionen km von der Sonne entfernt.'],
    [13, 'Millionen', 6, 'In Bayern leben etwa 13 Millionen Menschen.'],
    [58, 'Millionen', 6, 'Der Merkur ist etwa 58 Millionen km von der Sonne entfernt.'],
    [30, 'Billionen', 12, 'Ein Mensch besteht aus etwa 30 Billionen Zellen.'],
    [108, 'Millionen', 6, 'Die Venus ist etwa 108 Millionen km von der Sonne entfernt.'],
    [9, 'Millionen', 6, 'In Österreich leben etwa 9 Millionen Menschen.'],
    [68, 'Millionen', 6, 'In Frankreich leben etwa 68 Millionen Menschen.'],
    [66, 'Millionen', 6, 'Die Dinosaurier starben vor etwa 66 Millionen Jahren aus.'],
    [14, 'Milliarden', 9, 'Das Weltall ist etwa 14 Milliarden Jahre alt.'],
    [86, 'Milliarden', 9, 'Ein menschliches Gehirn hat etwa 86 Milliarden Nervenzellen.'],
    [25, 'Billionen', 12, 'Ein Mensch hat etwa 25 Billionen rote Blutkörperchen.'],
  ] as const);
  return {
    variant: 'zahlwort-zehnerpotenz',
    params: { m, wort },
    prompt: `${text} Schreibe die Zahl mit einer Zehnerpotenz. Gib die Hochzahl an.`,
    promptFormula: `${m}\\text{ ${wort}} = ${m} \\cdot 10^{\\square}`,
    antwort: { art: 'hochzahl', basis: `${m} \\cdot 10`, wert: hoch },
    hint1: tip('Überlege, wie viele Nullen das Zahlwort hat.'),
    hint2: tip('Million, Milliarde, Billion: Es kommen immer drei Nullen dazu. Eine Million hat sechs Nullen.'),
    solution: [satz(`„${wort}“ steht für eine 1 mit ${hoch} Nullen.`), schritt('Also:', `${m}\\text{ ${wort}} = ${m} \\cdot ${zehn(hoch)}`)],
  };
}

function umrechnen(rand: RandomSource): ZwDraft {
  const e = rand.pick(EINHEITEN);
  const paare = e.kurz === 'm' || e.kurz === 'g' ? [['Milli', 'Mikro'], ['Mikro', 'Nano'], ['Mikro', 'Milli'], ['Nano', 'Mikro']] : [['Giga', 'Mega'], ['Tera', 'Giga'], ['Mega', 'Giga'], ['Giga', 'Tera'], ['Kilo', 'Mega']];
  const [an, bn] = rand.pick(paare) as [string, string];
  const a = VORSILBEN.find((x) => x.name === an)!;
  const b = VORSILBEN.find((x) => x.name === bn)!;
  const kleiner = a.hoch > b.hoch;
  const m = kleiner ? r(rand.int(2, 95), 10) : r(rand.int(2, 90) * rand.pick([1, 10]));
  const wert = kleiner ? r(m.n * 1000, m.d) : r(m.n, m.d * 1000);
  return {
    variant: 'umrechnen-vorsilben',
    params: { von: a.name, nachVorsilbe: b.name, m: dez(m), einheit: `${b.kurz}${e.kurz}` },
    prompt: `Rechne ${dez(m)} ${a.kurz}${e.kurz} in ${b.kurz}${e.kurz} um.`,
    antwort: { art: 'dezimal', wert },
    hint1: tip('Schreibe beide Vorsilben als Zehnerpotenz:', `\\text{${a.name}: }${zehn(a.hoch)},\\quad \\text{${b.name}: }${zehn(b.hoch)}`),
    hint2: tip(kleiner ? 'Die neue Einheit ist kleiner. Die Maßzahl wird 1000-mal so groß.' : 'Die neue Einheit ist größer. Die Maßzahl wird durch 1000 dividiert.'),
    solution: [schritt('Umrechnungszahl:', `1${eTex(a, e.kurz)} = 10^{${a.hoch - b.hoch}}${eTex(b, e.kurz)}`), schritt('Umrechnen:', `${dezK(m)} \\cdot 10^{${a.hoch - b.hoch}} = ${dezK(wert)}`), satz(`${dez(m)} ${a.kurz}${e.kurz} sind ${dez(wert)} ${b.kurz}${e.kurz}.`)],
  };
}

function kommaZehnerpotenz(rand: RandomSource): ZwDraft {
  const ganz = rand.int(1, 9);
  const nach = rand.int(1, 9);
  const m = r(ganz * 10 + nach, 10);
  const hoch = rand.bool() ? rand.int(3, 9) : -rand.int(2, 6);
  const zahl = hoch > 0 ? `${ganz}${nach}${'0'.repeat(hoch - 1)}` : `0,${'0'.repeat(-hoch - 1)}${ganz}${nach}`;
  return {
    variant: 'komma-zehnerpotenz',
    params: { ganz, nachkomma: nach, hoch },
    prompt: `Schreibe die Zahl ${zahl} mit der Zahl ${dez(m)} und einer Zehnerpotenz. Gib die Hochzahl an.`,
    promptFormula: `${dezK(m)} \\cdot 10^{\\square}`,
    antwort: { art: 'hochzahl', basis: `${dezK(m)} \\cdot 10`, wert: hoch },
    hint1: tip(`Vergleiche die Lage des Kommas in ${dez(m)} und in der gegebenen Zahl.`),
    hint2: tip('Zähle, um wie viele Stellen das Komma verschoben ist. Nach rechts: positive Hochzahl, nach links: negative Hochzahl.'),
    solution: [satz(`Das Komma ist um ${Math.abs(hoch)} Stellen nach ${hoch > 0 ? 'rechts' : 'links'} verschoben.`), schritt('Also:', `${dezK(m)} \\cdot ${zehn(hoch)}`)],
  };
}

function stapel(rand: RandomSource): ZwDraft {
  const [ding, dicke] = rand.pick([['Blatt Papier', 100], ['Blatt Papier', 80], ['Folien', 50], ['Karten', 300], ['Blatt Karton', 500], ['Münzen', 2000]] as const);
  const tausend = rand.pick([1, 2, 3, 5]);
  const anzahl = tausend * 1000;
  const mm = dicke * tausend;
  return {
    variant: 'stapel',
    params: { ding, dicke, anzahl, einheit: 'cm' },
    prompt: `Ein Stapel besteht aus ${anzahl} ${ding}. ${ding === 'Blatt Papier' || ding === 'Blatt Karton' ? 'Jedes Blatt' : ding === 'Folien' ? 'Jede Folie' : ding === 'Karten' ? 'Jede Karte' : 'Jede Münze'} ist ${dicke} µm dick. Berechne die Höhe des Stapels in cm.`,
    antwort: { art: 'dezimal', wert: r(mm, 10) },
    hint1: tip('Berechne zuerst die Höhe in Mikrometern.'),
    hint2: tip('Rechne dann um:', '1000\\,\\mu\\text{m} = 1\\text{ mm},\\quad 10\\text{ mm} = 1\\text{ cm}'),
    solution: [
      schritt('Höhe in Mikrometern:', `${anzahl} \\cdot ${dicke}\\,\\mu\\text{m} = ${anzahl * dicke}\\,\\mu\\text{m}`),
      schritt('Umrechnen:', `${anzahl * dicke}\\,\\mu\\text{m} = ${mm}\\text{ mm} = ${dezK(r(mm, 10))}\\text{ cm}`),
      satz(`Der Stapel ist ${dez(r(mm, 10))} cm hoch.`),
    ],
  };
}

export const zeh01 = m07('M07-ZEH-01', LB7.potenzen, [
  eine(vorsilbeHoch(GAENGIG, 'vorsilbe'), zahlwort),
  eine(vorsilbeHoch(VORSILBEN, 'vorsilbe-alle'), kurzzeichen),
  eine(zwischenVorsilben, groesste),
]);

export const zeh02 = m07('M07-ZEH-02', LB7.potenzen, [
  eine(zahlAlsZehnerpotenz, zahlAusschreiben),
  eine(groesseGrundeinheit, zahlwoerter),
  eine(umrechnen, kommaZehnerpotenz, stapel),
]);
