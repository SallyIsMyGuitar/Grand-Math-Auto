// Frau Zirkel in Termstadt: Ortslinien und Ortsbereiche (M07-ORT-01, GW7-19 bis 21, EZ7-06), Umkreis, Inkreis,
// Thaleskreis, Gerade und Kreis (M07-ORT-02, GW7-22 bis 24).
// Kein Zeichnen (W-E9). Kein Verknüpfen geometrischer Orte, kein Schwerpunkt, keine Tangentenkonstruktion über den
// Thaleskreis (nur Wahlpflichtfächergruppe I).

import type { GeoSkizzeFigure } from '../../types';
import type { RandomSource } from '../../random';
import { LB7, eine, m07, optionen, punkt, punktT, satz, schritt, skizze, tip, waehle } from './helpers';
import type { ZwDraft } from './helpers';

interface Ort {
  readonly name: string;
  readonly frage: (d: number) => string;
  readonly grund: (d: number) => string;
  /** Oberbegriff für passende falsche Antworten. */
  readonly art: 'linie' | 'bereich';
}

const ORTE: readonly Ort[] = [
  { name: 'Kreislinie', art: 'linie', frage: (d) => `Alle Punkte, die von einem Punkt M genau ${d} cm entfernt sind`, grund: (d) => `Alle Punkte mit gleichem Abstand zu M bilden die Kreislinie um M mit dem Radius ${d} cm.` },
  { name: 'Mittelsenkrechte', art: 'linie', frage: (d) => `Alle Punkte, die von zwei Punkten A und B mit dem Abstand ${2 * d} cm jeweils gleich weit entfernt sind`, grund: () => 'Alle Punkte mit gleicher Entfernung zu A und B liegen auf der Mittelsenkrechten der Strecke [AB].' },
  { name: 'Parallelenpaar', art: 'linie', frage: (d) => `Alle Punkte, die von einer Geraden g genau ${d} cm Abstand haben`, grund: (d) => `Auf jeder Seite von g liegt eine Parallele im Abstand ${d} cm.` },
  { name: 'Winkelhalbierendenpaar', art: 'linie', frage: (d) => `Zwei Geraden g und h schneiden sich unter ${40 + 5 * d}°. Alle Punkte, die von g und h jeweils den gleichen Abstand haben`, grund: () => 'Die Punkte liegen auf den beiden Winkelhalbierenden, die aufeinander senkrecht stehen.' },
  { name: 'Kreisinneres', art: 'bereich', frage: (d) => `Alle Punkte, die von einem Punkt M weniger als ${d} cm entfernt sind`, grund: () => '„Weniger als“ bedeutet: Die Punkte liegen innerhalb der Kreislinie um M.' },
  { name: 'Kreisäußeres', art: 'bereich', frage: (d) => `Alle Punkte, die von einem Punkt M mehr als ${d} cm entfernt sind`, grund: () => '„Mehr als“ bedeutet: Die Punkte liegen außerhalb der Kreislinie um M.' },
  { name: 'Streifen zwischen zwei Parallelen', art: 'bereich', frage: (d) => `Alle Punkte, die von einer Geraden g weniger als ${d} cm Abstand haben`, grund: () => 'Die Punkte liegen zwischen den beiden Parallelen zu g.' },
  { name: 'Halbebene', art: 'bereich', frage: (d) => `Alle Punkte, die näher am Punkt A als am Punkt B liegen (Entfernung von A und B: ${2 * d} cm)`, grund: () => 'Die Mittelsenkrechte von [AB] teilt die Ebene in zwei Halbebenen. Gesucht ist die Halbebene, in der A liegt.' },
];

function ortBenennen(art: 'linie' | 'bereich', variant: string) {
  return (rand: RandomSource): ZwDraft => {
    const pool = ORTE.filter((o) => o.art === art);
    const o = rand.pick(pool);
    const andere = pool.filter((x) => x !== o).map((x) => x.name);
    const d = rand.int(2, 9);
    const frage = o.frage(d);
    return {
      variant,
      params: { ort: o.name, d },
      prompt: `${frage}: Wähle aus, welche${art === 'linie' ? ' Ortslinie' : 'r Ortsbereich'} so beschrieben wird.`,
      antwort: { art: 'auswahl', optionen: optionen(o.name, andere) },
      hint1: tip('Überlege zuerst: Wird der Abstand zu Punkten oder zu Geraden gemessen?'),
      hint2: tip(art === 'linie' ? 'Markiere in Gedanken einige passende Punkte. Welche Linie entsteht?' : '„Weniger als“ und „mehr als“ beschreiben Flächen, keine Linien.'),
      solution: [satz(o.grund(d)), satz(`Richtig ist: ${o.name}.`)],
    };
  };
}

function punktAufMittelsenkrechter(rand: RandomSource): ZwDraft {
  // [AB] achsenparallel; die Mittelsenkrechte ist x = m bzw. y = m.
  const waagrecht = rand.bool();
  const halb = rand.int(1, 3);
  const a = rand.int(0, 3);
  const q = rand.int(0, 6);
  const m = a + halb;
  const auf = (lauf: number): [number, number] => (waagrecht ? [m, lauf] : [lauf, m]);
  const [A, B]: [number, number][] = waagrecht ? [[a, q], [a + 2 * halb, q]] : [[q, a], [q, a + 2 * halb]] as [number, number][];
  const laufe = waehle(rand, [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x !== q && x !== m), 4);
  const richtig = auf(laufe[0]!);
  const versetzt = (l: number, d: number): [number, number] => (waagrecht ? [m + d, l] : [l, m + d]);
  const falsch = [versetzt(laufe[1]!, 1), versetzt(laufe[2]!, -1), versetzt(laufe[3]!, rand.pick([2, 1]))];
  return {
    variant: 'punkt-mittelsenkrechte',
    params: { A, B, richtig, falsch },
    prompt: `Gegeben sind ${punktT('A', ...A!)} und ${punktT('B', ...B!)}. Wähle aus: Welcher Punkt liegt auf der Mittelsenkrechten von [AB]?`,
    antwort: { art: 'auswahl', optionen: optionen(punktT('P', ...richtig), falsch.map((f) => punktT('P', ...f))) },
    hint1: tip('Die Mittelsenkrechte geht durch den Mittelpunkt von [AB] und steht senkrecht auf [AB].'),
    hint2: tip(`Die Strecke [AB] verläuft ${waagrecht ? 'waagrecht, die Mittelsenkrechte also senkrecht' : 'senkrecht, die Mittelsenkrechte also waagrecht'}.`),
    solution: [satz(`Die Punkte der Mittelsenkrechten haben alle die ${waagrecht ? 'x' : 'y'}-Koordinate ${m}.`), satz(`Nur ${punktT('P', ...richtig)} erfüllt das.`)],
  };
}

function winkelhalbierende(rand: RandomSource): ZwDraft {
  // Entweder den stumpfen Winkel erst berechnen und dann halbieren oder w₁ ⊥ w₂ nutzen, nie nur eine Angabe halbieren (AT-E2).
  const senkrecht = rand.bool();
  // Ohne 45° und 60°: Dort ergäbe Halbieren oder Abschreiben zufällig die richtige Zahl.
  const w = rand.pick(Array.from({ length: 61 }, (_, i) => 20 + i).filter((x) => x !== 45 && x !== 60 && (senkrecht || x % 2 === 0)));
  const wert = senkrecht ? 90 - w : (180 - w) / 2;
  return {
    variant: 'winkelhalbierendenpaar',
    params: { w, senkrecht, einheit: '°' },
    prompt: senkrecht
      ? `Zwei Geraden g und h schneiden sich. Ihre Winkelhalbierenden sind w₁ und w₂. Die Geraden g und w₁ schließen einen Winkel von ${w}° ein. Berechne das Maß des spitzen Winkels zwischen g und w₂.`
      : `Zwei Geraden g und h schneiden sich unter ${w}°. Die Gerade w₁ halbiert den stumpfen Winkel zwischen g und h. Berechne das Maß des Winkels zwischen g und w₁.`,
    antwort: { art: 'zahl', wert },
    hint1: tip(senkrecht ? 'Welchen Winkel schließen die beiden Winkelhalbierenden w₁ und w₂ miteinander ein?' : 'Berechne zuerst das Maß des stumpfen Winkels zwischen g und h.'),
    hint2: tip(senkrecht ? 'Die beiden Winkelhalbierenden stehen aufeinander senkrecht. Die Gerade g liegt dazwischen.' : 'Am Geradenkreuz ergeben der spitze und der stumpfe Winkel zusammen 180°. Halbiere dann.'),
    solution: senkrecht
      ? [satz('Die beiden Winkelhalbierenden stehen aufeinander senkrecht: w₁ ⊥ w₂.'), schritt('Winkel zwischen g und w₂:', `90° - ${w}° = ${wert}°`)]
      : [schritt('Stumpfer Winkel:', `180° - ${w}° = ${180 - w}°`), schritt('Halbieren:', `${180 - w}° : 2 = ${wert}°`)],
  };
}

const SACH: readonly { text: (d: number) => string; ort: string; werte: readonly number[] }[] = [
  { text: (d) => `Ein Rasensprenger erreicht alle Stellen, die höchstens ${d} m entfernt sind.`, ort: 'Kreisinneres mit Kreislinie', werte: [5, 6, 8, 10, 12] },
  { text: (d) => `Eine Ziege ist an einem Pflock angebunden. Das Seil ist ${d} m lang. Die Ziege kann höchstens ${d} m weit weg.`, ort: 'Kreisinneres mit Kreislinie', werte: [3, 4, 5, 6] },
  { text: (d) => `Um ein Osterfeuer müssen alle mindestens ${d} m Abstand halten.`, ort: 'Kreisäußeres mit Kreislinie', werte: [10, 15, 20, 25] },
  { text: (d) => `Ein Funkmast stört Geräte nicht, die mindestens ${d} m entfernt sind. Gesucht sind die Stellen ohne Störung.`, ort: 'Kreisäußeres mit Kreislinie', werte: [30, 50, 80, 100] },
  { text: (d) => `Ein Sender ist nur bei weniger als ${d} km Entfernung zu empfangen.`, ort: 'Kreisinneres ohne Kreislinie', werte: [20, 30, 40, 50] },
  { text: (d) => `Eine Drohne muss mehr als ${d} m vom Startpunkt eines Hubschraubers entfernt bleiben.`, ort: 'Kreisäußeres ohne Kreislinie', werte: [50, 100, 150, 200] },
  { text: (d) => `An einer geraden Bahnlinie darf in höchstens ${d} m Abstand nicht gebaut werden. Gesucht ist das Gebiet mit Bauverbot.`, ort: 'Streifen mit den beiden Parallelen', werte: [10, 20, 30, 50] },
  { text: (d) => `Eine Stromleitung verläuft geradlinig. Bäume dürfen nicht näher als ${d} m an ihr stehen. Gesucht ist das Gebiet ohne Bäume (weniger als ${d} m).`, ort: 'Streifen ohne die beiden Parallelen', werte: [5, 8, 10, 15] },
];

function sachaufgabe(rand: RandomSource): ZwDraft {
  const s = rand.pick(SACH);
  const d = rand.pick(s.werte);
  const linie = s.ort.startsWith('Streifen');
  const pool = linie
    ? ['Streifen mit den beiden Parallelen', 'Streifen ohne die beiden Parallelen', 'Kreisinneres mit Kreislinie', 'Parallelenpaar']
    : ['Kreisinneres mit Kreislinie', 'Kreisinneres ohne Kreislinie', 'Kreisäußeres mit Kreislinie', 'Kreisäußeres ohne Kreislinie'];
  const rand1 = s.ort.includes('ohne') ? 'nicht dazu' : 'dazu';
  return {
    variant: 'sachproblem-bereich',
    params: { text: s.text(d), d },
    prompt: `${s.text(d)} Wähle den passenden Ortsbereich aus.`,
    antwort: { art: 'auswahl', optionen: optionen(s.ort, pool.filter((x) => x !== s.ort)) },
    hint1: tip(linie ? 'Der Abstand wird zu einer Geraden gemessen.' : 'Der Abstand wird zu einem Punkt gemessen.'),
    hint2: tip('Bei „höchstens“ und „mindestens“ gehört der Rand dazu, bei „weniger als“ und „mehr als“ nicht.'),
    solution: [satz(`Der Rand gehört ${rand1}.`), satz(`Richtig ist: ${s.ort}.`)],
  };
}

// ---------------------------------------------------------------------------------------------------------------------

const MITTELPUNKTE: readonly (readonly [frage: string, antwort: string, grund: string])[] = [
  ['Welche Linien schneiden sich im Umkreismittelpunkt eines Dreiecks?', 'die Mittelsenkrechten der Seiten', 'Jeder Punkt einer Mittelsenkrechten ist von zwei Eckpunkten gleich weit entfernt.'],
  ['Welche Linien schneiden sich im Inkreismittelpunkt eines Dreiecks?', 'die Winkelhalbierenden der Innenwinkel', 'Jeder Punkt einer Winkelhalbierenden hat von zwei Dreiecksseiten den gleichen Abstand.'],
  ['Ein Brunnen soll von drei Häusern gleich weit entfernt sein. Mit welchen Linien findest du den Platz?', 'die Mittelsenkrechten der Verbindungsstrecken', 'Gesucht ist der Umkreismittelpunkt des Dreiecks aus den drei Häusern.'],
  ['Ein Zelt soll von drei Straßen, die ein Dreieck bilden, den gleichen Abstand haben. Mit welchen Linien findest du den Platz im Dreieck?', 'die Winkelhalbierenden an den Kreuzungen', 'Gesucht ist der Inkreismittelpunkt des Dreiecks aus den drei Straßen.'],
  ['Du willst einen möglichst großen Kreis aus einem dreieckigen Stück Stoff schneiden. Mit welchen Linien findest du den Mittelpunkt?', 'die Winkelhalbierenden der Innenwinkel', 'Der größte Kreis im Dreieck ist der Inkreis.'],
  ['Ein Kreis soll durch alle drei Eckpunkte eines Dreiecks gehen. Mit welchen Linien findest du den Mittelpunkt?', 'die Mittelsenkrechten der Seiten', 'Der Kreis durch alle Eckpunkte ist der Umkreis.'],
  ['Ein runder Tisch soll in eine dreieckige Nische passen und dabei alle drei Wände berühren. Mit welchen Linien findest du den Platz für seine Mitte?', 'die Winkelhalbierenden der Innenwinkel', 'Der Kreis berührt alle drei Seiten. Er ist der Inkreis.'],
  ['Drei Dörfer liegen nicht auf einer Geraden. Ein Rettungshubschrauber soll zu allen drei Dörfern gleich weit fliegen. Mit welchen Linien findest du den Standort?', 'die Mittelsenkrechten der Verbindungsstrecken', 'Gesucht ist der Umkreismittelpunkt des Dreiecks aus den drei Dörfern.'],
  ['Von einem runden Teller ist eine Scherbe übrig. Du markierst drei Punkte auf dem alten Rand und suchst den Mittelpunkt des Tellers. Welche Linien helfen dir?', 'die Mittelsenkrechten der Verbindungsstrecken', 'Der Mittelpunkt des Tellers ist von allen drei Randpunkten gleich weit entfernt.'],
  ['Ein Punkt im Dreieck hat von allen drei Seiten den gleichen Abstand. Auf welchen Linien liegt er?', 'auf den Winkelhalbierenden der Innenwinkel', 'Es ist der Inkreismittelpunkt.'],
  ['Ein Punkt ist von allen drei Eckpunkten eines Dreiecks gleich weit entfernt. Auf welchen Linien liegt er?', 'auf den Mittelsenkrechten der Seiten', 'Es ist der Umkreismittelpunkt.'],
  ['In ein dreieckiges Beet soll ein möglichst großes rundes Becken gebaut werden. Mit welchen Linien findest du die Mitte des Beckens?', 'die Winkelhalbierenden der Innenwinkel', 'Der größte Kreis im Dreieck ist der Inkreis.'],
];

function mittelpunktWahl(rand: RandomSource): ZwDraft {
  const [frage, antwort, grund] = rand.pick(MITTELPUNKTE);
  const auf = antwort.startsWith('auf ');
  const andere = [antwort.includes('Mittelsenkrechten') ? 'Winkelhalbierenden der Innenwinkel' : 'Mittelsenkrechten der Seiten', 'Höhen des Dreiecks', 'Parallelen zu den Seiten'].map((x) => `${auf ? 'auf den' : 'die'} ${x}`);
  return {
    variant: 'umkreis-inkreis',
    params: { frage },
    prompt: `${frage} Wähle aus.`,
    antwort: { art: 'auswahl', optionen: optionen(antwort, andere) },
    hint1: tip('Überlege: Geht es um gleiche Entfernung zu Punkten oder um gleichen Abstand zu Geraden?'),
    hint2: tip('Gleich weit von zwei Punkten: Mittelsenkrechte. Gleicher Abstand von zwei Geraden: Winkelhalbierende.'),
    solution: [satz(grund), satz(`Richtig ist: ${antwort}.`)],
  };
}

function geradeUndKreis(rand: RandomSource): ZwDraft {
  const rr = rand.int(2, 9);
  const lage = rand.pick(['Passante', 'Tangente', 'Sekante'] as const);
  const d = lage === 'Tangente' ? rr : lage === 'Passante' ? rr + rand.int(1, 4) : rr - rand.int(1, Math.min(3, rr - 1));
  const vergleich = lage === 'Tangente' ? '=' : lage === 'Passante' ? '>' : '<';
  const punkte = lage === 'Tangente' ? 'genau einen gemeinsamen Punkt' : lage === 'Passante' ? 'keinen gemeinsamen Punkt' : 'zwei gemeinsame Punkte';
  return {
    variant: 'gerade-und-kreis',
    params: { radius: rr, abstand: d },
    prompt: `Ein Kreis hat den Radius ${rr} cm. Eine Gerade g hat vom Mittelpunkt den Abstand ${d} cm. Wähle aus: Was ist g für den Kreis?`,
    antwort: { art: 'auswahl', optionen: optionen(lage, [...(['Passante', 'Tangente', 'Sekante'] as const).filter((x) => x !== lage), 'Sehne']) },
    hint1: tip('Vergleiche den Abstand der Geraden vom Mittelpunkt mit dem Radius.'),
    hint2: tip('Überlege, wie viele gemeinsame Punkte Gerade und Kreis haben.'),
    solution: [schritt('Abstand d und Radius r vergleichen:', `d = ${d}\\text{ cm} ${vergleich} ${rr}\\text{ cm} = r`), satz(`Gerade und Kreis haben ${punkte}. g ist eine ${lage}.`)],
  };
}

const rad = (g: number): number => (g * Math.PI) / 180;
const auf = (name: string, grad: number, rr = 4) => punkt(name, rr * Math.cos(rad(grad)), rr * Math.sin(rad(grad)));

/** Unsichtbare Randpunkte: Das Bild wird breiter und damit flacher, der ganze Kreis bleibt neben der Eingabe sichtbar. */
const RANDPUNKTE = [punkt('Rl', -8, 0, false), punkt('Rr', 8, 0, false)] as const;

function thalesFigur(al: number, winkel: GeoSkizzeFigure['winkel'], radiusMC: boolean): GeoSkizzeFigure {
  return skizze({
    punkte: [auf('A', 180), auf('B', 0), auf('C', 2 * al), punkt('M', 0, 0), ...RANDPUNKTE],
    polygone: [{ punkte: ['A', 'B', 'C'], flaeche: false }],
    kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }],
    linien: radiusMC ? [{ von: 'M', bis: 'C', art: 'strecke', name: null, stil: 'hilfslinie' }] : [],
    winkel,
  });
}

function thales(rand: RandomSource): ZwDraft {
  const al = rand.int(20, 70);
  const fragtBeta = rand.bool();
  const be = 90 - al;
  return {
    variant: 'thaleskreis-winkel',
    params: { al, fragtBeta, einheit: '°' },
    prompt: `Der Punkt C liegt auf dem Kreis über dem Durchmesser [AB]. Berechne das Maß des Winkels ${fragtBeta ? 'β' : 'α'}.`,
    figure: thalesFigur(al, [
      { scheitel: 'A', schenkel1: 'B', schenkel2: 'C', beschriftung: fragtBeta ? `${al}°` : 'α', recht: false },
      { scheitel: 'B', schenkel1: 'C', schenkel2: 'A', beschriftung: fragtBeta ? 'β' : `${be}°`, recht: false },
    ], false),
    antwort: { art: 'zahl', wert: fragtBeta ? be : al },
    hint1: tip('Der Kreis über [AB] ist ein Thaleskreis. Was weißt du über den Winkel bei C?'),
    hint2: tip('Bei C liegt ein rechter Winkel. Nutze dann die Winkelsumme im Dreieck.'),
    solution: [satz('C liegt auf dem Thaleskreis über [AB], also γ = 90°.'), schritt('Winkelsumme im Dreieck:', `${fragtBeta ? '\\beta' : '\\alpha'} = 180° - 90° - ${fragtBeta ? al : be}° = ${fragtBeta ? be : al}°`)],
  };
}

function tangente(rand: RandomSource): ZwDraft {
  const mu = rand.int(25, 65);
  const wert = 90 - mu;
  const rr = 3;
  const p = rr / Math.cos(rad(mu));
  return {
    variant: 'tangente-winkel',
    params: { mu, einheit: '°' },
    prompt: 'Die Gerade t durch P und B berührt den Kreis um M im Punkt B. Berechne das Maß des Winkels ε bei P.',
    figure: skizze({
      punkte: [punkt('M', 0, 0), auf('B', mu, rr), punkt('P', p, 0)],
      kreise: [{ mittelpunkt: 'M', radius: rr, flaeche: false }],
      linien: [
        { von: 'M', bis: 'P', art: 'strecke', name: null, stil: 'normal' },
        { von: 'M', bis: 'B', art: 'strecke', name: null, stil: 'normal' },
        { von: 'P', bis: 'B', art: 'gerade', name: 't', stil: 'normal' },
      ],
      winkel: [
        { scheitel: 'M', schenkel1: 'P', schenkel2: 'B', beschriftung: `${mu}°`, recht: false },
        { scheitel: 'P', schenkel1: 'B', schenkel2: 'M', beschriftung: 'ε', recht: false },
      ],
    }),
    antwort: { art: 'zahl', wert },
    hint1: tip('Die Tangente steht senkrecht auf dem Berührradius [MB].'),
    hint2: tip('Das Dreieck MPB hat bei B einen rechten Winkel. Nutze die Winkelsumme.'),
    solution: [satz('t ist Tangente, also ist der Winkel bei B ein rechter Winkel.'), schritt('Winkelsumme im Dreieck MPB:', `\\varepsilon = 180° - 90° - ${mu}° = ${wert}°`)],
  };
}

function thalesMittelpunkt(rand: RandomSource): ZwDraft {
  const al = rand.int(20, 70);
  const de = 2 * al; // Winkel BMC
  return {
    variant: 'thaleskreis-radius',
    params: { al, einheit: '°' },
    prompt: `Der Punkt C liegt auf dem Kreis mit dem Mittelpunkt M und dem Durchmesser [AB]. Der Winkel zwischen [MB] und [MC] misst ${de}°. Berechne das Maß des Winkels β bei B.`,
    figure: thalesFigur(al, [
      { scheitel: 'M', schenkel1: 'B', schenkel2: 'C', beschriftung: `${de}°`, recht: false },
      { scheitel: 'B', schenkel1: 'C', schenkel2: 'A', beschriftung: 'β', recht: false },
    ], true),
    antwort: { art: 'zahl', wert: 90 - al },
    hint1: tip('[MB] und [MC] sind Radien und damit gleich lang. Was für ein Dreieck ist MBC?'),
    hint2: tip('Im gleichschenkligen Dreieck sind die Basiswinkel gleich groß.'),
    solution: [satz('Das Dreieck MBC ist gleichschenklig mit der Basis [BC].'), schritt('Beide Basiswinkel zusammen:', `180° - ${de}° = ${180 - de}°`), schritt('Ein Basiswinkel:', `\\beta = ${180 - de}° : 2 = ${90 - al}°`)],
  };
}

function sehne(rand: RandomSource): ZwDraft {
  const ba = rand.int(20, 70);
  const mi = 180 - 2 * ba;
  return {
    variant: 'sehne-mittelpunktswinkel',
    params: { ba, einheit: '°' },
    prompt: `Die Sehne [AB] bildet mit dem Radius [AM] einen Winkel von ${ba}°. Berechne das Maß des Winkels ε bei M.`,
    figure: skizze({
      punkte: [auf('A', 270 - mi / 2), auf('B', 270 + mi / 2), punkt('M', 0, 0), ...RANDPUNKTE],
      kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }],
      polygone: [{ punkte: ['A', 'B', 'M'], flaeche: true }],
      winkel: [
        { scheitel: 'A', schenkel1: 'B', schenkel2: 'M', beschriftung: `${ba}°`, recht: false },
        { scheitel: 'M', schenkel1: 'A', schenkel2: 'B', beschriftung: 'ε', recht: mi === 90 },
      ],
    }),
    antwort: { art: 'zahl', wert: mi },
    hint1: tip('Die Radien [AM] und [BM] sind gleich lang.'),
    hint2: tip('Das Dreieck ABM ist gleichschenklig. Die Winkel bei A und B sind gleich groß.'),
    solution: [satz(`Der Winkel bei B misst ebenfalls ${ba}°.`), schritt('Winkelsumme im Dreieck ABM:', `\\varepsilon = 180° - 2 \\cdot ${ba}° = ${mi}°`)],
  };
}

export const ort01 = m07('M07-ORT-01', LB7.ortslinien, [
  ortBenennen('linie', 'ortslinie'),
  eine(ortBenennen('bereich', 'ortsbereich'), punktAufMittelsenkrechter),
  eine(sachaufgabe, winkelhalbierende),
]);
export const ort02 = m07('M07-ORT-02', LB7.ortslinien, [
  eine(mittelpunktWahl, geradeUndKreis, geradeUndKreis),
  eine(thales, tangente),
  eine(thalesMittelpunkt, sehne),
]);
