// Kernaufgaben der Spezialmissionen und Geschichten in Achsenburg (QM-D1). Noch nicht fachlich freigegeben.
import type { EbeneFigur, Rational, TabelleFigure } from '../../math/types';
import { FigurBuilder } from '../../math/geometry';
import { felder } from '../../math/generators/grundwissen/bau';
import { waehleText, zahl } from '../../math/generators/welten34/bau';
import { bruch } from '../../math/generators/zwHelpers';
import type { Kernaufgaben } from './typen';

const ganz = (n: number): Rational => bruch(n, 1);

/** Hof mit der Seitenlänge a + b: Q₁ und Q₂ sind schon gefliest, R₁ und R₂ sind die Lücke. Kein Flächeninhalt steht in der Figur. */
function hofFigur(): EbeneFigur {
  const [a, s] = [3, 5];
  const f = new FigurBuilder('m');
  const ecken: readonly (readonly [string, number, number])[] = [
    ['A', 0, 0], ['P', a, 0], ['B', s, 0], ['Q', s, a], ['C', s, s], ['R', a, s], ['D', 0, s], ['S', 0, a], ['M', a, a],
  ];
  for (const [n, x, y] of ecken) f.punkt(n, x, y, false);
  f.flaeche(['A', 'B', 'C', 'D'], 'figur');
  f.flaeche(['A', 'P', 'M', 'S'], 'teil', 'Q_1');
  f.flaeche(['P', 'B', 'Q', 'M'], 'teil', 'R_1');
  // Reihenfolge: Die erste und die vierte Teilfläche haben dieselbe Farbe, also beide Quadrate.
  f.flaeche(['S', 'M', 'R', 'D'], 'teil', 'R_2');
  f.flaeche(['M', 'Q', 'C', 'R'], 'teil', 'Q_2');
  f.strecke('P', 'R', 'hilfslinie').strecke('S', 'Q', 'hilfslinie');
  f.mass('A', 'P', 'a', ganz(3), 'm').mass('P', 'B', 'b', ganz(2), 'm');
  f.mass('B', 'Q', 'a', ganz(3), 'm').mass('Q', 'C', 'b', ganz(2), 'm');
  return f.build();
}

/** Parallelogramm mit Grundseite 60 m, Höhe 40 m und schräger Seite 50 m (Überhang 30 m). */
function grundstueckFigur(): EbeneFigur {
  const f = new FigurBuilder('m');
  f.punkt('A', 0, 0).punkt('B', 60, 0).punkt('C', 90, 40).punkt('D', 30, 40);
  f.flaeche(['A', 'B', 'C', 'D'], 'figur');
  const fuss = f.hoehe('A', 'B', 'D', 'F');
  f.mass('A', 'B', 'g', ganz(60), 'm').mass('B', 'C', 'b', ganz(50), 'm').mass(fuss, 'D', 'h', ganz(40), 'm', { platz: 'rechts' });
  return f.build();
}

const GAESTE: TabelleFigure = {
  kind: 'tabelle',
  spalten: ['', 'Nachspeise', 'keine Nachspeise', 'gesamt'],
  zeilen: [['Suppe', '10', '', '25'], ['keine Suppe', '', '', ''], ['gesamt', '21', '', '40']],
};

export const KERN_ACHSENBURG: Kernaufgaben = {
  // Spezialmissionen
  'ab-hefte': {
    familie: 'M08-POT-01',
    geheim: ['9960', '9 960', '10 000', '10000', 'zehntausend'],
    entwurf: {
      params: { basis: 10, hochzahl: 4, geliefert: 40 },
      text: 'Herr Ziffer hat 10⁴ Programmhefte bestellt. Die Druckerei hat 10 · 4 gerechnet und nur 40 Hefte geliefert. Wie viele Hefte fehlen noch?',
      antwort: zahl(9960),
      tipps: ['Die Hochzahl gibt an, wie oft die Basis als Faktor vorkommt.', ['Berechne zuerst, wie viele Hefte bestellt waren:', '10^4 = 10 \\cdot 10 \\cdot 10 \\cdot 10']],
      loesung: [['Bestellt waren:', '10^4 = 10 \\cdot 10 \\cdot 10 \\cdot 10 = 10\\,000'], ['Davon sind 40 Hefte schon da:', '10\\,000 - 40 = 9960'], 'Es fehlen noch 9960 Hefte.'],
    },
  },
  'ab-torte': {
    familie: 'M08-BRG-01',
    geheim: ['8', 'acht', '8 Personen', 'acht Personen', 'zu acht', 'Achtel'],
    entwurf: {
      params: { stuecke: 16, jePerson: 2 },
      text: 'Eine Torte ist in 16 gleich große Stücke geteilt. Jede Person am Tisch bekommt genau 2 Stücke, dann ist die Torte weg. Die Anzahl der Personen ist x. Wie viele Personen sitzen am Tisch?',
      formel: '\\frac{16}{x} = 2',
      antwort: zahl(8),
      tipps: ['Die Anzahl der Stücke geteilt durch die Anzahl der Personen ergibt die Stücke für eine Person. Dabei darf x nicht 0 sein.', ['Multipliziere beide Seiten der Gleichung mit x:', '16 = 2x']],
      loesung: [['Definitionsmenge:', 'x \\neq 0'], ['Mit x multiplizieren:', '16 = 2x'], ['Durch 2 teilen:', 'x = 8'], ['Probe:', '\\tfrac{16}{8} = 2'], 'Am Tisch sitzen 8 Personen. Jede bekommt ein Achtel der Torte.'],
    },
  },
  'ab-messe': {
    familie: 'M08-HFK-01',
    geheim: ['80 %', '80 Prozent', 'achtzig Prozent'],
    entwurf: {
      params: { zufrieden: 160, befragt: 200 },
      text: 'Auf der Messe wurden 200 Personen befragt. 160 davon waren zufrieden. Berechne die relative Häufigkeit in Prozent.',
      antwort: zahl(80),
      tipps: ['Teile die Anzahl der Zufriedenen durch die Anzahl aller Befragten.', 'Kürze den Bruch so, dass im Nenner 100 steht.'],
      loesung: [['Relative Häufigkeit:', '\\tfrac{160}{200} = \\tfrac{80}{100} = 80\\,\\%'], 'Auf der Messe waren 80 % der Befragten zufrieden.'],
    },
  },
  'ab-umfrage': {
    familie: 'M08-HFK-01',
    geheim: ['10 Prozentpunkte', '10 Prozentpunkten', 'zehn Prozentpunkte', 'zehn Prozentpunkten'],
    entwurf: {
      params: { zufrieden: 9, befragt: 10 },
      text: 'Im Kaufhaus waren 9 von 10 Befragten zufrieden, das sind 90 %. Angenommen, eine der zufriedenen Personen hätte anders geantwortet. Um wie viele Prozentpunkte wäre die relative Häufigkeit dann kleiner? (Prozentpunkte geben den Unterschied zwischen zwei Prozentsätzen an.)',
      antwort: zahl(10),
      tipps: ['Überlege zuerst, wie viele der Befragten dann noch zufrieden wären.', 'Berechne den neuen Anteil in Prozent und ziehe ihn von 90 % ab.'],
      loesung: [['Neue relative Häufigkeit:', '\\tfrac{8}{10} = 80\\,\\%'], ['Unterschied in Prozentpunkten:', '90 - 80 = 10'], 'Eine einzige Antwort macht hier 10 Prozentpunkte aus. Dann hätte das Kaufhaus genau denselben Anteil wie die Messe mit 160 von 200.'],
    },
  },
  'ab-grundstueck': {
    familie: 'M06-GEO-02',
    geheim: ['2400', '2400 m²', '2400 Quadratmeter'],
    entwurf: {
      params: { g: 60, h: 40, b: 50 },
      text: 'Das schiefe Grundstück ist ein Parallelogramm. Seine Grundseite ist 60 m lang, die schräge Seite 50 m. Die Höhe zur Grundseite beträgt 40 m. Berechne den Flächeninhalt in Quadratmetern.',
      figur: grundstueckFigur(),
      antwort: zahl(2400),
      tipps: ['Schneide in Gedanken links ein Dreieck ab und setze es rechts an. So entsteht ein Rechteck. Welche beiden Längen hat es?', ['Du brauchst nicht jede Angabe. Für das Parallelogramm gilt:', 'A = g \\cdot h']],
      loesung: [['Flächeninhalt des Parallelogramms:', 'A = 60\\ \\text{m} \\cdot 40\\ \\text{m} = 2400\\ \\text{m}^2'], 'Die schräge Seite mit 50 m brauchst du nicht.', ['Rechteck der Gärtnerei zum Vergleich:', 'A = 60\\ \\text{m} \\cdot 40\\ \\text{m} = 2400\\ \\text{m}^2'], 'Beide Grundstücke sind gleich groß.'],
    },
  },
  'ab-giebel': {
    familie: 'M08-DRE-01',
    geheim: ['c = 6 m, α = 40° und β = 40°', 'WSW', 'anliegende Winkel', 'anliegenden Winkel', 'anliegenden Winkeln'],
    entwurf: {
      params: { c: 6, alpha: 40, beta: 40, gamma: 100 },
      text: 'Der Burggiebel ist ein Dreieck ABC mit der Grundseite c = 6 m und den Winkeln α = 40°, β = 40° und γ = 100°. Dabei liegt γ der Seite c gegenüber. Welche Angaben auf dem Zettel legen Form und Größe des Dreiecks eindeutig fest?',
      antwort: waehleText('c = 6 m, α = 40° und β = 40°', ['α = 40°, β = 40° und γ = 100°', 'c = 6 m und γ = 100°', 'c = 6 m und a = b']),
      tipps: ['Prüfe bei jedem Zettel: Kannst du damit noch ein anderes Dreieck zeichnen, das nicht kongruent ist?', 'Ohne Länge bleibt die Größe offen. Mit nur zwei Angaben bleibt die Form offen.'],
      loesung: ['Drei Winkel: Ein vergrößertes Dreieck hat dieselben Winkel. Die Größe fehlt.', 'Nur c und γ oder nur c und a = b: Dazu gibt es viele verschiedene Dreiecke.', 'Mit c, α und β sind eine Seite und die beiden anliegenden Winkel bekannt. Nach dem Kongruenzsatz WSW ist das Dreieck eindeutig.'],
    },
  },
  'ab-kiste': {
    familie: 'M08-RAU-01',
    geheim: ['80', '80 cm', '80 Zentimeter', 'achtzig Zentimeter', 'doppelt so tief', 'halb so tief'],
    entwurf: {
      params: { q: '1/2', bild: 40 },
      text: 'Im Schrägbild der Kiste sind die Kanten, die nach hinten verlaufen, 40 cm lang gezeichnet. Die Vorderseite ist in Originalgröße gezeichnet. Der Verzerrungsmaßstab ist q, der Verzerrungswinkel ω. Wie tief muss die Kiste in Wirklichkeit sein? Gib die Tiefe in Zentimetern an.',
      formel: 'q = \\tfrac{1}{2}, \\quad \\omega = 45^\\circ',
      antwort: zahl(80),
      tipps: ['Im Schrägbild gilt: gezeichnete Länge = q · wahre Länge.', 'Kehre die Rechnung um: Teile die gezeichnete Länge durch q.'],
      loesung: [['Wahre Länge:', '40\\ \\text{cm} : \\tfrac{1}{2} = 40\\ \\text{cm} \\cdot 2 = 80\\ \\text{cm}'], 'Die Kiste muss 80 cm tief sein. Gebaut wurden nur 40 cm.'],
    },
  },
  'ab-sack': {
    familie: 'M08-GLE-01',
    geheim: ['4', 'vier', '4 kg', '4 Kilogramm', 'vier Kilogramm', '8 Kilogramm', 'x = 4'],
    entwurf: {
      params: { saecke: 2, gewicht: 3, gesamt: 11 },
      text: 'Zwei gleich schwere Säcke und ein Gewicht von 3 kg wiegen zusammen 11 kg. Stelle eine Gleichung auf. Wie viele Kilogramm wiegt ein Sack?',
      antwort: zahl(4),
      tipps: ['Ein Sack wiegt x kg. Welcher Term beschreibt dann beide Säcke und das Gewicht zusammen?', ['Löse die Gleichung:', '2x + 3 = 11']],
      loesung: [['Gleichung:', '2x + 3 = 11'], ['3 subtrahieren:', '2x = 8'], ['Durch 2 teilen:', 'x = 4'], ['Probe:', '2 \\cdot 4 + 3 = 11'], 'Ein Sack wiegt 4 kg.'],
    },
  },
  'ab-rad': {
    familie: 'M08-HFK-01',
    geheim: ['48', '48 %', '48 Prozent', '24-mal'],
    entwurf: {
      params: { faelle: 50, blau: 26 },
      text: 'Ein Glücksrad hat vier rote und vier blaue Felder, alle sind gleich groß. Frau Zufall hat 50 Fälle notiert, in denen mehrmals hintereinander Blau kam. Bei der nächsten Drehung kam dann 26-mal wieder Blau, sonst Rot. Berechne die relative Häufigkeit von Rot in Prozent.',
      antwort: zahl(48),
      tipps: ['Berechne zuerst, wie oft in diesen Fällen Rot kam.', 'Teile diese Anzahl durch die Anzahl aller Fälle und erweitere auf den Nenner 100.'],
      loesung: [['Anzahl Rot:', '50 - 26 = 24'], ['Relative Häufigkeit:', '\\tfrac{24}{50} = \\tfrac{48}{100} = 48\\,\\%'], 'Auch nach einer Reihe Blau kommt Rot nur etwa in der Hälfte der Fälle. Rot ist nicht „dran“.'],
    },
  },
  'ab-rahmen': {
    familie: 'M08-DRE-02',
    geheim: ['5', 'fünf', '5 Rahmen', 'fünf verschiedene Rahmen'],
    entwurf: {
      params: { a: 3, b: 4 },
      text: 'Auf dem Zettel für den dreieckigen Rahmen stehen nur zwei Seitenlängen: 3 m und 4 m. Die dritte Latte soll eine ganze Zahl von Metern lang sein. Wie viele verschiedene Längen sind für sie möglich?',
      antwort: zahl(5),
      tipps: ['In jedem Dreieck sind zwei Seiten zusammen länger als die dritte Seite.', 'Die dritte Seite ist kürzer als 3 m + 4 m und länger als 4 m − 3 m. Zähle die ganzen Zahlen dazwischen.'],
      loesung: [['Dreiecksungleichung für die dritte Seite c in Metern:', '4 - 3 < c < 4 + 3'], ['Also:', '1 < c < 7'], 'Möglich sind 2 m, 3 m, 4 m, 5 m und 6 m, also 5 verschiedene Längen.', 'Zwei Seitenlängen legen ein Dreieck nicht fest. Erst mit der dritten ist es eindeutig (SSS).'],
    },
  },
  'ab-waggon': {
    familie: 'M07-VEK-01',
    geheim: ['2 nach links', 'zwei nach links', '2 nach oben', 'zwei nach oben', '(-2|2)', '(-2 | 2)'],
    entwurf: {
      params: { zx: 3, zy: 5, wx: 5, wy: 3 },
      text: 'Der Waggon soll im Punkt Z stehen. Vom Ursprung aus wurde er aber 5 Einheiten nach rechts und 3 Einheiten nach oben abgestellt, dort liegt der Punkt W. Um welchen Vektor muss er von W nach Z verschoben werden?',
      formel: 'Z(3 \\mid 5)',
      antwort: { art: 'paar', paar: { form: 'vektor', name: '\\overrightarrow{WZ}', x: ganz(-2), y: ganz(2) } },
      tipps: ['Bestimme zuerst die Koordinaten von W. Die x-Koordinate steht immer an erster Stelle.', 'Rechne Spitze minus Fuß: Koordinaten von Z minus Koordinaten von W.'],
      loesung: [['Der Waggon steht im Punkt:', 'W(5 \\mid 3)'], ['Spitze minus Fuß:', '\\overrightarrow{WZ} = \\begin{pmatrix} 3 - 5 \\\\ 5 - 3 \\end{pmatrix} = \\begin{pmatrix} -2 \\\\ 2 \\end{pmatrix}'], 'Der Waggon muss 2 Einheiten nach links und 2 Einheiten nach oben.'],
    },
  },
  'ab-saft': {
    familie: 'M07-PRO-01',
    geheim: ['20', '20 %', '20 Prozent', 'zwanzig Prozent'],
    entwurf: {
      params: { preis: 8, kisten: 5, bezahlt: 4 },
      text: 'Eine Kiste Traubensaft kostet 8 €. Im Angebot bekommst du fünf Kisten und bezahlst nur vier. Wie viel Prozent sparst du gegenüber dem normalen Preis für fünf Kisten?',
      antwort: zahl(20),
      tipps: ['Prozent wovon? Der Grundwert ist der normale Preis für alle Kisten, die du bekommst.', 'Berechne den Grundwert und den gesparten Betrag. Teile dann den gesparten Betrag durch den Grundwert.'],
      loesung: [['Grundwert:', '5 \\cdot 8\\ \\text{€} = 40\\ \\text{€}'], ['Gespart wird eine Kiste, also 8 €:', '\\tfrac{8}{40} = \\tfrac{1}{5} = 20\\,\\%'], 'Du sparst 20 %. Auf 25 % kommt man nur, wenn man fälschlich mit vier Kisten als Grundwert rechnet.'],
    },
  },
  'ab-koffer': {
    familie: 'M08-FKT-01',
    geheim: ['9', 'neun', 'Zimmer 9'],
    entwurf: {
      params: { m: 2, t: 1, x: 4 },
      text: 'Das Hotel vergibt seine Zimmer mit einer Funktion: x gibt an, als wievielter Gast jemand ankommt, y ist die Zimmernummer. Frau Rot kam als vierter Gast an. In der Liste stehen für sie zwei verschiedene Zimmer, aber nur eines passt zur Funktion. Berechne die richtige Zimmernummer.',
      formel: 'y = 2x + 1',
      antwort: zahl(9),
      tipps: ['Zu jedem x-Wert gehört bei einer Funktion genau ein y-Wert. Welcher x-Wert gehört zu Frau Rot?', 'Setze 4 für x in die Funktionsgleichung ein.'],
      loesung: [['Einsetzen:', 'y = 2 \\cdot 4 + 1 = 9'], 'Frau Rot wohnt in Zimmer 9. Dorthin gehört ihr Koffer.'],
    },
  },
  'ab-pfosten': {
    familie: 'M08-GER-01',
    geheim: ['3', 'drei', '(6|3)', '(6 | 3)', 'dritte Pfosten', 'der dritte'],
    entwurf: {
      params: { m: '1/2', x: 6 },
      text: 'Die Pfosten P, Q und R einer Rebenreihe sollen auf einer Geraden durch den Ursprung stehen. Zwei Pfosten stehen richtig. Bei einem stimmt nur die x-Koordinate. Finde ihn und berechne seine richtige y-Koordinate.',
      formel: 'P(2 \\mid 1), \\quad Q(4 \\mid 2), \\quad R(6 \\mid 4)',
      antwort: zahl(3),
      tipps: ['Berechne für jeden Pfosten den Quotienten aus y-Koordinate und x-Koordinate.', 'Zwei Quotienten sind gleich. Das ist die Steigung m. Setze die x-Koordinate des falschen Pfostens in y = m · x ein.'],
      loesung: [['Pfosten P:', '1 : 2 = \\tfrac{1}{2}'], ['Pfosten Q:', '2 : 4 = \\tfrac{1}{2}'], ['Pfosten R passt nicht:', '4 : 6 = \\tfrac{2}{3}'], ['Richtige y-Koordinate von R:', 'y = \\tfrac{1}{2} \\cdot 6 = 3'], 'Der Pfosten R muss im Punkt (6 | 3) stehen.'],
    },
  },
  'ab-hof-flaeche': {
    familie: 'M08-BIN-02',
    geheim: ['12', 'zwölf', '12 m²', '12 Quadratmeter', '25 m²', '25 Quadratmeter'],
    entwurf: {
      params: { a: 3, b: 2 },
      text: 'Ein quadratischer Hof hat die Seitenlänge 3 m + 2 m. Gefliest sind nur die Quadrate Q₁ mit der Seitenlänge 3 m und Q₂ mit der Seitenlänge 2 m. Wie viele Quadratmeter des Hofs sind noch nicht gefliest?',
      figur: hofFigur(),
      antwort: zahl(12),
      tipps: ['Welche Teile der Figur sind noch nicht gefliest? Du kannst auch den ganzen Hof mit den beiden Quadraten vergleichen.', 'Die Lücke besteht aus den Rechtecken R₁ und R₂. Beide sind 3 m lang und 2 m breit.'],
      loesung: [
        ['Ganzer Hof:', '(3 + 2)^2 = 5^2 = 25'],
        ['Gefliest sind nur Q₁ und Q₂:', '3^2 + 2^2 = 9 + 4 = 13'],
        ['Es fehlen in Quadratmetern:', '25 - 13 = 12'],
        ['In der Figur sind das die zwei gleich großen Rechtecke R₁ und R₂:', '2 \\cdot 3 \\cdot 2 = 12'],
        ['Allgemein hat jedes dieser Rechtecke den Flächeninhalt a · b. Beide zusammen sind das Mittelglied 2ab:', '(a + b)^2 = a^2 + 2ab + b^2'],
      ],
    },
  },
  'ab-hof-fliesen': {
    familie: 'M08-BIN-01',
    geheim: ['48', '48 Fliesen', 'achtundvierzig'],
    entwurf: {
      params: { a: 3, b: 2, fliese: 50 },
      text: 'Im Hof fehlen noch zwei Rechtecke, jedes ist 3 m lang und 2 m breit. Die Fliesen sind quadratisch mit der Seitenlänge 50 cm und werden ohne Fugen und ohne Verschnitt verlegt. Wie viele Fliesen braucht man für beide Rechtecke zusammen?',
      antwort: zahl(48),
      tipps: ['Überlege zuerst, wie viele Fliesen nebeneinander auf einen Meter passen.', 'Berechne, wie viele Fliesen in ein Rechteck der Länge nach und der Breite nach passen.'],
      loesung: [['Auf 1 m passen 2 Fliesen, auf 3 m und 2 m also:', '3 \\cdot 2 = 6, \\quad 2 \\cdot 2 = 4'], ['Fliesen für ein Rechteck:', '6 \\cdot 4 = 24'], ['Fliesen für beide Rechtecke:', '2 \\cdot 24 = 48'], ['Probe: Auf 1 m² liegen 4 Fliesen, es fehlen 12 m²:', '12 \\cdot 4 = 48']],
    },
  },
  'ab-spielfeld': {
    familie: 'M08-EXT-01',
    geheim: ['25', '25 m²', '25 Quadratmeter', '5 mal 5', 'fünf mal fünf', 'Quadrat'],
    entwurf: {
      params: { umfang: 20 },
      text: 'Mit genau 20 m Absperrband wird ein rechteckiges Spielfeld abgesteckt. Eine Seite ist x m lang, die andere (10 − x) m. Wie groß kann der Flächeninhalt höchstens werden? Gib ihn in Quadratmetern an.',
      formel: 'A(x) = x \\cdot (10 - x)',
      antwort: zahl(25),
      tipps: ['Setze nacheinander verschiedene Zahlen für x ein und vergleiche die Flächeninhalte.', ['Du kannst den Term auch in die Scheitelform umformen:', 'A(x) = -(x - 5)^2 + 25']],
      loesung: [['Werte vergleichen:', '7 \\cdot 3 = 21, \\quad 6 \\cdot 4 = 24, \\quad 5 \\cdot 5 = 25, \\quad 4 \\cdot 6 = 24'], ['Quadratische Ergänzung:', 'A(x) = -x^2 + 10x = -(x - 5)^2 + 25'], 'Das Quadrat der Klammer ist mindestens 0. Der größte Wert wird deshalb für x = 5 angenommen.', 'Der Flächeninhalt beträgt höchstens 25 m².'],
    },
  },
  'ab-bestellung': {
    familie: 'M08-VIE-01',
    geheim: ['rechter Winkel', 'rechten Winkel', 'rechte Winkel', 'rechten Winkeln'],
    entwurf: {
      params: { gesucht: 'quadrat' },
      text: 'Frau Raute möchte nur quadratische Fliesen. Bei welcher Bestellung bekommt sie sicher Quadrate?',
      antwort: waehleText('vier gleich lange Seiten und ein rechter Winkel', ['vier gleich lange Seiten und gegenüberliegende Seiten parallel', 'vier gleich lange Seiten und zueinander senkrechte Diagonalen', 'vier rechte Winkel']),
      tipps: ['Prüfe jede Bestellung: Gibt es ein Viereck, das dazu passt, aber kein Quadrat ist?', 'Welche der genannten Eigenschaften hat jede Raute ohnehin? Sie helfen nicht weiter. Denke auch an das Rechteck.'],
      loesung: ['In jeder Raute sind gegenüberliegende Seiten parallel und die Diagonalen stehen senkrecht aufeinander. Diese Angaben schließen schiefe Rauten nicht aus.', 'Vier rechte Winkel hat auch jedes Rechteck.', 'Eine Raute mit einem rechten Winkel hat vier rechte Winkel. Sie ist immer ein Quadrat.'],
    },
  },
  // Weitere Geschichten
  'ab-teddy': {
    familie: 'M08-HFK-01',
    geheim: ['60 %', '60 Prozent', '75 %', '75 Prozent'],
    entwurf: {
      params: { ida: [12, 20], ben: [9, 12] },
      text: 'Ida hat bei 20 Würfen 12-mal getroffen, Ben bei 12 Würfen 9-mal. Berechne für beide die relative Häufigkeit der Treffer in Prozent.',
      antwort: felder([['Ida:'], 60, '\\%'], [['Ben:'], 75, '\\%']),
      tipps: ['Teile jeweils die Anzahl der Treffer durch die Anzahl der Würfe.', 'Kürze oder erweitere die Brüche so, dass im Nenner 100 steht. Bei Ben hilft es, zuerst mit 3 zu kürzen.'],
      loesung: [['Ida:', '\\tfrac{12}{20} = \\tfrac{60}{100} = 60\\,\\%'], ['Ben:', '\\tfrac{9}{12} = \\tfrac{3}{4} = 75\\,\\%'], 'Ben hat seltener getroffen, aber auch seltener geworfen. Seine relative Häufigkeit ist größer.'],
    },
  },
  'ab-gaeste': {
    familie: 'M08-DAT-01',
    geheim: ['4', 'vier Gäste', '36 Gäste', '4 Gäste'],
    entwurf: {
      params: { gesamt: 40, suppe: 25, nachspeise: 21, beides: 10 },
      text: 'Im Parkcafé waren 40 Gäste. 25 hatten Suppe, 21 hatten Nachspeise und 10 hatten beides. Diese 10 sind in beiden Zahlen mitgezählt. Ergänze die Vierfeldertafel. Wie viele Gäste hatten weder Suppe noch Nachspeise?',
      figur: GAESTE,
      antwort: zahl(4),
      tipps: ['Wer beides hatte, wird in beiden Listen gezählt. Berechne zuerst, wie viele Gäste keine Suppe hatten.', 'Berechne dann, wie viele Gäste nur Nachspeise hatten. Beide Zahlen stehen in der Zeile „keine Suppe“.'],
      loesung: [['Keine Suppe insgesamt:', '40 - 25 = 15'], ['Nur Nachspeise:', '21 - 10 = 11'], ['Weder Suppe noch Nachspeise:', '15 - 11 = 4'], ['Probe: nur Suppe, nur Nachspeise, beides, nichts davon:', '15 + 11 + 10 + 4 = 40']],
    },
  },
  'ab-brezen': {
    familie: 'M08-BIN-02',
    geheim: ['399', '399 Brezen'],
    entwurf: {
      params: { a: 20, b: 1 },
      text: 'In der Bäckerei stehen 19 Bleche mit je 21 Brezen. Berechne mit einer binomischen Formel, wie viele Brezen das sind.',
      formel: '19 \\cdot 21',
      antwort: zahl(399),
      tipps: ['Beide Zahlen liegen gleich weit von 20 entfernt.', ['Nutze die dritte binomische Formel:', '(a - b)(a + b) = a^2 - b^2']],
      loesung: [['Umschreiben:', '19 \\cdot 21 = (20 - 1)(20 + 1)'], ['Dritte binomische Formel:', '20^2 - 1^2 = 400 - 1 = 399'], 'Es sind 399 Brezen, eine weniger als bei 20 · 20.'],
    },
  },
  'ab-kerzen': {
    familie: 'M08-GLE-01',
    geheim: ['48', 'achtundvierzig', 'x = 48'],
    entwurf: {
      params: { spaeter: 12, frueher: 18 },
      text: 'Der Kellermeister ist heute x Jahre alt. In 12 Jahren ist er genau doppelt so alt, wie er vor 18 Jahren war. Stelle eine Gleichung auf. Wie alt ist er heute?',
      antwort: zahl(48),
      tipps: ['Schreibe zwei Terme auf: sein Alter in 12 Jahren und sein Alter vor 18 Jahren.', ['Das Alter in 12 Jahren ist das Doppelte des Alters vor 18 Jahren:', 'x + 12 = 2(x - 18)']],
      loesung: [['Gleichung:', 'x + 12 = 2(x - 18)'], ['Klammer auflösen:', 'x + 12 = 2x - 36'], ['x subtrahieren und 36 addieren:', '48 = x'], ['Probe:', '48 + 12 = 60, \\quad 2 \\cdot (48 - 18) = 2 \\cdot 30 = 60'], 'Er ist heute 48 Jahre alt.'],
    },
  },
};
