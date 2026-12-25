// HB-1: zusätzliche begehbare Häuser in Termstadt: die neun Hallen im Gewerbehafen und acht Läden mit Auftrag, dazu neun
// Wohnhäuser nur mit Gesprächen. Hinweise müssen zur Karte passen. Durch mehrere Häuser zieht sich eine kleine Geschichte: Das
// große hölzerne x des Theaters wurde falsch geliefert (Theater → Möbelwerk → Filmstudio).
import type { HausSpec } from './haeuser';

export const HAEUSER_TERMSTADT: readonly HausSpec[] = [
  // --- Hallen im Gewerbehafen ---
  {
    name: 'fahrradfabrik', bau: 'bau-termstadt-gewerbehalle-119', tuer: 'S', label: 'Fahrradfabrik', raum: 'raum-fahrradfabrik',
    personen: [
      ['Werkmeisterin Frau Felge', 'Zwei Räder, ein Rahmen, eine Klingel. Fehlt die Klingel, merkt es keiner. Fehlt ein Rad, merkt es jeder.'],
      ['Testfahrer', 'Ich teste die Bremsen. Bisher haben alle funktioniert, sonst wäre ich jetzt in der Halle gegenüber.'],
    ],
    auftrag: { title: 'Räder vom Band', szene: 'ts-fahrradfabrik', generators: ['M05-GRO-05', 'M07-IND-01'] },
  },
  {
    name: 'nudelfabrik', bau: 'bau-termstadt-gewerbehalle-120', tuer: 'S', label: 'Nudelfabrik', raum: 'raum-nudelfabrik',
    personen: [
      ['Nudelmeister Herr Spirelli', 'Unsere Buchstabennudeln verkaufen sich prächtig. Nur das x bleibt im Teller liegen. Vermutlich hat Klara Lot es erfunden, um Kinder zu ärgern.'],
      ['Verkosterin', 'Mein Beruf ist Nudelessen. Ja, wirklich. Nein, es ist keine Stelle frei.'],
    ],
    auftrag: { title: 'Teig für lange Nudeln', szene: 'ts-nudelfabrik', generators: ['M05-GRO-03', 'M07-ALG-04'] },
  },
  {
    name: 'recyclinghof', bau: 'bau-termstadt-gewerbehalle-121', tuer: 'S', label: 'Recyclinghof', raum: 'raum-recyclinghof',
    personen: [
      ['Hofleiterin Frau Tonne', 'Papier zu Papier, Glas zu Glas, x zu x. Wer gut sortiert, kann auch Terme zusammenfassen.'],
      ['Anlieferer', 'Ich wollte nur eine Lampe abgeben. Jetzt nehme ich zwei andere mit nach Hause.'],
    ],
    auftrag: { title: 'Alles schön sortiert', szene: 'ts-recyclinghof', generators: ['M05-GRO-02', 'M07-ALG-01'] },
  },
  {
    name: 'moebelwerk', bau: 'bau-termstadt-gewerbehalle-122', tuer: 'N', label: 'Möbelwerk', raum: 'raum-moebelwerk',
    personen: [
      ['Tischlerin Frau Furnier', 'Das große x fürs Theater? Längst fertig und verschickt! Moment, warum steht hier noch der Sessel fürs Filmstudio?'],
      ['Lehrling', 'Ich habe die beiden Lieferzettel geklebt. Vielleicht habe ich sie vertauscht. Sag es bitte nicht weiter.'],
    ],
    auftrag: { title: 'Platten und schräge Ecken', szene: 'ts-moebelwerk', generators: ['M05-GEO-02', 'M07-WIN-02'] },
  },
  {
    name: 'eisfabrik', bau: 'bau-termstadt-gewerbehalle-123', tuer: 'N', label: 'Eisfabrik', raum: 'raum-eisfabrik',
    personen: [
      ['Eismeister Herr Zapfen', 'Mach die Tür zu, es wird warm! Minus achtzehn Grad, sonst wird aus dem Eis eine Suppe.'],
      ['Arbeiterin', 'Im Sommer wollen alle hier arbeiten. Im Winter bin ich mit dem Vanilleeis allein.'],
    ],
    auftrag: { title: 'Kühl gerechnet', szene: 'ts-eisfabrik', generators: ['M05-INT-01', 'M07-PRO-01'] },
  },
  {
    name: 'filmstudio', bau: 'bau-termstadt-gewerbehalle-124', tuer: 'N', label: 'Filmstudio', raum: 'raum-filmstudio',
    personen: [
      ['Regisseurin Frau Klappe', 'Und bitte! Wir drehen „Die Mühle am Fluss“. Statt des Sessels kam ein riesiges Holz-x. Nun sind das die Mühlenflügel.'],
      ['Schauspieler', 'Ich spiele den Müller. Echte Mühlenreste gibt es am Fluss unterhalb des Burgbergs, halb im Wasser versunken.'],
    ],
    auftrag: { title: 'Szene eins, Aufgabe eins', szene: 'ts-filmstudio', generators: ['M05-GRO-02', 'M07-ALG-02'] },
  },
  {
    name: 'seilerei', bau: 'bau-termstadt-gewerbehalle-125', tuer: 'N', label: 'Seilerei', raum: 'raum-seilerei',
    personen: [
      ['Seilerin Frau Tau', 'Hundert Meter Seil am Stück! Dafür muss man sehr lange geradeaus gehen, und zwar rückwärts.'],
      ['Seemann', 'Der Knoten hält ewig. Das ist jetzt mein Problem, er steckt in meinem Schuh.'],
    ],
    auftrag: { title: 'Seile auf Länge', szene: 'ts-seilerei', generators: ['M05-GRO-03', 'M07-WIN-01'] },
  },
  {
    name: 'schiffsladen', bau: 'bau-termstadt-gewerbehalle-126', tuer: 'N', label: 'Schiffsausrüster', raum: 'raum-schiffsladen',
    personen: [
      ['Händler Herr Kompass', 'Anker, Lampen, Seekarten! Im Hafenbecken liegt ein Lastkahn auf Grund. Der hätte vorher bei mir einkaufen sollen.'],
      ['Matrosin', 'Die Fähre bringt dich über den Fluss. Stell dich an den Anleger und steig zu, steuern musst du nicht.'],
    ],
    auftrag: { title: 'Alles für große Fahrt', szene: 'ts-schiffsladen', generators: ['M05-GRO-05', 'M07-VEK-01'] },
  },
  {
    name: 'grossbaeckerei', bau: 'bau-termstadt-gewerbehalle-127', tuer: 'N', label: 'Großbäckerei', raum: 'raum-grossbaeckerei',
    personen: [
      ['Backmeister Herr Knusper', 'Um zwei Uhr nachts geht es los. Mit mehr Leuten wären wir schneller fertig, aber wer steht schon um zwei auf?'],
      ['Nachtschicht', 'Guten Morgen! Oder gute Nacht? Ich verwechsle das seit elf Jahren.'],
    ],
    auftrag: { title: 'Bleche in der Nachtschicht', szene: 'ts-grossbaeckerei', generators: ['M06-FRAC-02', 'M07-IND-01'] },
  },

  // --- Läden und kleine Betriebe ---
  {
    name: 'uhrmacher', bau: 'bau-termstadt-buergerhaus-005', tuer: 'S', label: 'Uhrmacher', raum: 'raum-uhrmacher',
    personen: [
      ['Uhrmacher Herr Unruh', 'Das kleinste Zahnrad ist dünner als ein Haar. Zum Glück gibt es Zehnerpotenzen, sonst käme ich mit den Nullen durcheinander.'],
      ['Kundin', 'Meine Uhr geht zweimal am Tag richtig. Herr Unruh sagt, das reicht nicht.'],
    ],
    auftrag: { title: 'Zeiger und winzige Räder', szene: 'ts-uhrmacher', generators: ['M05-WIN-01', 'M07-ZEH-02'] },
  },
  {
    name: 'blumenladen', bau: 'bau-termstadt-buergerhaus-002', tuer: 'N', label: 'Blumenladen', raum: 'raum-blumenladen',
    personen: [
      ['Floristin Frau Blatt', 'Rosen mit gelbem Band oder Tulpen mit rotem? Es gibt mehr Möglichkeiten, als ich Vasen habe.'],
      ['Kunde', 'Der Strauß ist für Frau Bruchmann vom Café an der Steinbrücke. Zwei Drittel Nelken, ein Drittel Mut.'],
    ],
    auftrag: { title: 'Sträuße nach Wunsch', szene: 'ts-blumenladen', generators: ['M05-KOM-01', 'M07-PRO-01'] },
  },
  {
    name: 'apotheke', bau: 'bau-termstadt-buergerhaus-003', tuer: 'N', label: 'Apotheke', raum: 'raum-apotheke', ton: { wall: 'W3' },
    personen: [
      ['Apotheker Herr Pille', 'Milli heißt ein Tausendstel, Mikro ein Millionstel. Frau Maß oben an der Sternwarte kennt noch viel kleinere Wörter.'],
      ['Kundin', 'Ich hätte gern etwas gegen Höhenangst. Ich will auf den Aussichtsturm.'],
    ],
    auftrag: { title: 'Winzige Mengen', szene: 'ts-apotheke', generators: ['M05-GRO-01', 'M07-ZEH-02'] },
  },
  {
    name: 'theater', bau: 'bau-termstadt-buergerhaus-012', tuer: 'N', label: 'Theater am Kirchhof', raum: 'raum-theater',
    personen: [
      ['Theaterdirektorin Frau Vorhang', 'Heute Abend spielen wir „Die große Unbekannte“. Leider ist die Hauptrolle nicht da: Unser riesiges Holz-x fehlt!'],
      ['Schauspieler', 'Geliefert wurde nichts. Das Möbelwerk im Gewerbehafen schwört, das x sei längst unterwegs.'],
      ['Souffleuse', 'Pst! Falls das x nicht auftaucht, spielt der Hausmeister die Hauptrolle. Er steht schon ganz schräg.'],
    ],
    auftrag: { title: 'Kostüme und Kulissen', szene: 'ts-theater', generators: ['M05-KOM-01', 'M07-PAR-01'] },
  },
  {
    name: 'friseur', bau: 'bau-termstadt-buergerhaus-079', tuer: 'S', label: 'Friseur', raum: 'raum-friseur', ton: { wall: 'A3' },
    personen: [
      ['Friseurin Frau Scheitel', 'Allein schaffe ich vier Köpfe am Vormittag. Zu zweit wäre jeder Kopf schneller fertig. Das nennt man wohl indirekt.'],
      ['Kunde', 'Einmal so wie Herr Zins, bitte. Der steht draußen vor der Bank, da stimmt jede Strähne.'],
    ],
    auftrag: { title: 'Viele Köpfe, wenig Zeit', szene: 'ts-friseur', generators: ['M06-PROP-03', 'M07-IND-01'] },
  },
  {
    name: 'musikschule', bau: 'bau-termstadt-buergerhaus-080', tuer: 'S', label: 'Musikschule', raum: 'raum-musikschule', ton: { wall: 'E3' },
    personen: [
      ['Klavierlehrer Herr Moll', 'Der Zug fährt genau im Dreivierteltakt vorbei. Seitdem spielen hier alle nur noch Walzer.'],
      ['Flötistin', 'Ich übe das Lied vom Lokschuppen. Dahinter steht noch ein ganz alter, zugewachsener. Den findet man nur zu Fuß.'],
    ],
    auftrag: { title: 'Halbe, Viertel, Achtel', szene: 'ts-musikschule', generators: ['M06-FRAC-01', 'M07-ALG-04'] },
  },
  {
    name: 'reisebuero', bau: 'bau-termstadt-buergerhaus-082', tuer: 'N', label: 'Reisebüro', raum: 'raum-reisebuero',
    personen: [
      ['Reiseberaterin Frau Fernweh', 'Karibik, Nordpol oder Badesee? Der Badesee hat den Vorteil, dass du zum Abendessen wieder daheim bist.'],
      ['Urlauber', 'Frag Herrn Winkel am Bahnhof, wenn du das Gleis nicht findest. Er kennt jede Parallele persönlich.'],
    ],
    auftrag: { title: 'Mit dem Finger auf der Karte', szene: 'ts-reisebuero', generators: ['M05-GRO-04', 'M07-PRO-01'] },
  },
  {
    name: 'fahrschule', bau: 'bau-termstadt-buergerhaus-077', tuer: 'S', label: 'Fahrschule', raum: 'raum-fahrschule',
    personen: [
      ['Fahrlehrer Herr Kupplung', 'Regel eins: anschnallen. Regel zwei: Geparkte Fahrzeuge darfst du nehmen, stell dich einfach daneben und steig ein.'],
      ['Fahrschülerin', 'Rückwärts einparken klappt. Leider wollte ich vorwärts ausparken.'],
    ],
    auftrag: { title: 'Theoriestunde', szene: 'ts-fahrschule', generators: ['M05-GRO-05', 'M07-WIN-01'] },
  },

  // --- Wohnhäuser, nur Gespräche ---
  {
    name: 'gartenhaus', bau: 'bau-termstadt-wohnhaus-055', tuer: 'S', label: 'Haus am Nordtor', raum: 'raum-wohnkueche', ton: { wall: 'G3' },
    personen: [
      ['Frau Rübe', 'Früher wurde das Nordtor jeden Abend geschlossen. Wer zu spät kam, schlief bei uns in der Küche.'],
      ['Herr Rübe', 'Im Westtor der Stadtmauer klingt eine Wand hohl. Mein Großvater sprach immer von einem geheimen Gang.'],
    ],
  },
  {
    name: 'kartograf', bau: 'bau-termstadt-wohnhaus-051', tuer: 'S', label: 'Haus Kompassrose', raum: 'raum-spurensuche', ton: { wall: 'E3' },
    personen: [
      ['Kartografin Frau Legende', 'Klara Lot hat hier eine Strecke nicht messen können. Also schrieb sie einfach x auf ihre Karte. Ich mache das bei Kaffeeflecken auch so.'],
      ['Neffe Milo', 'Acht besondere Orte gibt es in Termstadt. Einer ist die Burgruine auf dem Burgberg. Und na gut: noch einer ist der Wasserturm am Hafen.'],
    ],
  },
  {
    name: 'burgblick', bau: 'bau-termstadt-wohnhaus-067', tuer: 'S', label: 'Haus Burgblick', raum: 'raum-atelier', ton: { wall: 'W3' },
    personen: [
      ['Maler Herr Pinsel', 'Ich male den Burgberg jeden Tag. Frau Zirkel steht beim Aussichtsturm und zieht um alles einen Kreis, auch um mich.'],
      ['Schülerin Edda', 'Mein Bild heißt „Nebel“. Es ist komplett weiß und war in zwei Minuten fertig.'],
    ],
  },
  {
    name: 'gleisblick', bau: 'bau-termstadt-wohnhaus-086', tuer: 'S', label: 'Haus Gleisblick', raum: 'raum-kinderzimmer', ton: { wall: 'B3' },
    personen: [
      ['Modellbauer Herr Spur', 'Meine Modellbahn hat vierzehn Weichen. Der echte Bahnhof hat weniger, darauf bin ich ein bisschen stolz.'],
      ['Tochter Nele', 'Ich bin die Schranke. Tuuut! Bitte warten!'],
    ],
  },
  {
    name: 'siedlung-familie', bau: 'bau-termstadt-wohnhaus-092', tuer: 'O', label: 'Haus Sonnenschein', raum: 'raum-wohnzimmer', ton: { wall: 'A1' },
    personen: [
      ['Frau Sonnenschein', 'Herr Ziffer ist drüben am Schulzentrum. Er sagt, zwei hoch zehn Kinder seien zu viele für einen Pausenhof.'],
      ['Sohn Jaron', 'Auf dem Spielplatz der Siedlung gibt es eine Rutsche, eine Schaukel und immer eine Schlange.'],
      ['Oma Sonnenschein', 'Sichere deinen Spielstand im Menü, Kind! Ich schreibe mir jeden Code in mein Kochbuch.'],
    ],
  },
  {
    name: 'siedlung-wg', bau: 'bau-termstadt-wohnblock-098', tuer: 'S', label: 'Wohnblock Mitte', raum: 'raum-wg', ton: { wall: 'E3' },
    personen: [
      ['Student Ole', 'Zu dritt putzen wir die Wohnung in einer Stunde. Allein brauche ich drei. Deshalb putze ich nie allein.'],
      ['Studentin Rieke', 'Genau so rechnet Frau Kehrwert auf der Baustelle auch. Nur mit Baggern statt mit Besen.'],
      ['Studentin Mai', 'Ich lerne für die Prüfung. Seit gestern lerne ich, wie man anfängt.'],
    ],
  },
  {
    name: 'fanwohnung', bau: 'bau-termstadt-wohnblock-101', tuer: 'N', label: 'Fanwohnung', raum: 'raum-garderobe', ton: { wall: 'R4' },
    personen: [
      ['Superfan Herr Schal', 'Frau Zufall steht am Stadion und schreibt jedes Ergebnis auf. Unser häufigstes? Knapp daneben.'],
      ['Tochter Svea', 'Papa hat 31 Schals und nur einen Hals.'],
    ],
  },
  {
    name: 'seehaus', bau: 'bau-termstadt-wohnhaus-110', tuer: 'S', label: 'Haus Seerose', raum: 'raum-wohnkueche', ton: { wall: 'W3' },
    personen: [
      ['Frau Seerose', 'Der Badesee ist gleich hinter dem Haus. Morgens gehört er mir und einem sehr misstrauischen Schwan.'],
      ['Taucher Herr Blubb', 'Ich suche am Grund des Sees nach Schätzen. Bisher: zwölf Badekappen und eine Brille. Meine.'],
    ],
  },
  {
    name: 'strandhaus', bau: 'bau-termstadt-wohnhaus-114', tuer: 'N', label: 'Haus Sandburg', raum: 'raum-dachkammer', ton: { wall: 'E3' },
    personen: [
      ['Schriftstellerin Frau Kapitel', 'Mein Krimi spielt im Brückenkeller unter der Steinbrücke. Den gibt es wirklich, aber man muss ein Rätsel lösen.'],
      ['Kater Komma', 'Miau. (Er sitzt auf Kapitel sieben und gibt es nicht wieder her.)'],
    ],
  },
];
