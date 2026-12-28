// Kernaufgaben der Spezialmissionen und Geschichten in Termstadt (QM-D1). Noch nicht fachlich freigegeben.
import { punkt, skizze, type ZwAntwort } from '../../math/generators/zwHelpers';
import { bruch } from '../../math/generators/grundwissen/bau';
import { waehleText, zahl } from '../../math/generators/welten34/bau';
import type { Kernaufgaben } from './typen';

const paar = (form: 'punkt' | 'vektor', name: string, x: number, y: number): ZwAntwort => ({ art: 'paar', paar: { form, name, x: bruch(x, 1), y: bruch(y, 1) } });
const vek = (x: number, y: number): string => `\\begin{pmatrix} ${x} \\\\ ${y} \\end{pmatrix}`;
const SEGEL = '\\overrightarrow{AB} = \\begin{pmatrix} 6 \\\\ 1 \\end{pmatrix},\\quad \\overrightarrow{AC} = \\begin{pmatrix} 2 \\\\ 5 \\end{pmatrix}';
const SEGEL_DET = '\\begin{vmatrix} 6 & 2 \\\\ 1 & 5 \\end{vmatrix}';

/** Zweites Gleis h mit der Rohrleitung k (72° zum Gleis). */
const GLEIS = skizze({
  punkte: [
    punkt('S', 0, 0, false), punkt('L', -4, 0, false), punkt('R', 4, 0, false),
    punkt('U', -1.2 * Math.cos((72 * Math.PI) / 180), -1.2 * Math.sin((72 * Math.PI) / 180), false),
    punkt('O', 3.5 * Math.cos((72 * Math.PI) / 180), 3.5 * Math.sin((72 * Math.PI) / 180), false),
  ],
  linien: [
    { von: 'L', bis: 'R', art: 'gerade', name: 'h', stil: 'normal' },
    { von: 'U', bis: 'O', art: 'gerade', name: 'k', stil: 'normal' },
  ],
  winkel: [
    { scheitel: 'S', schenkel1: 'O', schenkel2: 'L', beschriftung: '108°', recht: false },
    { scheitel: 'S', schenkel1: 'R', schenkel2: 'O', beschriftung: 'β', recht: false },
  ],
});

export const KERN_TERMSTADT: Kernaufgaben = {
  'ts-geruecht': {
    familie: 'M07-POT-01',
    geheim: ['243', '243 Kinder', '3 hoch 5', 'drei hoch fünf', 'zweihundertdreiundvierzig'],
    entwurf: {
      params: { faktor: 3, pausen: 5 },
      text: 'Heute früh kennt ein einziges Kind das Gerücht. In der ersten Pause erzählt es das Gerücht drei Kindern, die es noch nicht kennen. Jedes Kind, das es neu gehört hat, erzählt es in der nächsten Pause wieder genau drei neuen Kindern. Wie viele Kinder hören das Gerücht in der fünften Pause neu?',
      antwort: zahl(243),
      tipps: ['Schreibe für jede Pause auf, wie viele Kinder es neu hören. Womit wird die Anzahl von Pause zu Pause multipliziert?', ['Der Faktor 3 kommt fünfmal vor. Schreibe das als Potenz:', '3 \\cdot 3 \\cdot 3 \\cdot 3 \\cdot 3 = 3^{5}']],
      loesung: [['In jeder Pause sind es dreimal so viele wie in der Pause davor:', '3;\\ 9;\\ 27;\\ 81;\\ \\ldots'], ['In der fünften Pause:', '3^{5} = 81 \\cdot 3 = 243'], 'In der fünften Pause hören 243 Kinder das Gerücht neu.'],
    },
  },
  'ts-fleck': {
    familie: 'M07-ZEH-01',
    geheim: ['50', '50 Mikrometer', '50 µm', 'fünfzig Mikrometer', 'Staubkorn'],
    entwurf: {
      params: { mm: '0,05', einheit: 'µm' },
      text: 'Der Punkt auf der Linse hat einen Durchmesser von 0,05 mm. In der Liste von Frau Maß stehen alle kleinen Dinge in Mikrometern (µm). Rechne den Durchmesser in Mikrometer um.',
      antwort: zahl(50),
      tipps: ['„Milli“ steht für Tausendstel, „Mikro“ für Millionstel. Wie viele Mikrometer passen in einen Millimeter?', ['Rechne mit dem Faktor 1000:', '1\\text{ mm} = 1000\\ \\mu\\text{m}']],
      loesung: [['Von Milli zu Mikro ist es der Faktor 1000:', '1\\text{ mm} = 1000\\ \\mu\\text{m}'], ['Umrechnen:', '0{,}05\\text{ mm} = 0{,}05 \\cdot 1000\\ \\mu\\text{m} = 50\\ \\mu\\text{m}'], 'Der Punkt hat einen Durchmesser von 50 µm.'],
    },
  },
  'ts-klavier-ziel': {
    familie: 'M07-PAR-01',
    geheim: ['(5 | 3)', '(5|3)'],
    entwurf: {
      params: { x: 1, y: 2, dx: 4, dy: 1 },
      text: 'Das Klavier steht im Punkt K(1 | 2). Es soll mit dem Vektor verschoben werden, dessen x-Koordinate 4 und dessen y-Koordinate 1 ist. Gib die Koordinaten des Zielpunkts Z an.',
      formel: `\\vec{v} = ${vek(4, 1)}`,
      antwort: paar('punkt', 'Z', 5, 3),
      tipps: ['Die obere Koordinate des Vektors verschiebt nach rechts oder links, die untere nach oben oder unten.', 'Addiere die Koordinaten des Vektors zu den Koordinaten von K.'],
      loesung: [['x-Koordinate:', '1 + 4 = 5'], ['y-Koordinate:', '2 + 1 = 3'], ['Zielpunkt:', 'Z(5 \\mid 3)']],
    },
  },
  'ts-klavier-rueck': {
    familie: 'M07-VEK-01',
    geheim: ['(3 | −3)', '(3|−3)', '3 nach rechts und 3 nach unten', '3 nach rechts und um 3 nach unten'],
    entwurf: {
      params: { x: 1, y: 2, dx: 1, dy: 4, zielX: 5, zielY: 3 },
      text: 'Der Fahrer hat das Klavier vom Punkt K(1 | 2) aus um 1 nach rechts und um 4 nach oben geschoben. Es soll aber im Punkt Z(5 | 3) stehen. Gib den Vektor an, der das Klavier von der falschen Stelle F zum Punkt Z verschiebt.',
      antwort: paar('vektor', '\\overrightarrow{FZ}', 3, -3),
      tipps: ['Bestimme zuerst die Koordinaten der falschen Stelle F.', 'Spitze minus Fuß: Subtrahiere die Koordinaten von F von den Koordinaten von Z. Achte auf das Vorzeichen.'],
      loesung: [['Falsche Stelle:', 'F(1 + 1 \\mid 2 + 4) = F(2 \\mid 6)'], ['Spitze minus Fuß:', `\\overrightarrow{FZ} = \\begin{pmatrix} 5 - 2 \\\\ 3 - 6 \\end{pmatrix} = ${vek(3, -3)}`], 'Das Klavier muss um 3 nach rechts und um 3 nach unten.'],
    },
  },
  'ts-segel-stoff': {
    familie: 'M07-DET-01',
    geheim: ['28', '28 m²', '28 Quadratmeter', 'achtundzwanzig'],
    entwurf: {
      params: { u: [6, 1], v: [2, 5] },
      text: 'Im Bauplan legen zwei Vektoren das Segel fest, alle Angaben in Metern. Frau Spant hat so viele Quadratmeter Stoff bestellt, wie der Wert der Determinante aus den beiden Vektoren angibt. Berechne, wie viele Quadratmeter das sind.',
      formel: SEGEL,
      antwort: zahl(28),
      tipps: ['Schreibe die Vektoren als Spalten in die Determinante. Multipliziere dann über Kreuz und subtrahiere.', ['Ansatz:', `${SEGEL_DET} = 6 \\cdot 5 - 2 \\cdot 1`]],
      loesung: [['Determinante berechnen:', `${SEGEL_DET} = 6 \\cdot 5 - 2 \\cdot 1 = 30 - 2 = 28`], 'Frau Spant hat 28 m² Stoff bestellt.'],
    },
  },
  'ts-segel-dreieck': {
    familie: 'M07-DET-01',
    geheim: ['14', '14 m²', '14 Quadratmeter', 'vierzehn', 'doppelt so viel', 'zu viel bestellt'],
    entwurf: {
      params: { u: [6, 1], v: [2, 5], einheit: 'm²' },
      text: 'Das Segel ist das Dreieck ABC. Die beiden Vektoren aus dem Bauplan haben den gemeinsamen Fußpunkt A, alle Angaben in Metern. Berechne den Flächeninhalt des Segels in m².',
      formel: SEGEL,
      antwort: zahl(14),
      tipps: ['Wie heißt die Formel für den Flächeninhalt eines Dreiecks mit der Determinante? Vergleiche sie mit dem, was Frau Spant gerechnet hat.', ['Ansatz:', `A = \\tfrac{1}{2} \\cdot ${SEGEL_DET}\\text{ m}^2`]],
      loesung: [['Determinante berechnen:', `${SEGEL_DET} = 6 \\cdot 5 - 2 \\cdot 1 = 28`], ['Für das Dreieck halbieren:', 'A = \\tfrac{1}{2} \\cdot 28\\text{ m}^2 = 14\\text{ m}^2'], 'Das Segel braucht 14 m² Stoff.'],
    },
  },
  'ts-gleis-winkel': {
    familie: 'M07-WIN-01',
    geheim: ['72', '72°', '72 Grad', 'zweiundsiebzig'],
    entwurf: {
      params: { gegeben: 108, einheit: '°' },
      text: 'Die Rohrleitung k liegt gerade über dem zweiten Gleis h. Links von k misst der Winkel über dem Gleis 108°. Berechne das Maß des Winkels β, der rechts von k über dem Gleis liegt.',
      figur: GLEIS,
      antwort: zahl(72),
      tipps: ['Die beiden Winkel liegen nebeneinander am Gleis. Wie nennt man solche Winkel?', 'Nebenwinkel ergeben zusammen 180°.'],
      loesung: ['Die beiden Winkel sind Nebenwinkel, zusammen ergeben sie 180°.', ['Winkel rechts von k:', '\\beta = 180° - 108° = 72°']],
    },
  },
  'ts-gleis-urteil': {
    familie: 'M07-WIN-01',
    geheim: ['Die Gleise sind parallel', 'die Gleise sind parallel', 'sind die Gleise parallel', 'g und h sind parallel', 'Freie Fahrt'],
    entwurf: {
      params: { erstes: 72, zweites: 108 },
      text: 'Die gerade Rohrleitung k kreuzt beide Gleise. Am ersten Gleis misst der Winkel rechts von k über dem Gleis 72°. Am zweiten Gleis misst der Winkel links von k über dem Gleis 108°. Sind die beiden Gleise parallel? Wähle die richtige Antwort mit Begründung aus.',
      antwort: waehleText('Ja, denn die Stufenwinkel an beiden Gleisen sind gleich groß.', [
        'Nein, denn 72° und 108° sind verschieden groß.',
        'Nein, denn die Stufenwinkel an beiden Gleisen sind verschieden groß.',
        'Ja, denn Gleise sind immer parallel.',
      ]),
      tipps: ['Vergleiche nur Winkel, die an beiden Gleisen an der gleichen Stelle liegen, also auf derselben Seite von k.', 'Rechne den Winkel am zweiten Gleis zuerst auf die rechte Seite um. Sind Stufenwinkel gleich groß, dann sind die Geraden parallel.'],
      loesung: [['Winkel am zweiten Gleis rechts von k (Nebenwinkel):', '180° - 108° = 72°'], 'Am ersten Gleis misst der Winkel an derselben Stelle auch 72°. Die Stufenwinkel sind gleich groß, also sind die Gleise parallel.'],
    },
  },
  'ts-schatz': {
    familie: 'M07-ORT-02',
    geheim: ['2 Stellen', 'zwei Stellen', 'zwei Punkte', 'zwei Punkten', 'zwei Löcher', 'Zwei Löcher', 'zwei Schaufeln', 'zwei gemeinsame Punkte', 'zwei Schnittpunkte', 'beiden Schnittpunkte'],
    entwurf: {
      params: { radius: 40, abstand: 25 },
      text: 'Alle Stellen, die von beiden Eichen gleich weit entfernt sind, liegen auf der Mittelsenkrechten g. Alle Stellen, die genau 40 Schritte vom Burgtor entfernt sind, liegen auf einem Kreis um das Burgtor. Das Burgtor hat von der Geraden g den Abstand 25 Schritte. An wie vielen Stellen kann der Schatz liegen, wenn beides gelten soll?',
      antwort: zahl(2),
      tipps: ['Gesucht sind die gemeinsamen Punkte von Gerade und Kreis. Vergleiche den Abstand der Geraden vom Mittelpunkt mit dem Radius.', 'Ist der Abstand kleiner als der Radius, dann ist g eine Sekante. Wie viele Punkte hat eine Sekante mit dem Kreis gemeinsam?'],
      loesung: [['Abstand d und Radius r vergleichen:', 'd = 25\\text{ Schritte} < 40\\text{ Schritte} = r'], 'g ist eine Sekante und schneidet den Kreis in zwei Punkten. Der Schatz kann an 2 Stellen liegen.'],
    },
  },
  'ts-fach': {
    familie: 'M07-ALG-02',
    geheim: ['14', '14 ist', 'vierzehn', 'Vierzehn', '3x + 8 = 50', 'Drei x plus acht gleich fünfzig'],
    entwurf: {
      params: { a: 3, b: 8, c: 50 },
      text: 'Auf dem Brief an Fach Nummer x steht: „Nimm x mal drei und lege acht dazu, dann hast du fünfzig.“ Berechne die Nummer x des Fachs.',
      antwort: zahl(14),
      tipps: ['Übersetze das Rätsel Schritt für Schritt in eine Gleichung mit x.', ['Löse diese Gleichung:', '3x + 8 = 50']],
      loesung: [['Gleichung aufstellen und auf beiden Seiten 8 subtrahieren:', '3x + 8 = 50 \\;|\\; -8'], ['Auf beiden Seiten durch 3 dividieren:', '3x = 42 \\;|\\; :3'], ['Lösung:', 'x = 14'], ['Probe:', '3 \\cdot 14 + 8 = 42 + 8 = 50']],
    },
  },
  'ts-tassen-alle': {
    familie: 'M07-ALG-04',
    geheim: ['36', '36 Tassen', 'sechsunddreißig'],
    entwurf: {
      params: { teil: 9, nenner: 4 },
      text: 'Im Café fehlen neun Tassen. Das ist genau ein Viertel aller Tassen des Cafés. Berechne, wie viele Tassen das Café insgesamt hat.',
      antwort: zahl(36),
      tipps: ['Nenne die Anzahl aller Tassen x. Was weißt du über ein Viertel von x?', ['Löse diese Gleichung:', '\\tfrac{1}{4}x = 9']],
      loesung: [['Gleichung aufstellen und auf beiden Seiten mit 4 multiplizieren:', '\\tfrac{1}{4}x = 9 \\;|\\; \\cdot 4'], ['Lösung:', 'x = 36'], 'Das Café hat insgesamt 36 Tassen.'],
    },
  },
  'ts-tassen-fehlen': {
    familie: 'M07-ALG-04',
    geheim: ['27', '27 Tassen', '3 Tassen', 'drei Tassen', 'siebenundzwanzig'],
    entwurf: {
      params: { teil: 9, nenner: 4, gaeste: 30 },
      text: 'Neun Tassen stehen bei Herrn Rabatt. Das ist ein Viertel aller Tassen des Cafés. Die übrigen Tassen sind noch im Café. Heute kommen 30 Gäste, und jeder braucht eine Tasse. Reichen die Tassen? Berechne den Unterschied zwischen der Anzahl der Gäste und der Anzahl der Tassen im Café.',
      antwort: zahl(3),
      tipps: ['Berechne zuerst, wie viele Tassen noch im Café stehen.', 'Neun Tassen sind ein Viertel. Im Café stehen noch drei Viertel aller Tassen. Vergleiche dann mit der Anzahl der Gäste.'],
      loesung: [['Alle Tassen:', '9 \\cdot 4 = 36'], ['Tassen im Café:', '36 - 9 = 27'], ['Vergleich mit 30 Gästen:', '30 - 27 = 3'], 'Es fehlen 3 Tassen.'],
    },
  },
  'ts-rucksack-teurer': {
    familie: 'M07-PRO-01',
    geheim: ['60 €', '60 Euro', 'sechzig Euro'],
    entwurf: {
      params: { g: 50, p: 20, mehr: true, einheit: '€' },
      text: 'Ein Rucksack kostet 50 €. Der Preis wird um 20 % erhöht. Berechne den neuen Preis in €.',
      antwort: zahl(60),
      tipps: ['Der alte Preis ist der Grundwert, also 100 %. Wie viel Prozent sind es nach der Erhöhung?', 'Der neue Preis entspricht 120 % des alten Preises. Rechne zuerst 1 % aus.'],
      loesung: [['1 % des alten Preises:', '50\\text{ €} : 100 = 0{,}50\\text{ €}'], ['120 % des alten Preises:', '0{,}50\\text{ €} \\cdot 120 = 60\\text{ €}'], 'Nach der Erhöhung kostet der Rucksack 60 €.'],
    },
  },
  'ts-rucksack-ende': {
    familie: 'M07-PRO-01',
    geheim: ['48', '48 €', '48 Euro', 'achtundvierzig', '2 Euro billiger', 'zwei Euro billiger', '12 Euro'],
    entwurf: {
      params: { g: 50, p1: 20, p2: 20, einheit: '€' },
      text: 'Der Rucksack hat am Anfang 50 € gekostet. Zuerst wurde der Preis um 20 % erhöht. Danach wurde der erhöhte Preis um 20 % gesenkt. Berechne, wie viel Euro der Rucksack jetzt kostet.',
      antwort: zahl(48),
      tipps: ['Rechne beide Änderungen nacheinander. Welcher Preis ist bei der zweiten Änderung der Grundwert?', 'Nach der Senkung bleiben 80 % des erhöhten Preises.'],
      loesung: [['Nach der Erhöhung (120 % von 50 €):', '50\\text{ €} : 100 \\cdot 120 = 60\\text{ €}'], ['Nach der Senkung (80 % von 60 €):', '60\\text{ €} : 100 \\cdot 80 = 48\\text{ €}'], 'Der Rucksack kostet jetzt 48 €.'],
    },
  },
  'ts-sparbuch': {
    familie: 'M07-ZIN-01',
    geheim: ['510', '510 €', '510 Euro', 'fünfhundertzehn', '10 €', '10 Euro', 'zehn Euro', 'Zehn Euro'],
    entwurf: {
      params: { k: 500, p: '2', jahre: 1, einheit: '€' },
      text: 'Der Gast legt 500 € für ein Jahr zu 2 % an. In diesem Jahr zahlt er nichts ein und hebt nichts ab. Welcher Betrag muss nach einem Jahr auf dem Sparbuch stehen?',
      antwort: zahl(510),
      tipps: ['Nach einem Jahr kommen zum Kapital die Jahreszinsen dazu. Berechne sie zuerst.', 'Rechne zuerst 1 % des Kapitals aus, dann 2 %. Addiere die Zinsen zum Kapital.'],
      loesung: [['1 % des Kapitals:', '500\\text{ €} : 100 = 5\\text{ €}'], ['Jahreszinsen (2 % des Kapitals):', '5\\text{ €} \\cdot 2 = 10\\text{ €}'], ['Kapital und Zinsen zusammen:', '500\\text{ €} + 10\\text{ €} = 510\\text{ €}'], 'Nach einem Jahr müssen 510 € auf dem Sparbuch stehen.'],
    },
  },
  'ts-lastwagen': {
    familie: 'M07-IND-02',
    geheim: ['8', '8-mal', '8 Fahrten', 'achtmal', 'acht Fahrten', 'Acht Fahrten', '24', '24 Fahrten'],
    entwurf: {
      params: { x1: 4, y1: 6, x2: 3 },
      text: 'Vier Lastwagen müssten je 6-mal fahren, um den ganzen Sand zur Baustelle zu bringen. Auf jeden Lastwagen passt gleich viel Sand. Heute fahren nur drei Lastwagen, und alle fahren gleich oft. Berechne, wie oft jeder von ihnen fahren muss.',
      antwort: zahl(8),
      tipps: ['Der Sandberg bleibt gleich groß. Wie viele Fahrten sind insgesamt nötig?', 'Das Produkt aus der Anzahl der Lastwagen und den Fahrten je Lastwagen bleibt gleich. Verteile alle Fahrten auf drei Lastwagen.'],
      loesung: [['Fahrten insgesamt:', '4 \\cdot 6 = 24'], ['Auf drei Lastwagen verteilt:', '24 : 3 = 8'], 'Jeder Lastwagen muss 8-mal fahren.'],
    },
  },
  'ts-stadion-spannweite': {
    familie: 'M07-DAT-01',
    geheim: ['280', 'zweihundertachtzig'],
    entwurf: {
      params: { werte: [40, 46, 40, 54, 320] },
      text: 'Zu den fünf Spielen im Stadion kamen so viele Zuschauerinnen und Zuschauer: 40; 46; 40; 54; 320. Bestimme die Spannweite.',
      antwort: zahl(280),
      tipps: ['Suche den größten und den kleinsten Wert.', 'Die Spannweite ist der Unterschied zwischen dem größten und dem kleinsten Wert.'],
      loesung: ['Größter Wert: 320, kleinster Wert: 40.', ['Spannweite:', '320 - 40 = 280']],
    },
  },
  'ts-stadion-schnitt': {
    familie: 'M07-DAT-01',
    geheim: ['45', 'fünfundvierzig', '180'],
    entwurf: {
      params: { werte: [40, 46, 40, 54] },
      text: 'Beim fünften Spiel gab es Limo umsonst, deshalb zählt es jetzt nicht mit. Zu den vier anderen Spielen kamen so viele Zuschauerinnen und Zuschauer: 40; 46; 40; 54. Berechne das arithmetische Mittel (den Durchschnitt) dieser vier Werte.',
      antwort: zahl(45),
      tipps: ['Addiere zuerst die vier Werte.', 'Dividiere die Summe durch die Anzahl der Werte.'],
      loesung: [['Summe:', '40 + 46 + 40 + 54 = 180'], ['Durch die Anzahl dividieren:', '180 : 4 = 45'], 'Ohne das Limo-Spiel kommen im Durchschnitt 45 Personen.'],
    },
  },
  'ts-chor-auftritt': {
    familie: 'M07-IND-02',
    geheim: ['10 Minuten', 'zehn Minuten', '10 min', '6 Minuten', 'sechs Minuten'],
    entwurf: {
      params: { leute1: 10, leute2: 20, aufbau: 12, lied: 4, einheit: 'min' },
      text: 'Zu zehnt baut der Chor sein Podest in 12 Minuten auf. Danach singen alle zusammen ein Lied, das 4 Minuten dauert. Jetzt sind es 20 Leute. Beim Aufbau arbeiten alle gleich schnell und stehen sich nicht im Weg. Berechne, wie viele Minuten Aufbau und Lied jetzt zusammen dauern.',
      antwort: zahl(10),
      tipps: ['Betrachte Aufbau und Lied einzeln. Was können sich die Leute aufteilen und was nicht?', 'Beim Aufbau gilt: doppelt so viele Leute, halb so lange. Das Lied singen alle gleichzeitig.'],
      loesung: [['Der Aufbau ist indirekt proportional zur Anzahl der Leute:', '12\\text{ min} : 2 = 6\\text{ min}'], 'Das Lied wird nicht aufgeteilt, es dauert weiter 4 min.', ['Zusammen:', '6\\text{ min} + 4\\text{ min} = 10\\text{ min}']],
    },
  },
  'ts-rasen-luecke': {
    familie: 'M07-ORT-01',
    geheim: ['2 m', '2 Meter', '2 Metern', 'zwei Meter'],
    entwurf: {
      params: { radius: 5, abstand: 12, einheit: 'm' },
      text: 'Zwei Rasensprenger stehen 12 m voneinander entfernt. Jeder erreicht alle Stellen, die höchstens 5 m von ihm entfernt sind. Auf der geraden Strecke zwischen den beiden Sprengern bleibt ein Stück trocken. Berechne die Länge dieses Stücks in Metern.',
      antwort: zahl(2),
      tipps: ['Zeichne die Strecke zwischen den Sprengern. Wie weit reicht der nasse Bereich von jedem Ende aus?', 'Ziehe von der ganzen Strecke beide Radien ab.'],
      loesung: [['Nass sind auf der Strecke zusammen:', '5\\text{ m} + 5\\text{ m} = 10\\text{ m}'], ['Trocken bleiben:', '12\\text{ m} - 10\\text{ m} = 2\\text{ m}']],
    },
  },
  // Der Zielpunkt ist der gegebene Startpunkt; geheim ist deshalb nicht das Zahlenpaar, sondern diese Erkenntnis.
  'ts-schatz-pfeile': {
    familie: 'M07-VEK-02',
    geheim: ['Startpunkt', 'am Start', 'zum Start', 'am Anfang', 'zum Anfang', 'Ausgangspunkt', 'im Kreis', 'Fußmatte'],
    entwurf: {
      params: { x: 1, y: 2, vektoren: [3, 2, -5, 1, 2, -3] },
      text: 'Die Schnitzeljagd beginnt im Punkt A(1 | 2). Verschiebe den Punkt nacheinander mit den drei Vektoren. Gib die Koordinaten des Punkts S an, in dem der Schatz liegt.',
      formel: `${vek(3, 2)},\\quad ${vek(-5, 1)},\\quad ${vek(2, -3)}`,
      antwort: paar('punkt', 'S', 1, 2),
      tipps: ['Verschiebe zuerst nur mit dem ersten Vektor und notiere den Bildpunkt. Von dort geht es weiter.', 'Addiere jeweils die Koordinaten des Vektors zu den Koordinaten des Punkts. Achte auf die Minuszeichen.'],
      loesung: [['Erster Vektor:', '(1 + 3 \\mid 2 + 2) = (4 \\mid 4)'], ['Zweiter Vektor:', '(4 + (-5) \\mid 4 + 1) = (-1 \\mid 5)'], ['Dritter Vektor:', '(-1 + 2 \\mid 5 + (-3)) = (1 \\mid 2)'], 'Der Schatz liegt im Punkt S(1 | 2), also genau dort, wo die Schnitzeljagd beginnt.'],
    },
  },
  'ts-papagei-trick': {
    familie: 'M07-ALG-01',
    geheim: ['5', 'fünf', 'Fünf', 'fällt weg'],
    entwurf: {
      params: { faktor: 2, summand: 10 },
      text: 'Denk dir eine Zahl x. Verdopple sie, addiere 10, halbiere das Ergebnis und subtrahiere deine gedachte Zahl x. Schreibe die Rechnung als Term, vereinfache ihn und gib das Ergebnis an.',
      antwort: zahl(5),
      tipps: ['Beginne mit x und schreibe nach jedem Schritt den neuen Term auf.', ['Nach dem Verdoppeln und Addieren steht da dieser Term. Halbiere beide Summanden:', '2x + 10']],
      loesung: [['Verdoppeln und 10 addieren:', '2x + 10'], ['Halbieren:', '(2x + 10) : 2 = x + 5'], ['Die gedachte Zahl subtrahieren:', 'x + 5 - x = 5'], 'Das x fällt weg. Es kommt immer 5 heraus, ganz gleich, welche Zahl man sich denkt.'],
    },
  },
};
