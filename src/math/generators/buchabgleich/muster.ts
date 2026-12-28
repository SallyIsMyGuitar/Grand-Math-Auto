// BU-2: Terme aus Mustern und Texten für Zahlenheim (Jgst. 6) und Termstadt (Jgst. 7). Fachlich abgenommen (BU-F1).
// Änderungen und Ergänzungen der Qualitätsdurchsicht M07 bis M09 sind noch nicht fachlich freigegeben.
import type { GeoPunkt, GeoSkizzeFigure, SkizzenPolygon } from '../../types';
import { familie, summe, waehle, waehleFormel, z, zahl, ziehe, punkt, skizze } from '../grundwissen/bau';

const lin = (a: number, b: number): string => summe([a, 'x'], [b, '']);

type Ecke = readonly [number, number];
interface Teil {
  readonly ecken: readonly Ecke[];
  readonly gefaerbt: boolean;
}
const quadrat = (x: number, y: number, gefaerbt = false): Teil => ({ ecken: [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], gefaerbt });

/** Drei Figuren einer Folge nebeneinander, unten bündig; die Eckpunkte bleiben unbeschriftet. */
function folge(figur: (n: number) => readonly Teil[]): GeoSkizzeFigure {
  const punkte: GeoPunkt[] = [];
  const polygone: SkizzenPolygon[] = [];
  let links = 0;
  for (const n of [1, 2, 3]) {
    const teile = figur(n);
    const xs = teile.flatMap((t) => t.ecken.map(([x]) => x));
    const ys = teile.flatMap((t) => t.ecken.map(([, y]) => y));
    const [xMin, yMin] = [Math.min(...xs), Math.min(...ys)];
    for (const t of teile) {
      const namen = t.ecken.map(([x, y]) => {
        const name = `P${punkte.length}`;
        punkte.push(punkt(name, links + x - xMin, y - yMin, false));
        return name;
      });
      polygone.push({ punkte: namen, flaeche: t.gefaerbt });
    }
    links += Math.max(...xs) - xMin + 1.2;
  }
  return skizze({ punkte, polygone });
}
const reihe = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));

interface Holzfolge {
  readonly id: string;
  /** Einleitender Satz: woraus die Figuren bestehen. */
  readonly satz: string;
  readonly teil: 'Stäbchen' | 'Platten';
  /** Teile, die von Figur zu Figur dazukommen. */
  readonly je: number;
  /** Teile, die in jeder Figur nur einmal vorkommen: Figur x hat je · x + fest Teile. */
  readonly fest: number;
  readonly bild: (n: number) => readonly Teil[];
}
const HOEHE = Math.sqrt(3) / 2;
const gelegt = (was: string): string => `Aus gleich langen Stäbchen werden ${was} aneinandergelegt.`;
const PLATTENSATZ = 'Aus quadratischen Platten werden Figuren gelegt.';
const HOLZ: readonly Holzfolge[] = [
  { id: 'quadrate', satz: gelegt('Quadrate'), teil: 'Stäbchen', je: 3, fest: 1, bild: (n) => reihe(n, (i) => quadrat(i, 0)) },
  { id: 'dreiecke', satz: gelegt('Dreiecke'), teil: 'Stäbchen', je: 2, fest: 1, bild: (n) => reihe(n, (i) => ({ ecken: i % 2 === 0 ? [[i / 2, 0], [i / 2 + 1, 0], [i / 2 + 0.5, HOEHE]] : [[i / 2, HOEHE], [i / 2 + 1, HOEHE], [i / 2 + 0.5, 0]], gefaerbt: false })) },
  { id: 'haeuser', satz: gelegt('Häuser'), teil: 'Stäbchen', je: 5, fest: 1, bild: (n) => reihe(n, (i) => [quadrat(i, 0), { ecken: [[i, 1], [i + 1, 1], [i + 0.5, 1.6]], gefaerbt: false } satisfies Teil]).flat() },
  { id: 'sechsecke', satz: gelegt('Sechsecke'), teil: 'Stäbchen', je: 5, fest: 1, bild: (n) => reihe(n, (i) => ({ ecken: ([[0, 0.5], [HOEHE, 0], [2 * HOEHE, 0.5], [2 * HOEHE, 1.5], [HOEHE, 2], [0, 1.5]] as const).map(([x, y]) => [x + 2 * HOEHE * i, y] as const), gefaerbt: false })) },
  { id: 'zwei-reihen', satz: gelegt('Quadrate in zwei Reihen'), teil: 'Stäbchen', je: 5, fest: 2, bild: (n) => reihe(n, (i) => [quadrat(i, 0), quadrat(i, 1)]).flat() },
  { id: 'drei-reihen', satz: gelegt('Quadrate in drei Reihen'), teil: 'Stäbchen', je: 7, fest: 3, bild: (n) => reihe(n, (i) => [quadrat(i, 0), quadrat(i, 1), quadrat(i, 2)]).flat() },
  { id: 'l-form', satz: PLATTENSATZ, teil: 'Platten', je: 2, fest: 1, bild: (n) => [quadrat(0, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(0, i + 1)]).flat()] },
  { id: 't-form', satz: PLATTENSATZ, teil: 'Platten', je: 3, fest: 1, bild: (n) => [quadrat(0, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(-i - 1, 0), quadrat(0, -i - 1)]).flat()] },
  { id: 'kreuz', satz: PLATTENSATZ, teil: 'Platten', je: 4, fest: 1, bild: (n) => [quadrat(0, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(-i - 1, 0), quadrat(0, i + 1), quadrat(0, -i - 1)]).flat()] },
  { id: 'u-form', satz: PLATTENSATZ, teil: 'Platten', je: 2, fest: 3, bild: (n) => [quadrat(0, 0), quadrat(1, 0), quadrat(2, 0), ...reihe(n, (i) => [quadrat(0, i + 1), quadrat(2, i + 1)]).flat()] },
];
const holzText = (h: Holzfolge): string => `${h.satz} Du siehst die Figuren 1, 2 und 3.`;
/** Drei falsche Terme zu je · x + fest; jeder beruht auf einem typischen Zählfehler. */
const holzAblenker = (h: Holzfolge): string[] => {
  const richtig = lin(h.je, h.fest);
  return [lin(h.je + h.fest, 0), lin(h.fest, h.je), lin(h.je, 0), lin(h.je, h.fest + 1), lin(h.je + 1, h.fest), lin(h.je, -1)].filter((t, i, alle) => t !== richtig && alle.indexOf(t) === i);
};

export const m06mus01 = familie('M06-MUS-01', 'RS-M6-LB5', 6, [
  {
    'figur-fortsetzen': (r) => {
      const h = r.pick(HOLZ);
      const n = r.int(5, 9);
      const eins = h.je + h.fest;
      const wert = h.je * n + h.fest;
      return {
        params: { was: h.id, je: h.je, fest: h.fest, n },
        text: `${holzText(h)} Wie viele ${h.teil} brauchst du für Figur ${n}?`,
        figur: folge(h.bild),
        antwort: zahl(wert),
        tipps: [`Zähle die ${h.teil} der ersten drei Figuren. Wie viele kommen von Figur zu Figur dazu?`, `Figur 1 hat ${eins} ${h.teil}. Bis Figur ${n} kommen ${n - 1}-mal ${h.je} ${h.teil} dazu.`],
        loesung: [`Figur 1 hat ${eins} ${h.teil}, in jeder weiteren Figur kommen ${h.je} dazu.`, [`Figur ${n}:`, `${eins} + ${n - 1} \\cdot ${h.je} = ${wert}`]],
      };
    },
    'term-zum-tarif': (r) => {
      const [g, k] = ziehe(r, (t) => [t.int(3, 12), t.int(2, 6)] as const, ([p, q]) => p !== q);
      const [text, wovon] = r.pick([
        [`Eine Taxifahrt kostet ${g} € Grundpreis und dazu ${k} € für jeden Kilometer.`, 'x Kilometer'],
        [`Ein Bootsverleih verlangt einmalig ${g} € und dazu ${k} € für jede Stunde.`, 'x Stunden'],
        [`Eine Kletterhalle verlangt ${g} € Eintritt und dazu ${k} € für jedes geliehene Ausrüstungsteil.`, 'x Ausrüstungsteile'],
      ] as const);
      const richtig = lin(k, g);
      return {
        params: { g, k },
        text: `${text} Welcher Term gibt den Preis in Euro für ${wovon} an?`,
        antwort: waehleFormel(richtig, [lin(g, k), lin(g + k, 0), `${k} \\cdot (x + ${g})`]),
        tipps: ['Welcher Betrag fällt nur einmal an, welcher hängt von x ab?', 'Rechne mit x = 2 nach und vergleiche mit den Termen.'],
        loesung: [`${g} € fallen einmal an, ${k} € fallen x-mal an.`, ['Term:', richtig]],
      };
    },
  },
  {
    'term-zur-figurenfolge': (r) => {
      const h = r.pick(HOLZ);
      const richtig = lin(h.je, h.fest);
      return {
        params: { was: h.id, je: h.je, fest: h.fest },
        text: `${holzText(h)} Welcher Term gibt die Anzahl der ${h.teil} in Figur x an?`,
        figur: folge(h.bild),
        antwort: waehleFormel(richtig, waehle(r, holzAblenker(h), 3)),
        tipps: [`Zähle die ${h.teil} der ersten drei Figuren. Wie viele kommen jedes Mal dazu?`, 'Setze x = 1, x = 2 und x = 3 in die Terme ein und vergleiche mit deinen Anzahlen.'],
        loesung: [['Anzahlen in den Figuren 1, 2 und 3:', [1, 2, 3].map((x) => h.je * x + h.fest).join(';\\ ')], `Jede Figur hat ${h.je} ${h.teil} mehr als die vorherige. In jeder Figur ${h.fest === 1 ? `kommt ${h.teil === 'Platten' ? 'eine Platte' : 'ein Stäbchen'}` : `kommen ${h.fest} ${h.teil}`} dazu.`, ['Term:', richtig]],
      };
    },
    'nummer-der-figur': (r) => {
      const h = r.pick(HOLZ);
      const n = r.int(7, 20);
      const s = h.je * n + h.fest;
      return {
        params: { was: h.id, je: h.je, fest: h.fest, n },
        text: `${holzText(h)} Eine Figur der Folge besteht aus genau ${s} ${h.teil}. Welche Nummer hat sie?`,
        figur: folge(h.bild),
        antwort: zahl(n),
        tipps: [`Von Figur zu Figur kommen ${h.je} ${h.teil} dazu. Stelle einen Term für Figur x auf.`, ['Löse die Gleichung:', `${lin(h.je, h.fest)} = ${s}`]],
        loesung: [['Gleichung:', `${lin(h.je, h.fest)} = ${s}`], [`${h.fest} subtrahieren:`, `${lin(h.je, 0)} = ${s - h.fest}`], ['Lösung:', `x = ${n}`], `Es ist Figur ${n}.`],
      };
    },
  },
  {
    // x gefärbte Platten in einer Reihe, ringsum helle Platten: 2x + 6.
    'platten-mit-rand': (r) => {
      const umkehr = r.bool();
      const n = r.int(8, 30);
      const w = 2 * n + 6;
      const bild = (k: number): Teil[] => reihe(k + 2, (i) => reihe(3, (j) => quadrat(i, j, j === 1 && i > 0 && i <= k))).flat();
      return {
        params: { umkehr, n },
        text: umkehr
          ? `Gefärbte Platten liegen in einer Reihe und sind ringsum von hellen Platten umgeben. Du siehst die Figuren 1, 2 und 3. Eine Figur der Folge hat ${w} helle Platten. Wie viele gefärbte Platten hat sie?`
          : `Gefärbte Platten liegen in einer Reihe und sind ringsum von hellen Platten umgeben. Du siehst die Figuren 1, 2 und 3. Wie viele helle Platten hat die Figur mit ${n} gefärbten Platten?`,
        figur: folge(bild),
        antwort: zahl(umkehr ? n : w),
        tipps: ['Wie viele helle Platten kommen dazu, wenn die Reihe um eine gefärbte Platte länger wird?', ['Anzahl der hellen Platten bei x gefärbten Platten:', lin(2, 6)]],
        loesung: [
          'Über und unter jeder gefärbten Platte liegt eine helle Platte. Links und rechts kommen je 3 helle Platten dazu.',
          ['Term für x gefärbte Platten:', lin(2, 6)],
          umkehr ? ['Gleichung:', `2x + 6 = ${w}`] : [`Für x = ${n}:`, `2 \\cdot ${n} + 6 = ${w}`],
          ...(umkehr ? [['Lösung:', `x = ${n}`] as const] : []),
        ],
      };
    },
    'tarif-ab-wann': (r) => {
      const [a, b, g] = ziehe(r, (t) => [t.int(5, 12), t.int(2, 8), t.int(8, 40)] as const, ([p, q, s]) => p - q >= 2 && s / (p - q) >= 3 && s / (p - q) <= 12);
      const grenze = g / (a - b);
      const x = Math.floor(grenze) + 1;
      const ort = r.pick(['ins Schwimmbad', 'in die Eishalle', 'in die Boulderhalle']);
      return {
        params: { a, b, g, x },
        text: `Ein Besuch ${ort} kostet ${a} €. Mit einer Vorteilskarte für einmalig ${g} € kostet jeder Besuch nur ${b} €. Ab wie vielen Besuchen ist die Vorteilskarte günstiger?`,
        antwort: zahl(x),
        tipps: ['Wie viel Euro sparst du mit der Karte bei jedem Besuch?', `Bei jedem Besuch sparst du ${a - b} €. Die Ersparnis muss größer sein als ${g} €.`],
        loesung: [
          ['Ersparnis je Besuch:', `${a}\\ € - ${b}\\ € = ${a - b}\\ €`],
          [`Nach ${x - 1} Besuchen gespart:`, `${x - 1} \\cdot ${a - b}\\ € = ${(x - 1) * (a - b)}\\ €`],
          [`Nach ${x} Besuchen gespart:`, `${x} \\cdot ${a - b}\\ € = ${x * (a - b)}\\ €`],
          `Erst ab ${x} Besuchen ist die Ersparnis größer als ${g} €.`,
        ],
      };
    },
  },
]);

interface Plattenfolge {
  readonly id: string;
  readonly je: number;
  readonly fest: number;
  readonly satz: string;
  readonly bild: (n: number) => readonly Teil[];
}
const PLATTEN: readonly Plattenfolge[] = [
  { id: 'kreuz', je: 4, fest: 1, satz: 'Um die Platte in der Mitte liegen vier Arme mit je x Platten.', bild: (n) => [quadrat(0, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(-i - 1, 0), quadrat(0, i + 1), quadrat(0, -i - 1)]).flat()] },
  { id: 't-form', je: 3, fest: 1, satz: 'An die Platte in der Mitte schließen drei Arme mit je x Platten an.', bild: (n) => [quadrat(0, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(-i - 1, 0), quadrat(0, -i - 1)]).flat()] },
  { id: 'rahmen', je: 4, fest: 4, satz: 'An jeder der vier Seiten liegen x Platten, dazu kommen vier Eckplatten.', bild: (n) => reihe(n + 2, (i) => reihe(n + 2, (j) => [i, j] as const)).flat().filter(([i, j]) => i === 0 || j === 0 || i === n + 1 || j === n + 1).map(([i, j]) => quadrat(i, j)) },
  { id: 'winkel', je: 2, fest: 1, satz: 'An die Eckplatte schließen zwei Arme mit je x Platten an.', bild: (n) => [quadrat(0, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(0, i + 1)]).flat()] },
  { id: 'u-form', je: 3, fest: 2, satz: 'Zwischen und über den beiden Eckplatten liegen drei Stücke mit je x Platten.', bild: (n) => [quadrat(0, 0), quadrat(n + 1, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(0, i + 1), quadrat(n + 1, i + 1)]).flat()] },
  { id: 'z-form', je: 3, fest: 2, satz: 'An den beiden Knickstellen liegt je eine Platte. Dazu kommen drei Stücke mit je x Platten.', bild: (n) => [quadrat(0, 0), quadrat(0, n + 1), ...reihe(n, (i) => [quadrat(0, i + 1), quadrat(-i - 1, 0), quadrat(i + 1, n + 1)]).flat()] },
  { id: 'doppelreihe', je: 2, fest: 3, satz: 'Zwei Reihen mit je x Platten liegen übereinander. Am rechten Ende steht ein Stapel aus drei Platten.', bild: (n) => [...reihe(n, (i) => [quadrat(i, 0), quadrat(i, 1)]).flat(), quadrat(n, 0), quadrat(n, 1), quadrat(n, 2)] },
  { id: 'h-form', je: 5, fest: 2, satz: 'Zwei Platten sitzen an den Enden des Querbalkens. An ihnen hängen vier Arme mit je x Platten, der Querbalken hat ebenfalls x Platten.', bild: (n) => [quadrat(0, 0), quadrat(n + 1, 0), ...reihe(n, (i) => [quadrat(i + 1, 0), quadrat(0, i + 1), quadrat(0, -i - 1), quadrat(n + 1, i + 1), quadrat(n + 1, -i - 1)]).flat()] },
  { id: 'balken', je: 3, fest: 3, satz: 'Drei Reihen mit je x Platten liegen übereinander, dazu kommt am Ende ein Stapel aus drei Platten.', bild: (n) => reihe(n + 1, (i) => reihe(3, (j) => quadrat(i, j))).flat() },
];

export const m07mus01 = familie('M07-MUS-01', 'RS-M7-LB4', 7, [
  {
    'ungleichung-zum-text': (r) => {
      const hoechstens = r.bool();
      const [g, k] = ziehe(r, (t) => [t.int(4, 15), t.int(2, 9)] as const, ([p, q]) => p !== q);
      // Der Randwert wird von einer ganzen Zahl x genau erreicht: Nur so unterscheiden sich „≤“ und „<“ in den Lösungen.
      const b = g + k * r.int(4, 9);
      const [rel, um, streng] = hoechstens ? ['\\leq', '\\geq', '<'] : ['\\geq', '\\leq', '>'];
      const text = hoechstens
        ? `Sara nimmt ${b} € mit auf das Volksfest. Der Eintritt kostet ${g} €, jede Fahrt ${k} €. Sie fährt x-mal und kann dabei nicht mehr ausgeben, als sie mitgenommen hat.`
        : `Die Klasse 7a braucht für einen Ausflug mindestens ${b} €. In der Kasse sind schon ${g} €. Mit jedem verkauften Kuchen kommen ${k} € dazu. Sie verkauft x Kuchen.`;
      return {
        params: { hoechstens, g, k, b },
        text: `${text} Welche Ungleichung passt?`,
        antwort: waehleFormel(`${lin(k, g)} ${rel} ${b}`, [`${lin(k, g)} ${um} ${b}`, `${lin(g, k)} ${rel} ${b}`, `${lin(k, g)} ${streng} ${b}`]),
        tipps: ['Stelle zuerst den Term für den gesamten Geldbetrag auf.', hoechstens ? '„Nicht mehr als“ bedeutet: kleiner oder gleich.' : '„Mindestens“ bedeutet: größer oder gleich.'],
        loesung: [['Gesamter Geldbetrag in Euro:', lin(k, g)], hoechstens ? `Der Betrag darf höchstens ${b} € sein, genau ${b} € sind erlaubt.` : `Der Betrag muss mindestens ${b} € sein, genau ${b} € genügen.`, ['Ungleichung:', `${lin(k, g)} ${rel} ${b}`]],
      };
    },
    'umfangsterm': (r) => {
      const [k, a] = [r.int(2, 5), r.int(1, 9)];
      const richtig = lin(2 * k + 2, 2 * a);
      return {
        params: { k, a },
        text: `Ein Rechteck ist x cm breit. Seine Länge ist um ${a} cm größer als das ${k}-Fache der Breite. Welcher Term gibt den Umfang in cm an?`,
        antwort: waehleFormel(richtig, [lin(k + 1, a), lin(2 * k + 2, a), lin(2 * k, 2 * a)]),
        tipps: ['Gib zuerst die Länge als Term an.', ['Umfang aus Länge und Breite:', `u = 2 \\cdot (${lin(k, a)} + x)`]],
        loesung: [['Länge in cm:', lin(k, a)], ['Umfang in cm:', `u = 2 \\cdot (${lin(k, a)} + x)`], ['Vereinfachen:', `u = ${richtig}`]],
      };
    },
  },
  {
    'term-zum-plattenmuster': (r) => {
      const p = r.pick(PLATTEN);
      const richtig = p.fest === p.je && r.bool() ? `${p.je}(x + 1)` : lin(p.je, p.fest);
      // Jede falsche Antwort weicht spätestens in Figur 3 von der richtigen Anzahl ab; umgeformte richtige Terme sind ausgeschlossen.
      const anzahl = (je: number, fest: number): string => [1, 2, 3].map((x) => je * x + fest).join();
      const kandidaten: readonly (readonly [string, number, number])[] = [
        [lin(p.je, 0), p.je, 0], [lin(p.je + 1, 0), p.je + 1, 0], [lin(1, p.je + p.fest - 1), 1, p.je + p.fest - 1], [`${p.je}(x + 1)`, p.je, p.je], [lin(p.je, p.fest + p.je), p.je, p.fest + p.je], [lin(p.je, -1), p.je, -1],
      ];
      const falsch = waehle(r, kandidaten.filter(([, a, b]) => anzahl(a, b) !== anzahl(p.je, p.fest)), 3).map(([t]) => t);
      return {
        params: { muster: p.id, je: p.je, fest: p.fest },
        text: 'Du siehst die Figuren 1, 2 und 3 eines Plattenmusters. Welcher Term gibt die Anzahl der Platten in Figur x an?',
        figur: folge(p.bild),
        antwort: waehleFormel(richtig, falsch),
        tipps: ['Zerlege die Figuren in gleich lange Teile. Welche Platten kommen in jeder Figur gleich oft vor?', 'Prüfe deinen Term mit x = 1, x = 2 und x = 3.'],
        loesung: [p.satz, ['Term:', richtig === lin(p.je, p.fest) ? richtig : `${lin(p.je, p.fest)} = ${richtig}`]],
      };
    },
    // k(x + a) − kx + c: Das Ergebnis hängt nicht von der gedachten Zahl ab.
    'zahlentrick': (r) => {
      const [k, a, c] = [r.int(2, 6), r.int(2, 9), r.int(1, 9)];
      const wert = k * a - c;
      return {
        params: { k, a, c },
        text: `Zahlentrick: Denke dir eine Zahl. Addiere ${a}. Multipliziere das Ergebnis mit ${k}. Subtrahiere das ${k}-Fache deiner gedachten Zahl. Subtrahiere noch ${c}. Welche Zahl kommt immer heraus?`,
        antwort: zahl(wert),
        tipps: ['Rechne mit x für die gedachte Zahl und schreibe jeden Schritt als Term auf.', ['Vereinfache:', `${k}(x + ${a}) - ${k}x - ${c}`]],
        loesung: [['Term:', `${k}(x + ${a}) - ${k}x - ${c}`], ['Ausmultiplizieren:', `${k}x + ${k * a} - ${k}x - ${c}`], ['Zusammenfassen:', `${k * a} - ${c} = ${wert}`], `Die Terme mit x heben sich auf. Es kommt immer ${z(wert)} heraus.`],
      };
    },
  },
  {
    'groesste-figur': (r) => {
      const p = r.pick(PLATTEN);
      const n = r.int(8, 25);
      const s = p.je * n + p.fest + r.int(1, p.je - 1);
      return {
        params: { muster: p.id, je: p.je, fest: p.fest, n, s },
        text: `Du siehst die Figuren 1, 2 und 3 eines Plattenmusters. Für eine einzige Figur stehen ${s} Platten bereit. Welche Nummer hat die größte Figur, die du damit legen kannst?`,
        figur: folge(p.bild),
        antwort: zahl(n),
        tipps: ['Stelle einen Term für die Anzahl der Platten in Figur x auf.', ['Es dürfen höchstens so viele Platten sein, wie bereitstehen:', `${lin(p.je, p.fest)} \\leq ${s}`]],
        loesung: [p.satz, ['Ungleichung:', `${lin(p.je, p.fest)} \\leq ${s}`], [`${p.fest} subtrahieren:`, `${p.je}x \\leq ${s - p.fest}`], [`Probe mit x = ${n}:`, `${p.je} \\cdot ${n} + ${p.fest} = ${p.je * n + p.fest} \\leq ${s}`], [`Probe mit x = ${n + 1}:`, `${p.je} \\cdot ${n + 1} + ${p.fest} = ${p.je * (n + 1) + p.fest} > ${s}`], `Die größte Figur hat die Nummer ${n}.`],
      };
    },
    'zahlentrick-umkehren': (r) => {
      const [k, a, x] = [r.int(3, 7), r.int(2, 9), r.int(3, 20)];
      const e = (k - 1) * x + k * a;
      return {
        params: { k, a, x, e },
        text: `Zahlentrick: Denke dir eine Zahl. Addiere ${a}. Multipliziere das Ergebnis mit ${k}. Subtrahiere deine gedachte Zahl. Ben erhält ${e}. Welche Zahl hat er sich gedacht?`,
        antwort: zahl(x),
        tipps: ['Rechne mit x für die gedachte Zahl. Denke an die Klammer beim Multiplizieren.', ['Gleichung:', `${k}(x + ${a}) - x = ${e}`]],
        loesung: [['Gleichung:', `${k}(x + ${a}) - x = ${e}`], ['Ausmultiplizieren und zusammenfassen:', `${lin(k - 1, k * a)} = ${e}`], [`${k * a} subtrahieren:`, `${lin(k - 1, 0)} = ${e - k * a}`], ['Lösung:', `x = ${x}`], `Ben hat sich die Zahl ${x} gedacht.`],
      };
    },
  },
]);
