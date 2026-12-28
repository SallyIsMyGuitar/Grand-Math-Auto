// Kernaufgaben der Spezialmissionen und Geschichten in Wurzelburg (QM-D1). Noch nicht fachlich freigegeben.
// Ohne Taschenrechner lösbar (Stufe 1). Jeder Aufgabentext enthält alle Angaben der Geschichte, die man braucht.
import { felder, gr, kommazahl } from '../../math/generators/grundwissen/bau';
import { bruchwert, waehleText, zahl } from '../../math/generators/welten34/bau';
import { bruch, punkt, skizze } from '../../math/generators/zwHelpers';
import type { Kernaufgaben } from './typen';

const EURO = '\\text{€}';

export const KERN_WURZELBURG: Kernaufgaben = {
  'wb-ziffer-wurzel2': {
    familie: 'M09-ZAH-01',
    geheim: ['irrational', 'irrationale Zahl', 'enden nie', 'nie enden', 'nie periodisch', 'nie fertig'],
    entwurf: {
      params: { radikand: 2 },
      text: 'Der Archivar will die Wurzel aus 2 als Dezimalzahl vollständig aufschreiben. Bei der tausendsten Nachkommastelle ist er schon. Was gilt für die Nachkommastellen dieser Zahl?',
      formel: '\\sqrt{2} = 1{,}41421356\\ldots',
      antwort: waehleText('Sie hören nie auf und wiederholen sich nie periodisch.', [
        'Sie hören nach sehr vielen Stellen auf.',
        'Sie hören nie auf, wiederholen sich aber ab einer Stelle periodisch.',
        'Sie hören nach der achten Stelle auf.',
      ]),
      tipps: ['Überlege zuerst: Gibt es einen Bruch aus ganzen Zahlen, dessen Quadrat genau 2 ist?', 'Nur rationale Zahlen haben eine abbrechende oder periodische Dezimaldarstellung. Die Wurzel aus 2 ist nicht rational.'],
      loesung: ['Kein Bruch aus ganzen Zahlen hat das Quadrat 2. Die Wurzel aus 2 ist also irrational.', 'Die Dezimaldarstellung einer irrationalen Zahl bricht nie ab und wird nie periodisch.'],
    },
  },
  'wb-bruchmann-verboten': {
    familie: 'M08-BRG-01',
    geheim: ['x = 4', 'x gleich 4', 'genau vier', 'Vier minus vier', 'vier Leute im Haus'],
    entwurf: {
      params: { stuecke: 12, personal: 4 },
      text: 'Im Café werden 12 Stücke Kuchen verteilt. Von den x Leuten im Haus arbeiten 4 dort und essen nichts. Die Rechenmaschine berechnet die Anzahl der Stücke pro Gast mit diesem Term. Bei welcher Zahl für x qualmt sie, weil der Term nicht definiert ist?',
      formel: '\\frac{12}{x - 4}',
      antwort: zahl(4),
      tipps: ['Durch welche Zahl darf man nie teilen? Schau dir den Nenner an.', ['Setze den Nenner gleich 0 und löse nach x auf:', 'x - 4 = 0']],
      loesung: [['Nenner gleich 0 setzen:', 'x - 4 = 0'], ['Auf beiden Seiten 4 addieren:', 'x = 4'], 'Sind nur die 4 Angestellten im Haus, gibt es keinen Gast. Durch 0 kann man nicht teilen.'],
    },
  },
  'wb-bruchmann-gaeste': {
    familie: 'M08-BRG-01',
    geheim: ['10 Personen', 'zehn Personen', '10 Leute', '10 Leuten', 'zehn Leute', 'zehn Leuten', 'x = 10', 'sechs Gäste', '6 Gäste'],
    entwurf: {
      params: { stuecke: 12, personal: 4, jeGast: 2 },
      text: 'Im Café werden 12 Stücke Kuchen verteilt. Von den x Leuten im Haus arbeiten 4 dort und essen nichts. Jeder Gast soll genau 2 Stücke bekommen. Wie viele Leute sind dann insgesamt im Haus? Löse die Bruchgleichung.',
      formel: '\\frac{12}{x - 4} = 2, \\quad D = \\mathbb{Q} \\setminus \\{4\\}',
      antwort: zahl(10),
      tipps: ['Multipliziere beide Seiten mit dem Nenner. Setze ihn dabei in eine Klammer.', ['So geht es weiter:', '12 = 2 \\cdot (x - 4)']],
      loesung: [['Mit dem Nenner multiplizieren:', '12 = 2 \\cdot (x - 4)'], ['Beide Seiten durch 2 teilen:', '6 = x - 4'], ['Auf beiden Seiten 4 addieren:', 'x = 10'], 'Es sind 10 Leute im Haus, davon 6 Gäste. Probe: 12 : 6 = 2.'],
    },
  },
  'wb-komma-gondel': {
    familie: 'M09-WKT-02',
    geheim: ['25 %', '25 Prozent', 'ein Viertel', 'Viertel'],
    entwurf: {
      params: { gondeln: 24, golden: 6 },
      text: 'Das Riesenrad hat 24 Gondeln, 6 davon sind golden. Man landet in jeder Gondel mit derselben Wahrscheinlichkeit. Mit wie viel Prozent Wahrscheinlichkeit landet man in einer goldenen Gondel?',
      antwort: zahl(25),
      tipps: ['Es zählt nicht, dass es nur „ja“ oder „nein“ gibt. Welcher Anteil der Gondeln ist golden?', ['Teile die Zahl der goldenen Gondeln durch die Zahl aller Gondeln, kürze und wandle in Prozent um:', '\\tfrac{6}{24}']],
      loesung: [['Anteil der goldenen Gondeln:', '\\tfrac{6}{24} = \\tfrac{1}{4}'], ['In Prozent:', '\\tfrac{1}{4} = \\tfrac{25}{100} = 25\\,\\%']],
    },
  },
  'wb-mass-segel': {
    familie: 'M09-FLA-01',
    geheim: ['24 m²', '24 Quadratmeter', 'Vierfache', 'vierfache', 'viermal', '4-mal', 'vervierfacht'],
    entwurf: {
      params: { laenge: 3, breite: 2, k: 2 },
      text: 'Das alte Sonnensegel ist ein Rechteck, 3 m lang und 2 m breit. Das neue soll doppelt so lang und doppelt so breit werden. Wie viele Quadratmeter Stoff braucht man für das neue Segel?',
      antwort: zahl(24),
      tipps: ['Bestimme zuerst die Länge und die Breite des neuen Segels.', 'Multipliziere die neue Länge mit der neuen Breite.'],
      loesung: [['Neue Länge:', `2 \\cdot ${gr(3, 'm')} = ${gr(6, 'm')}`], ['Neue Breite:', `2 \\cdot ${gr(2, 'm')} = ${gr(4, 'm')}`], ['Flächeninhalt:', `A = ${gr(6, 'm')} \\cdot ${gr(4, 'm')} = ${gr(24, 'm²')}`], ['Kontrolle mit dem Streckungsfaktor k = 2:', `2^2 \\cdot ${gr(6, 'm²')} = ${gr(24, 'm²')}`]],
    },
  },
  'wb-winkel-boot': {
    familie: 'M09-TRI-01',
    geheim: ['30 m', '30 Meter', '30 Metern', 'dreißig Meter'],
    entwurf: {
      params: { lampe: 28, fels: 2, winkel: 45 },
      text: 'Der Leuchtturm steht senkrecht auf einem Felsen. Der Fels ragt 2 m aus dem Wasser, die Lampe ist 28 m über dem Felsen. Von der Lampe aus sieht man das Boot 45° unter der Waagrechten. Wie viele Meter ist das Boot auf dem Wasser vom Punkt senkrecht unter der Lampe entfernt?',
      antwort: zahl(30),
      tipps: ['Bestimme zuerst, wie hoch die Lampe über dem Wasser ist. Zeichne dann das rechtwinklige Dreieck aus Lampe, Punkt darunter und Boot.', ['Auch beim Boot ist der Winkel 45° groß (Wechselwinkel). Die Höhe ist die Gegenkathete, die Entfernung die Ankathete:', '\\tan 45^\\circ = 1']],
      loesung: [['Höhe der Lampe über dem Wasser:', `${gr(28, 'm')} + ${gr(2, 'm')} = ${gr(30, 'm')}`], ['Tangens beim Boot (Entfernung e):', `\\tan 45^\\circ = \\frac{${gr(30, 'm')}}{e} = 1`], ['Also sind Höhe und Entfernung gleich groß:', `e = ${gr(30, 'm')}`]],
    },
  },
  'wb-kubik-stirnseite': {
    familie: 'M09-RAU-01',
    geheim: ['5 dm', '5 Dezimeter', 'fünf Dezimeter'],
    entwurf: {
      params: { breite: 4, hoehe: 3 },
      text: 'Die Kiste ist innen 12 dm lang, 4 dm breit und 3 dm hoch. Berechne die Länge der Diagonalen der kleinsten Seitenfläche (4 dm breit und 3 dm hoch) in Dezimetern.',
      antwort: zahl(5),
      tipps: ['Die Diagonale teilt das Rechteck in zwei rechtwinklige Dreiecke.', ['Satz des Pythagoras mit der Diagonalen d:', 'd^2 = 4^2 + 3^2']],
      loesung: [['Satz des Pythagoras:', 'd^2 = 4^2 + 3^2 = 16 + 9 = 25'], ['Wurzel ziehen:', `d = ${gr(5, 'dm')}`]],
    },
  },
  'wb-kubik-stange': {
    familie: 'M09-RAU-01',
    geheim: ['13 dm', '13 Dezimeter', 'dreizehn Dezimeter'],
    entwurf: {
      params: { laenge: 12, breite: 4, hoehe: 3 },
      text: 'Die Kiste ist innen 12 dm lang, 4 dm breit und 3 dm hoch. Eine dünne Stange soll schräg von einer Ecke unten zur gegenüberliegenden Ecke oben liegen. Wie viele Dezimeter lang darf sie höchstens sein? Berechne die Raumdiagonale.',
      antwort: zahl(13),
      tipps: ['Berechne zuerst die Diagonale der kleinen Seitenfläche (4 dm breit, 3 dm hoch).', ['Diese Diagonale und die 12 dm lange Kante stehen senkrecht aufeinander. Die Raumdiagonale e ist die Hypotenuse:', 'e^2 = 12^2 + d^2']],
      loesung: [['Diagonale der kleinen Seitenfläche:', `d^2 = 4^2 + 3^2 = 25 \\;\\Rightarrow\\; d = ${gr(5, 'dm')}`], ['Raumdiagonale:', 'e^2 = 12^2 + 5^2 = 144 + 25 = 169'], ['Wurzel ziehen:', `e = ${gr(13, 'dm')}`]],
    },
  },
  'wb-unbekannt-preise': {
    familie: 'M09-LGS-02',
    geheim: ['3 €', '3 Euro', 'drei Euro', '2 €', '2 Euro', 'zwei Euro'],
    entwurf: {
      params: { zettel1: 8, zettel2: 5 },
      text: 'Kassenzettel eins: zwei Stück Kuchen und ein Tee kosten zusammen 8 €. Kassenzettel zwei: ein Stück Kuchen und ein Tee kosten zusammen 5 €. Bestimme beide Preise. Ein Stück Kuchen kostet x Euro, ein Tee y Euro.',
      formel: '\\begin{aligned} \\text{I}{:}&\\ 2 \\cdot x + y = 8 \\\\ \\text{II}{:}&\\ x + y = 5 \\end{aligned}',
      antwort: felder([['Kuchen:'], 3, EURO], [['Tee:'], 2, EURO]),
      tipps: ['Vergleiche die beiden Zettel: Was steht auf dem ersten mehr als auf dem zweiten?', ['Ziehe Gleichung II von Gleichung I ab. Dann fällt y weg:', '(2 \\cdot x + y) - (x + y) = 8 - 5']],
      loesung: [['Gleichung I minus Gleichung II:', 'x = 8 - 5 = 3'], ['In Gleichung II einsetzen:', '3 + y = 5 \\;\\Rightarrow\\; y = 2'], ['Probe in Gleichung I:', '2 \\cdot 3 + 2 = 8']],
    },
  },
  'wb-zufall-sechsen': {
    familie: 'M09-WKT-01',
    geheim: ['100 Sechsen', 'etwa 100', '100-mal', 'hundert Sechsen', 'doppelt so viele', 'doppelt so oft'],
    entwurf: {
      params: { wuerfe: 600 },
      text: 'Ein Würfel wurde 600-mal geworfen, dabei fielen 200 Sechsen. Wie viele Sechsen erwartet man bei 600 Würfen im Durchschnitt, wenn der Würfel fair ist?',
      antwort: zahl(100),
      tipps: ['Bei einem fairen Würfel sind alle sechs Augenzahlen gleich wahrscheinlich.', ['Die Wahrscheinlichkeit für eine Sechs ist ein Sechstel. Berechne diesen Anteil von 600:', '\\tfrac{1}{6} \\cdot 600']],
      loesung: [['Wahrscheinlichkeit für eine Sechs:', 'P = \\tfrac{1}{6}'], ['Erwartete Anzahl:', '\\tfrac{1}{6} \\cdot 600 = 100'], 'Gefallen sind 200 Sechsen, also doppelt so viele.'],
    },
  },
  'wb-zirkel-ortslinie': {
    familie: 'M07-ORT-01',
    geheim: ['Mittelsenkrechte', 'Mittelsenkrechten'],
    entwurf: {
      params: { orte: 2 },
      text: 'Der Brunnen soll von der Torwache T und von der Försterei F gleich weit entfernt sein. Auf welcher Linie liegen alle Punkte, für die das gilt?',
      antwort: waehleText('auf der Mittelsenkrechten der Strecke TF', ['auf der Geraden TF', 'auf dem Kreis um T durch F', 'auf der Parallelen zur Geraden TF durch die Burg']),
      tipps: ['Ein Punkt ist leicht zu finden: Er liegt genau in der Mitte zwischen T und F. Wo liegen weitere?', 'Zeichne um T und um F zwei gleich große Kreise, die sich schneiden. Verbinde die beiden Schnittpunkte.'],
      loesung: ['Jeder Schnittpunkt zweier gleich großer Kreise um T und F ist von beiden Orten gleich weit entfernt.', 'Alle diese Punkte bilden die Mittelsenkrechte der Strecke TF.'],
    },
  },
  'wb-zirkel-brunnen': {
    familie: 'M07-ORT-02',
    geheim: ['(5 | 4)', 'W(5 | 4)', '(5|4)', 'x = 5', 'y = 4'],
    entwurf: {
      params: { b: [1, 1], t: [9, 1], f: [1, 7] },
      text: 'Auf dem Plan liegen die Burg bei B(1 | 1), die Torwache bei T(9 | 1) und die Försterei bei F(1 | 7). Der Brunnen W soll von allen drei Orten gleich weit entfernt sein. Bestimme die Koordinaten von W.',
      figur: skizze({
        punkte: [punkt('B', 1, 1), punkt('T', 9, 1), punkt('F', 1, 7)],
        polygone: [{ punkte: ['B', 'T', 'F'], flaeche: false }],
        koordinaten: { xMin: 0, xMax: 10, yMin: 0, yMax: 8 },
      }),
      antwort: felder([['x-Koordinate:'], 5], [['y-Koordinate:'], 4]),
      tipps: ['W liegt auf den Mittelsenkrechten der Dreiecksseiten. Beginne mit den Strecken BT und BF.', 'Die Strecke BT verläuft waagrecht, ihre Mittelsenkrechte also senkrecht durch ihren Mittelpunkt. Bei der Strecke BF ist es umgekehrt.'],
      loesung: [['Mittelsenkrechte der Strecke BT:', 'x = \\tfrac{1 + 9}{2} = 5'], ['Mittelsenkrechte der Strecke BF:', 'y = \\tfrac{1 + 7}{2} = 4'], ['Schnittpunkt der Mittelsenkrechten (Umkreismittelpunkt):', 'W(5 \\mid 4)']],
    },
  },
  'wb-pfeil-drohne': {
    familie: 'M09-VEK-01',
    geheim: ['5 km', '5 Kilometer', 'fünf Kilometer'],
    entwurf: {
      params: { x: 3, y: 4 },
      text: 'Auf der Karte liegt das Ziel 3 km weiter rechts und 4 km weiter oben als die Post. Die Drohne fliegt auf geradem Weg. Wie viele Kilometer ist der Hinflug lang? Berechne den Betrag des Vektors.',
      formel: '\\vec{v} = \\begin{pmatrix} 3 \\\\ 4 \\end{pmatrix}',
      antwort: zahl(5),
      tipps: ['Die Koordinaten des Vektors sind die Kathetenlängen eines rechtwinkligen Dreiecks. Welche Seite ist der Flugweg?', ['Satz des Pythagoras:', '\\lvert \\vec{v} \\rvert = \\sqrt{3^2 + 4^2}']],
      loesung: [['Betrag des Vektors:', '\\lvert \\vec{v} \\rvert = \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5'], 'Der Hinflug ist 5 km lang. Der Akku reicht für 6 km.'],
    },
  },
  'wb-zins-sparbuecher': {
    familie: 'M07-ZIN-01',
    geheim: ['20 €', '20 Euro', 'zwanzig Euro', '15 €', '15 Euro', 'fünfzehn Euro'],
    entwurf: {
      params: { k1: 1000, p1: 2, k2: 500, p2: 3 },
      text: 'Auf Sparbuch eins liegen 1000 € zu 2 % Zinsen im Jahr, auf Sparbuch zwei 500 € zu 3 % Zinsen im Jahr. Berechne für beide Sparbücher die Jahreszinsen.',
      antwort: felder([['Sparbuch eins:'], 20, EURO], [['Sparbuch zwei:'], 15, EURO]),
      tipps: ['Das Kapital ist der Grundwert, die Zinsen sind der Prozentwert.', 'Berechne bei jedem Sparbuch zuerst 1 % des Kapitals.'],
      loesung: [['Sparbuch eins:', `1000\\ ${EURO} \\cdot \\tfrac{2}{100} = 20\\ ${EURO}`], ['Sparbuch zwei:', `500\\ ${EURO} \\cdot \\tfrac{3}{100} = 15\\ ${EURO}`], 'Sparbuch eins bringt 5 € mehr Zinsen.'],
    },
  },
  'wb-kehrwert-windraeder': {
    familie: 'M07-IND-02',
    geheim: ['3 Stunden', 'drei Stunden', '3 h', 'halb so lange', 'halbe Zeit'],
    entwurf: {
      params: { leute1: 4, stunden1: 6, leute2: 8 },
      text: '4 Leute brauchen 6 Stunden, um alle Windräder zu prüfen. Alle arbeiten gleich schnell. Wie viele Stunden brauchen 8 Leute für dieselbe Arbeit?',
      antwort: zahl(3),
      tipps: ['Die Zuordnung ist indirekt proportional: Das Produkt aus Anzahl der Leute und Zeit bleibt gleich.', ['Berechne zuerst, wie viele Stunden eine Person allein brauchen würde:', '4 \\cdot 6']],
      loesung: [['Eine Person allein (Stunden):', '4 \\cdot 6 = 24'], ['8 Leute zusammen (Stunden):', '24 : 8 = 3'], 'In 4 Stunden kommt der Sturm. Die Zeit reicht also.'],
    },
  },
  'wb-gerade-klasse': {
    familie: 'M09-LIN-01',
    geheim: ['60 €', '60 Euro', '100 €', '100 Euro', '40 €', '40 Euro'],
    entwurf: {
      params: { personen: 25, grund: 10, m1: 2, m2: 4 },
      text: 'Eine Klasse kommt mit 25 Personen. Im Museum zahlt sie 10 € Grundgebühr und dazu 2 € pro Person. Am Bahnhof zahlt sie 4 € pro Person ohne Grundgebühr. Berechne beide Gesamtpreise.',
      formel: '\\text{Museum:}\\ y = 2 \\cdot x + 10, \\quad \\text{Bahnhof:}\\ y = 4 \\cdot x',
      antwort: felder([['Museum:'], 60, EURO], [['Bahnhof:'], 100, EURO]),
      tipps: ['x steht für die Anzahl der Personen, y für den Gesamtpreis in Euro.', 'Setze in beide Gleichungen x = 25 ein.'],
      loesung: [['Museum:', '2 \\cdot 25 + 10 = 60'], ['Bahnhof:', '4 \\cdot 25 = 100'], 'Für die Klasse ist das Museum um 40 € günstiger.'],
    },
  },
  'wb-gerade-schnittpunkt': {
    familie: 'M09-LIN-02',
    geheim: ['5 Personen', 'fünf Personen', '6 Personen', 'sechs Personen', 'x = 5'],
    entwurf: {
      params: { grund: 10, m1: 2, m2: 4 },
      text: 'Im Museum zahlt man 10 € Grundgebühr und dazu 2 € pro Person, am Bahnhof 4 € pro Person ohne Grundgebühr. Bei wie vielen Personen kosten beide Tarife gleich viel?',
      formel: '\\text{Museum:}\\ y = 2 \\cdot x + 10, \\quad \\text{Bahnhof:}\\ y = 4 \\cdot x',
      antwort: zahl(5),
      tipps: ['Gesucht ist die x-Koordinate des Punktes, in dem sich die beiden Geraden schneiden.', ['Setze die beiden Terme gleich:', '4 \\cdot x = 2 \\cdot x + 10']],
      loesung: [['Terme gleichsetzen:', '4 \\cdot x = 2 \\cdot x + 10'], ['Auf beiden Seiten 2 · x subtrahieren:', '2 \\cdot x = 10'], ['Durch 2 teilen:', 'x = 5'], ['Probe:', '4 \\cdot 5 = 20 \\quad \\text{und} \\quad 2 \\cdot 5 + 10 = 20']],
    },
  },
  'wb-binom-wald': {
    familie: 'M08-BIN-02',
    geheim: ['49', '49 m²', '49 Quadratmeter', '7 mal 7'],
    entwurf: {
      params: { a: 10, b: 3 },
      text: 'Ein quadratisches Waldstück hat 10 m lange Seiten. Länge und Breite werden jeweils um 3 m kürzer. Berechne den neuen Flächeninhalt in Quadratmetern mit der zweiten binomischen Formel. Ergänze die Zahlen.',
      antwort: felder(['(10 - 3)^2 = 100 -', 60, '+ 9 =', 49]),
      tipps: ['In der zweiten binomischen Formel stehen drei Glieder. Der Förster hat das mittlere vergessen.', ['Mit a = 10 und b = 3 gilt:', '(a - b)^2 = a^2 - 2 \\cdot a \\cdot b + b^2']],
      loesung: [['Mittleres Glied:', '2 \\cdot 10 \\cdot 3 = 60'], ['Einsetzen:', '(10 - 3)^2 = 100 - 60 + 9 = 49'], ['Probe:', '7 \\cdot 7 = 49'], ['Der neue Flächeninhalt:', `A = ${gr(49, 'm²')}`]],
    },
  },
  'wb-scheitel-tauchbahn': {
    familie: 'M08-EXT-01',
    geheim: ['2 m', '2 Meter', 'zwei Meter', '3 Sekunden', 'drei Sekunden', 'x gleich 3', 'x = 3'],
    entwurf: {
      params: { m: 3, n: 2 },
      text: 'Der Term gibt an, wie viele Meter das Tauchteam x Sekunden nach dem Start vom Seegrund entfernt ist. Wie klein wird der Abstand, und nach wie vielen Sekunden ist das der Fall?',
      formel: 'T(x) = (x - 3)^2 + 2',
      antwort: felder([['Kleinster Abstand:'], 2, '\\text{m}'], [['Zeitpunkt:'], 3, '\\text{s}']),
      tipps: ['Ein Quadrat ist nie negativ. Welchen Wert hat es, wenn es so klein wie möglich ist?', 'Für welche Zahl x wird die Klammer null? Was bleibt dann vom Term übrig?'],
      loesung: [['Die Klammer wird null:', 'x - 3 = 0 \\;\\Rightarrow\\; x = 3'], ['Kleinster Wert:', 'T(3) = 0^2 + 2 = 2'], 'Nach 3 Sekunden ist der Abstand am kleinsten. Er beträgt 2 m.'],
    },
  },
  'wb-raute-eigenschaft': {
    familie: 'M08-VIE-01',
    geheim: ['halbieren sich', 'sich halbieren', 'stehen senkrecht', 'senkrecht aufeinander', 'senkrecht stehen'],
    entwurf: {
      params: { e: 6, f: 8 },
      text: 'Glaser Herr Splitter legt zwei Leisten als Diagonalen übereinander, 6 dm und 8 dm lang. Ihre Enden sind die Ecken der Scheibe. Wie muss er die Leisten legen, damit sicher eine Raute entsteht?',
      antwort: waehleText('Sie halbieren sich gegenseitig und stehen senkrecht aufeinander.', [
        'Sie stehen senkrecht aufeinander, aber nur die längere wird halbiert.',
        'Sie halbieren sich gegenseitig, stehen aber nicht senkrecht aufeinander.',
        'Sie treffen sich an einem Ende im rechten Winkel.',
      ]),
      tipps: ['Alle vier Seiten müssen gleich lang werden. Zeichne eine Raute mit beiden Diagonalen.', 'Die Diagonalen einer Raute sind ihre Symmetrieachsen. Was folgt daraus für Schnittpunkt und Winkel?'],
      loesung: ['Beide Diagonalen einer Raute sind Symmetrieachsen. Deshalb halbieren sie sich und stehen senkrecht aufeinander.', 'Stehen sie senkrecht aufeinander und wird nur eine Diagonale halbiert, entsteht ein Drachenviereck. Fehlt der rechte Winkel, entsteht ein Parallelogramm.'],
    },
  },
  'wb-raute-ecken': {
    familie: 'M08-VIE-01',
    geheim: ['3 dm', '4 dm', '3 Dezimeter', '4 Dezimeter', 'drei Dezimeter', 'vier Dezimeter', '3, 4, 3 und 4 Dezimeter'],
    entwurf: {
      params: { e: 6, f: 8 },
      text: 'Die Diagonalen der Raute sind 6 dm und 8 dm lang. Frau Raute zeichnet sie auf das Glas und beginnt beim Schnittpunkt der Diagonalen. Wie weit sind die Ecken von diesem Punkt entfernt?',
      antwort: felder([['Ecken auf der kurzen Diagonalen:'], 3, '\\text{dm}'], [['Ecken auf der langen Diagonalen:'], 4, '\\text{dm}']),
      tipps: ['Wo schneiden sich die Diagonalen einer Raute?', 'Der Schnittpunkt ist der Mittelpunkt beider Diagonalen.'],
      loesung: ['In der Raute halbieren sich die Diagonalen.', ['Kurze Diagonale:', `${gr(6, 'dm')} : 2 = ${gr(3, 'dm')}`], ['Lange Diagonale:', `${gr(8, 'dm')} : 2 = ${gr(4, 'dm')}`]],
    },
  },
  'wb-kathete-leiter': {
    familie: 'M09-PYT-01',
    geheim: ['3 m', '3 Meter', '3 Metern', 'drei Meter'],
    entwurf: {
      params: { leiter: 5, mauer: 4 },
      text: 'Die Leiter ist 5 m lang. Ihr oberes Ende soll genau 4 m hoch an der senkrechten Burgmauer liegen. Der Boden ist waagrecht. Wie viele Meter muss der Leiterfuß von der Mauer entfernt sein?',
      antwort: zahl(3),
      tipps: ['Mauer, Boden und Leiter bilden ein rechtwinkliges Dreieck. Welche Seite ist die Hypotenuse?', ['Für den gesuchten Abstand a gilt:', 'a^2 + 4^2 = 5^2']],
      loesung: [['Satz des Pythagoras:', 'a^2 + 4^2 = 5^2'], ['Nach dem Quadrat des Abstands auflösen:', 'a^2 = 25 - 16 = 9'], ['Wurzel ziehen:', `a = ${gr(3, 'm')}`]],
    },
  },
  'wb-wurzel-truhe': {
    familie: 'M09-WUR-01',
    geheim: ['7 m', '7 Meter', '7 Metern', 'sieben Meter', 'sieben Metern', 'Sieben Meter', 'sieben Schritte', 'Sieben Schritte'],
    entwurf: {
      params: { flaeche: 49 },
      text: 'Das quadratische Feld hat einen Flächeninhalt von 49 m². Du stehst an der Südwestecke. Die Truhe liegt an der Südostecke. Du gehst auf dem kürzesten Weg, also nur an der Südseite entlang. Wie viele Meter musst du am Feldrand entlanggehen?',
      antwort: zahl(7),
      tipps: ['Dein Weg ist genau eine Seite des Quadrats. Wie hängen Seitenlänge und Flächeninhalt zusammen?', ['Gesucht ist die nicht negative Zahl, deren Quadrat 49 ist:', 'a = \\sqrt{49}\\ \\text{m}']],
      loesung: [['Flächeninhalt des Quadrats:', `a^2 = ${gr(49, 'm²')}`], ['Wurzel ziehen:', `a = \\sqrt{49}\\ \\text{m} = ${gr(7, 'm')}`], 'Der Weg von der Südwestecke zur Südostecke ist eine Seite lang, also 7 m.'],
    },
  },
  'wb-kreisel-riemen': {
    familie: 'M09-KRE-01',
    geheim: ['6,28 m', '6,28 Meter', '28 cm', '28 Zentimeter'],
    entwurf: {
      params: { durchmesser: 2 },
      text: 'Das Rad hat 2 m Durchmesser. Der Riemen soll genau einmal außen herum reichen. Wie viele Meter lang muss er sein? Rechne mit dem Näherungswert 3,14 für π.',
      antwort: kommazahl(bruch(157, 25)),
      tipps: ['Gesucht ist der Umfang des Kreises. Achte darauf, ob Radius oder Durchmesser gegeben ist.', ['Umfang mit dem Durchmesser d:', 'u = \\pi \\cdot d']],
      loesung: [['Umfang:', `u = \\pi \\cdot ${gr(2, 'm')} \\approx 3{,}14 \\cdot ${gr(2, 'm')} = ${gr('6{,}28', 'm')}`], ['Zum bestellten Riemen fehlen:', `${gr('6{,}28', 'm')} - ${gr(6, 'm')} = ${gr('0{,}28', 'm')} = ${gr(28, 'cm')}`]],
    },
  },
  'wb-strahl-baum': {
    familie: 'M09-STR-02',
    geheim: ['30 m', '30 Meter', '30 Metern', '30-mal', 'dreißig Meter'],
    entwurf: {
      params: { stab: 1, stabschatten: 2, baumschatten: 60 },
      text: 'Ein 1 m hoher Stab wirft einen 2 m langen Schatten. Zur selben Zeit wirft die Alte Wurzel einen 60 m langen Schatten. Stab und Baum stehen senkrecht auf waagrechtem Boden, die Sonnenstrahlen sind parallel. Wie viele Meter hoch ist der Baum?',
      antwort: zahl(30),
      tipps: ['Stab und Baum bilden mit ihren Schatten zwei Dreiecke mit gleichen Winkeln. Vergleiche die beiden Schatten.', ['Die Höhen h und 1 m verhalten sich wie die Schatten:', `\\frac{h}{${gr(1, 'm')}} = \\frac{${gr(60, 'm')}}{${gr(2, 'm')}}`]],
      loesung: [['Verhältnis der Schatten:', '60 : 2 = 30'], ['Der Baum ist 30-mal so hoch wie der Stab:', `h = 30 \\cdot ${gr(1, 'm')} = ${gr(30, 'm')}`]],
    },
  },
  'wb-spuk-waende': {
    familie: 'M09-PYT-01',
    geheim: ['10 m', '10 Meter', '10 Metern', 'zehn Meter'],
    entwurf: {
      params: { a: 6, b: 8 },
      text: 'Zwei Wände, 6 m und 8 m lang, stoßen in einer Ecke zusammen. Wie viele Meter müssten ihre freien Enden voneinander entfernt sein, wenn die Wände im rechten Winkel stehen?',
      antwort: zahl(10),
      tipps: ['Die Wände sind die Katheten. Welche Seite des Dreiecks ist gesucht?', ['Satz des Pythagoras für den Abstand c:', 'c^2 = 6^2 + 8^2']],
      loesung: [['Satz des Pythagoras:', 'c^2 = 6^2 + 8^2 = 36 + 64 = 100'], ['Wurzel ziehen:', `c = ${gr(10, 'm')}`], 'Gemessen wurden 11 m. Der Winkel ist also größer als 90°.'],
    },
  },
  'wb-pizza-flaechen': {
    familie: 'M09-KRE-01',
    geheim: ['400', '400 Pi', '100', '100 Pi'],
    entwurf: {
      params: { gross: 40, klein: 20 },
      text: 'Die große Pizza hat 40 cm Durchmesser, die kleine 20 cm. Berechne beide Flächeninhalte. Welche Zahlen gehören vor π?',
      antwort: felder([['Große Pizza:'], 400, '\\cdot \\pi\\ \\text{cm}^{2}'], [['Kleine Pizza:'], 100, '\\cdot \\pi\\ \\text{cm}^{2}']),
      tipps: ['Bestimme zuerst die beiden Radien. Der Radius ist halb so lang wie der Durchmesser.', ['Flächeninhalt des Kreises:', 'A = r^2 \\cdot \\pi']],
      loesung: [['Große Pizza, Radius 20 cm:', '20^2 \\cdot \\pi\\ \\text{cm}^{2} = 400 \\cdot \\pi\\ \\text{cm}^{2}'], ['Kleine Pizza, Radius 10 cm:', '10^2 \\cdot \\pi\\ \\text{cm}^{2} = 100 \\cdot \\pi\\ \\text{cm}^{2}']],
    },
  },
  'wb-pizza-anzahl': {
    familie: 'M09-KRE-01',
    geheim: ['vier kleine', '4 kleine', 'vier Pizzen', '4 Pizzen', 'viermal', 'Vier wären'],
    entwurf: {
      params: { gross: 40, klein: 20 },
      text: 'Die große Pizza hat 40 cm Durchmesser, die kleine 20 cm. Beide sind gleich dick. Wie viele kleine Pizzen sind zusammen genauso viel wie eine große?',
      antwort: zahl(4),
      tipps: ['Vergleiche nicht die Durchmesser, sondern die Flächeninhalte.', ['Teile den Flächeninhalt der großen Pizza durch den der kleinen:', '\\frac{20^2 \\cdot \\pi}{10^2 \\cdot \\pi}']],
      loesung: [['Flächeninhalte vergleichen:', '\\frac{20^2 \\cdot \\pi}{10^2 \\cdot \\pi} = \\frac{400}{100} = 4'], 'Beim doppelten Durchmesser ist der Flächeninhalt viermal so groß.'],
    },
  },
  'wb-orakel-ergebnisse': {
    familie: 'M09-WKT-01',
    geheim: ['32', '2 hoch 5', 'zweiunddreißig'],
    entwurf: {
      params: { wuerfe: 5 },
      text: 'Eine Münze wird fünfmal nacheinander geworfen. Jedes Mal fällt Kopf oder Zahl, die Reihenfolge wird beachtet. Wie viele verschiedene Ergebnisse gibt es?',
      antwort: zahl(32),
      tipps: ['Beginne klein: Wie viele Ergebnisse gibt es bei zwei Würfen, wie viele bei drei?', 'Mit jedem weiteren Wurf verdoppelt sich die Anzahl der Ergebnisse.'],
      loesung: [['Bei jedem der fünf Würfe gibt es zwei Möglichkeiten:', '2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2 = 2^5 = 32']],
    },
  },
  'wb-orakel-chance': {
    familie: 'M09-WKT-01',
    geheim: ['Zweiunddreißigstel', '1/32', 'einer von 32'],
    entwurf: {
      params: { wuerfe: 5 },
      text: 'Eine faire Münze wird fünfmal nacheinander geworfen. Jemand rät vorher die ganze Reihe aus Kopf und Zahl. Wie groß ist die Wahrscheinlichkeit, dass alle fünf Würfe richtig geraten sind? Gib einen Bruch an.',
      antwort: bruchwert(1, 32),
      tipps: ['Wie viele gleich wahrscheinliche Ergebnisse gibt es? Wie viele davon passen genau zur geratenen Reihe?', 'Nur ein einziges Ergebnis ist günstig. Teile durch die Anzahl aller Ergebnisse. Sie verdoppelt sich mit jedem Wurf.'],
      loesung: [['Anzahl aller Ergebnisse:', '2^5 = 32'], ['Genau ein Ergebnis ist günstig:', 'P = \\tfrac{1}{32}']],
    },
  },
  'wb-orakel-erwartung': {
    familie: 'M09-WKT-01',
    geheim: ['zwei Leute', '2 Leute', 'zwei Leuten', '2 Leuten', 'zwei Orakel', 'zweimal'],
    entwurf: {
      params: { leute: 64, wuerfe: 5 },
      text: '64 Leute raten beim Münzwurf. Jede Person sagt fünf Würfe voraus. Mit der Wahrscheinlichkeit aus der Formel rät eine Person alle fünf richtig. Wie viele Personen mit lauter richtigen Tipps erwartet man im Durchschnitt?',
      formel: 'P = \\tfrac{1}{32}',
      antwort: zahl(2),
      tipps: ['Stelle dir vor, von je 32 Leuten schafft es im Durchschnitt eine Person.', ['Berechne den Anteil von 64:', '\\tfrac{1}{32} \\cdot 64']],
      loesung: [['Erwartete Anzahl:', '\\tfrac{1}{32} \\cdot 64 = 2'], 'Ein richtiger Rater unter 64 Leuten ist also kein Wunder.'],
    },
  },
  'wb-nebel-tiere': {
    familie: 'M09-LGS-01',
    geheim: ['6 Hühner', 'sechs Hühner', '4 Kaninchen', 'vier Kaninchen', 'x = 6', 'y = 4'],
    entwurf: {
      params: { koepfe: 10, beine: 28 },
      text: 'Im Gehege leben x Hühner und y Kaninchen. Zusammen haben sie 10 Köpfe und 28 Beine. Ein Huhn hat 2 Beine, ein Kaninchen hat 4. Wie viele Hühner und wie viele Kaninchen sind es?',
      formel: '\\begin{aligned} \\text{I}{:}&\\ x + y = 10 \\\\ \\text{II}{:}&\\ 2 \\cdot x + 4 \\cdot y = 28 \\end{aligned}',
      antwort: felder([['Hühner:'], 6], [['Kaninchen:'], 4]),
      tipps: ['Löse die Gleichung für die Köpfe nach x auf.', ['Setze den Term für x in Gleichung II ein:', '2 \\cdot (10 - y) + 4 \\cdot y = 28']],
      loesung: [['Gleichung I nach x auflösen:', 'x = 10 - y'], ['In Gleichung II einsetzen:', '2 \\cdot (10 - y) + 4 \\cdot y = 28'], ['Zusammenfassen:', '20 + 2 \\cdot y = 28 \\;\\Rightarrow\\; y = 4'], ['Hühner berechnen:', 'x = 10 - 4 = 6'], ['Probe mit den Beinen:', '2 \\cdot 6 + 4 \\cdot 4 = 28']],
    },
  },
};
