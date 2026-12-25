// GO-2: Wohnhäuser in Achsenburg zum Besuchen (nur Gespräche). Die Leute erzählen vom Achsentag und vom
// Burgtorschlüssel (roter Faden der Welt, `characters/gespraeche/achsenburg.ts`), geben Hinweise auf Orte und Lehrkräfte oder erklären eine
// Spielregel. Texte vorläufig bis zur Abnahme durch den Game Director.
import type { HausSpec } from './haeuser';

export const HAEUSER_ACHSENBURG: readonly HausSpec[] = [
  {
    name: 'ursprung', bau: 'bau-alt-s-12', tuer: 'S', label: 'Haus Ursprung', raum: 'raum-wohnkueche',
    personen: [
      ['Frau Ursprung', 'Komm herein! Zum Achsentag backe ich einen Kuchen mit zwei Achsen aus Zuckerguss. Das Stück genau in der Mitte bekommt niemand.'],
      ['Opa Ursprung', 'Minus drei, minus drei, so heißt unser Haus. Drei nach links, drei nach unten, vom Achsenstein aus. Der Briefträger hat sich nie verlaufen.'],
      ['Mila Ursprung', 'Ich bin das Quadrat im Festumzug! Mein Bruder ist auch ein Quadrat, aber er steht auf der Spitze.'],
    ],
  },
  {
    name: 'atelier', bau: 'bau-alt-n-32', tuer: 'S', label: 'Atelier am Achsenstein', raum: 'raum-atelier',
    personen: [
      ['Malerin Frau Farbtupf', 'Das wird Klara Lot, wie sie den Achsenstein setzt. Niemand weiß, wie sie aussah. Ich male sie von hinten, dann beschwert sich keiner.'],
      ['Modell Herr Stillhalt', 'Ich darf mich nicht bewegen. Seit Dienstag. Sag Frau Farbtupf bitte, dass meine Nase juckt.'],
    ],
  },
  {
    name: 'spurensuche', bau: 'bau-alt-o1-11', tuer: 'S', label: 'Detektei Lupenrein', raum: 'raum-spurensuche', ton: { wall: 'B3' },
    personen: [
      ['Detektivin Frau Lupenrein', 'Der Fall des Burgtorschlüssels: seit hundertundeinem Jahr offen, genau wie das Tor. Fang oben im Burghof an und hör gut zu!'],
      ['Assistent Herr Notiz', 'Sechs Türen, je drei Aufgaben. Ich habe alle sechs gefunden und stehe seitdem davor. Rechnen musst leider du.'],
    ],
  },
  {
    name: 'tueftlerin', bau: 'bau-bhf-so-22', tuer: 'S', label: 'Tüftlerwerkstatt', raum: 'raum-tuefteln',
    personen: [
      ['Tüftlerin Frau Zahnrad', 'Das ist eine Maschine, die Brezen symmetrisch macht. Bis jetzt macht sie Brösel. Die sind aber sehr symmetrisch.'],
      ['Nachbarsjunge Tim', 'Ich darf den roten Knopf nicht drücken. Ich habe ihn gedrückt. Seitdem suchen wir die Katze.'],
    ],
  },
  {
    name: 'sternguckerin', bau: 'bau-rand-w1-11', tuer: 'O', label: 'Sternguckerhaus', raum: 'raum-dachkammer',
    personen: [
      ['Sternguckerin Frau Komet', 'Tagsüber richte ich mein Fernrohr auf den Jahrmarkt. Die höchste Gondel im Riesenrad ist mein Lieblingsstern.'],
      ['Enkel Jannis', 'Oma zählt Sterne am Himmel, ich zähle die im Abenteuerbuch. Ein Stern je Lehrkraft und Stufe. Oma hat trotzdem mehr.'],
    ],
  },
  {
    name: 'karo', bau: 'bau-gitter-33-11', tuer: 'S', label: 'Familie Karo', raum: 'raum-kinderzimmer',
    personen: [
      ['Lotte Karo', 'Wir spielen Burgvögtin! Ich verstecke den Schlüssel, und mein Bruder sucht. Wo er ist, sage ich nicht. Ich habe es vergessen.'],
      ['Emil Karo', 'Im Gitterviertel kann man nicht Verstecken spielen. Man schaut einmal die Straße entlang und sieht alle.'],
      ['Vater Karo', 'Ich räume jeden Abend auf, die Kinder jeden Morgen um. In der Summe ergibt das null.'],
    ],
  },
  {
    name: 'wg', bau: 'bau-gitter-21-12', tuer: 'S', label: 'WG Quadratwurzel', raum: 'raum-wg', ton: { wall: 'A6' },
    personen: [
      ['Studentin Ronja', 'Bei uns ist der Abwasch genau geregelt: Wer dran ist, ist gerade nicht da.'],
      ['Student Malte', 'Herr Ziffer steht vor dem Schulzentrum, gleich hier im Viertel. Er hat unsere Pizza in Potenzen aufgeteilt. Ich bin noch hungrig.'],
      ['Student Ole', 'Mein Tipp: Hol dir zuerst eine Stufe bei einer Lehrkraft und schreib dir danach den Spielstandscode auf. Ich spreche aus Erfahrung.'],
    ],
  },
  {
    name: 'schauspielerin', bau: 'bau-park-w-21', tuer: 'S', label: 'Künstlerwohnung', raum: 'raum-garderobe',
    personen: [
      ['Schauspielerin Frau Rampenlicht', 'Im Stück „Der unbekannte Dritte“ spiele ich alle, die nichts sagen. Ich habe keinen Text, aber sehr viele Hüte.'],
      ['Souffleur Herr Flüster', 'Psst! Unter der Freilichtbühne liegt der Requisitenkeller. Der Drache darin ist aus Karton. Meistens.'],
    ],
  },
  {
    name: 'weinberg', bau: 'bau-rand-o1-11', tuer: 'W', label: 'Haus am Weinberg', raum: 'raum-wohnzimmer', ton: { wall: 'G3' },
    personen: [
      ['Oma Rebstock', 'Meine Großmutter hat der alten Burgvögtin noch Saft verkauft. Bezahlt hat die immer passend. So etwas merkt sich eine Familie.'],
      ['Enkelin Pia', 'Der Wasserturm liegt gleich um die Ecke. Achtzig Stufen! Oben sieht unsere Stadt aus wie kariertes Papier.'],
    ],
  },
];
