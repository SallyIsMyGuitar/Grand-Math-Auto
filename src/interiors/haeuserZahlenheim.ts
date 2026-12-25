// HB-1: zusätzliche begehbare Häuser in Zahlenheim: acht Betriebe mit Auftrag und elf Wohnhäuser nur mit Gesprächen.
// Hinweise auf Lehrkräfte, besondere Orte und Spielregeln müssen zur Karte passen. Durch mehrere Häuser zieht sich eine kleine
// Geschichte: Die goldene Null vom Gasthof ist verschwunden (Gasthof → Redaktion → Detektivin → Friseur → Kindergarten).
import type { HausSpec } from './haeuser';

export const HAEUSER_ZAHLENHEIM: readonly HausSpec[] = [
  // --- Betriebe mit Auftrag ---
  {
    name: 'apotheke', bau: 'bau-alt-buergerhaus-sw', tuer: 'W', label: 'Apotheke', raum: 'raum-apotheke',
    personen: [
      ['Apothekerin Frau Tropfen', 'Grüß Gott! Ein Gramm ist nicht ein Milligramm. Wer das verwechselt, macht bei mir keine Salben.'],
      ['Kunde', 'Ich habe Muskelkater vom Laufen. Dabei stehen doch überall Fahrzeuge, in die man einfach einsteigen kann.'],
      ['Kundin', 'Frau Bruchmann steht gleich am Marktplatz bei der Bäckerei. Sie teilt sogar Hustenbonbons in Viertel.'],
    ],
    auftrag: { title: 'Salben und Säfte', szene: 'zh-apotheke', generators: ['M05-GRO-01', 'M05-GRO-03'] },
  },
  {
    name: 'gasthof', bau: 'bau-alt-markthaus-ost', tuer: 'W', label: 'Goldene Null', raum: 'raum-gaststube',
    personen: [
      ['Wirtin Frau Schöpf', 'Willkommen in der Goldenen Null! Leider ohne goldene Null: Unser Wirtshausschild ist weg. Gekocht wird trotzdem.'],
      ['Stammgast Herr Prost', 'Die Null hing seit hundert Jahren über der Tür. Rund, golden, so groß wie ein Reifen. Wer nimmt denn so etwas mit?'],
      ['Gast', 'Herr Winkel steht draußen am Marktplatz. Er hat gemessen, dass meine Suppentasse schief steht.'],
    ],
    auftrag: { title: 'Mittagstisch für alle', szene: 'zh-gasthof', generators: ['M05-GRO-05', 'M06-FRAC-02'] },
  },
  {
    name: 'anzeiger', bau: 'bau-alt-markthaus-sued-w', tuer: 'N', label: 'Zahlenheimer Anzeiger', raum: 'raum-redaktion',
    personen: [
      ['Redakteurin Frau Zeile', 'Schlagzeile von morgen: „Goldene Null verschwunden!“ Für Seite zwei brauche ich noch jemanden, der Diagramme lesen kann.'],
      ['Reporter Herr Notiz', 'Detektivin Spur ermittelt schon. Sie wohnt im großen Bürgerhaus im Nordwesten der Altstadt. Frag sie nach dem Goldstaub!'],
      ['Praktikantin', 'Fürs Stadtfest schreibe ich über besondere Orte. Fünf soll es geben: Werkstatt, Eiskeller, Labor, Hinterhof und Aussichtspunkt.'],
    ],
    auftrag: { title: 'Zahlen für die Titelseite', szene: 'zh-anzeiger', generators: ['M05-DAT-01', 'M05-DAT-02'] },
  },
  {
    name: 'friseur', bau: 'bau-alt-markthaus-sued-o', tuer: 'N', label: 'Friseur', raum: 'raum-friseur',
    personen: [
      ['Friseurmeister Herr Locke', 'Nur die Spitzen? Ein Zentimeter oder zehn Millimeter? Das ist dasselbe, aber manche Leute erschrecken trotzdem.'],
      ['Kundin', 'Heute früh rollte etwas Goldenes am Schaufenster vorbei, und fünf Kinder liefen hinterher. Ich dachte, ich träume.'],
    ],
    auftrag: { title: 'Schnittlängen und Rabatte', szene: 'zh-friseur', generators: ['M05-GRO-02', 'M06-PROP-03'] },
  },
  {
    name: 'museum', bau: 'bau-alt-buergerhaeuser-n', tuer: 'W', label: 'Heimatmuseum', raum: 'raum-heimatmuseum',
    personen: [
      ['Museumsleiterin Frau Vitrine', 'Das ist das Maßband der Landvermesserin Klara Lot. In Zahlenheim fing sie an, die Welt zu vermessen. Erst mit Schritten, dann mit Schnur.'],
      ['Aufseher Herr Leise', 'Im Eiskeller am Südhang lagerte man früher Eisblöcke. Wer hineinwill, muss erst ein Rätsel lösen.'],
      ['Besucherin', 'Auf der alten Tafel steht: „Ohne die Null wäre die Zehn nur eine Eins.“ Deshalb heißt der Gasthof so!'],
    ],
    auftrag: { title: 'Das Stadtmodell', szene: 'zh-museum', generators: ['M05-GRO-04', 'M06-ALG-01'] },
  },
  {
    name: 'tierarzt', bau: 'bau-nw-mitte-1', tuer: 'N', label: 'Tierarztpraxis', raum: 'raum-praxis',
    personen: [
      ['Tierärztin Frau Pfote', 'Bitte nicht erschrecken, das Meerschweinchen pfeift immer so. Ich muss Futter und Gewicht genau aufschreiben.'],
      ['Katzenhalter', 'Mein Kater ist auf Diät. Er weiß es noch nicht.'],
      ['Mädchen mit Hamster', 'Der Hamster heißt Pi, weil er nie aufhört zu laufen.'],
    ],
    auftrag: { title: 'Sprechstunde für Tiere', szene: 'zh-tierarzt', generators: ['M05-GRO-03', 'M05-GRO-05'] },
  },
  {
    name: 'kindergarten', bau: 'bau-nw-nord-03', tuer: 'S', label: 'Kindergarten', raum: 'raum-kindergarten',
    personen: [
      ['Erzieherin Frau Purzel', 'Achtung, Bauklötze! Die Kinder haben heute einen goldenen Reifen mitgebracht. Weißt du, wem der gehört?'],
      ['Emil', 'Der goldene Reifen lag einfach auf der Straße! Er rollt super. Und wenn man durchschaut, sieht man eine Null.'],
      ['Ayla', 'Frau Purzel ruft jetzt im Gasthof an. Schade. Aber wir dürfen dafür alle eine Limo trinken!'],
    ],
    auftrag: { title: 'Formen und Verkleidungen', szene: 'zh-kindergarten', generators: ['M05-KOM-01', 'M05-FIG-04'] },
  },
  {
    name: 'musikschule', bau: 'bau-sw-sued-2', tuer: 'N', label: 'Musikschule', raum: 'raum-musikschule',
    personen: [
      ['Musiklehrerin Frau Dur', 'Eine halbe Note, zwei Viertel, vier Achtel: Musik ist Bruchrechnen, das man tanzen kann.'],
      ['Trommler', 'Ich übe leise. Das hier war leise!'],
      ['Geigenschülerin', 'Beim Stadtfest spielen wir ein Stück mit nur einem Ton. Es heißt „Die Gerade“.'],
    ],
    auftrag: { title: 'Brüche im Takt', szene: 'zh-musikschule', generators: ['M06-FRAC-01', 'M06-FRAC-02'] },
  },

  // --- Wohnhäuser, nur Gespräche ---
  {
    name: 'detektivin', bau: 'bau-alt-buergerhaeuser-nw', tuer: 'O', label: 'Detektei Spur', raum: 'raum-spurensuche',
    personen: [
      ['Detektivin Frau Spur', 'Der Fall „Goldene Null“: Goldstaub am Gasthof, eine Rollspur bis zum Friseur, daneben sehr kleine Fußabdrücke. Hm.'],
      ['Assistent Herr Lupe', 'Verschlossene Orte öffnet man mit Köpfchen: Stell dich davor, lies das Rätsel und gib die Lösung ein.'],
    ],
  },
  {
    name: 'torwaechter', bau: 'bau-alt-torhaus-ost', tuer: 'O', label: 'Torwächterhaus', raum: 'raum-dachkammer',
    personen: [
      ['Nachtwächter Herr Laterne', 'Nachts drehe ich meine Runden. In der alten Werkstatt am Bahndamm brennt manchmal Licht, dabei ist sie verlassen.'],
      ['Eule Huberta', 'Schuhu. (Sie arbeitet auch nachts, aber ohne Laterne.)'],
    ],
  },
  {
    name: 'schneiderei', bau: 'bau-alt-hofhaeuser', tuer: 'S', label: 'Schneiderei', raum: 'raum-schneiderei', ton: { wall: 'R4' },
    personen: [
      ['Schneiderin Frau Saum', 'Hinter unserem Haus liegt ein versteckter Hinterhof. Hinein kommst du nur von Norden, durch den schmalen Hofgang.'],
      ['Schneider Herr Zwirn', 'Dreimal gemessen, einmal geschnitten. Einmal war es umgekehrt, das ist jetzt eine sehr kurze Hose.'],
    ],
  },
  {
    name: 'zwillinge', bau: 'bau-nw-nord-02', tuer: 'S', label: 'Zwillingshaus', raum: 'raum-kinderzimmer',
    personen: [
      ['Pia', 'Paul und ich sind Zwillinge. Ich bin sieben Minuten älter, also bestimme ich. Das ist Mathematik.'],
      ['Paul', 'Herr Ziffer steht auf dem Schulhof und zählt alles. Er hat uns mal als „zwei gleiche Summanden“ begrüßt.'],
      ['Mutter Frau Doppel', 'Bei uns gibt es alles zweimal. Nur die Badewanne nicht, und genau darum wird gestritten.'],
    ],
  },
  {
    name: 'sammler', bau: 'bau-nw-west-1', tuer: 'O', label: 'Haus Knopf', raum: 'raum-wohnzimmer', ton: { wall: 'E3' },
    personen: [
      ['Sammler Herr Knopf', 'Ich sammle Knöpfe, meine Frau sammelt Sterne: Wer einen Auftrag bei einer Lehrkraft gut löst, bekommt einen.'],
      ['Frau Knopf', 'Mit einem Stern traut dir die Lehrkraft mehr zu. Dann verrät sie dir eine Geschichte, bei der du helfen kannst.'],
    ],
  },
  {
    name: 'malerin', bau: 'bau-nw-west-4', tuer: 'O', label: 'Atelier', raum: 'raum-atelier',
    personen: [
      ['Malerin Frau Fluchtpunkt', 'Mein schönstes Bild entstand oben auf dem Aussichtshügel im Südosten. Von dort sieht man die ganze Stadt.'],
      ['Modell Herr Starr', 'Ich darf mich vierzig Minuten nicht bewegen. Bitte bring mich nicht zum Lachen.'],
    ],
  },
  {
    name: 'grosseltern', bau: 'bau-nw-sued-2', tuer: 'N', label: 'Haus Linde', raum: 'raum-wohnkueche',
    personen: [
      ['Oma Rosa', 'Meine Oma erzählte, Klara Lot habe unter der alten Linde am Spielplatz Pause gemacht. Und dann vergessen, bei welchem Schritt sie war.'],
      ['Opa Hans', 'Früher haben wir den Weg nach den Sternen gefunden. Heute zeigt ihn dir das Abenteuerbuch auf der Karte.'],
      ['Enkel Leo', 'Oma sagt, drei Knödel sind genug. Opa sagt, das ist eine Schätzung.'],
    ],
  },
  {
    name: 'tueftler', bau: 'bau-nw-ost-2', tuer: 'W', label: 'Tüftlerhaus', raum: 'raum-tuefteln',
    personen: [
      ['Erfinderin Frau Geistesblitz', 'Meine Brotschmiermaschine funktioniert! Nur das Brot muss man noch selbst festhalten. Und schmieren.'],
      ['Roboter Rechni', 'Piep. Im Wald im Südosten gibt es ein Labor. Tür verschlossen. Zahlenschloss. Rechni neidisch. Piep.'],
    ],
  },
  {
    name: 'fussball-wg', bau: 'bau-sw-wohnblock', tuer: 'S', label: 'Fußball-WG', raum: 'raum-wg',
    personen: [
      ['Stürmerin Kim', 'Auf dem Fußballplatz darfst du mitschießen. Lauf einfach gegen den Ball und ziel aufs Tor!'],
      ['Torwart Deniz', 'Ich halte neun von zehn Schüssen. Den zehnten bekommt immer Kim. Also schießt.'],
      ['Mitbewohnerin Jo', 'Frau Zufall wirft vor dem Vereinsheim Münzen. Wer verliert, muss bei uns abspülen.'],
    ],
  },
  {
    name: 'teichhaus', bau: 'bau-sw-park-1', tuer: 'W', label: 'Haus am Park', raum: 'raum-wohnzimmer', ton: { wall: 'W3', floor: { art: 'dielen', base: 'H4', muster: 'H3' } },
    personen: [
      ['Entenfreundin Frau Schnatter', 'Geh nach Westen in den Stadtpark, dort liegt der Teich. Bist du nah genug, steht er als Entdeckung im Abenteuerbuch.'],
      ['Herr Schilf', 'Ich zähle jeden Abend die Enten. Gestern waren es zwölf, heute dreizehn. Eine war ein Hut.'],
    ],
  },
  {
    name: 'rennfahrerin', bau: 'bau-sw-wohn-2', tuer: 'O', label: 'Haus Vollgas', raum: 'raum-garderobe',
    personen: [
      ['Rennfahrerin Frau Vollgas', 'Du willst Rennen fahren? Sammle XP! Ab dem Rang „Entdecker“ lässt dich der Posten am Nordring zum Zeitfahren.'],
      ['Mechaniker Herr Boxenstopp', 'Gold gibt es für saubere Kurven, nicht für Vollgas. Wer aussteigt, bricht den Lauf ab. Das kostet aber nichts.'],
    ],
  },
];
