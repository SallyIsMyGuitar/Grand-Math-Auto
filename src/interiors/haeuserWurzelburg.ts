// GO-2: Wohnhäuser in Wurzelburg zum Besuchen (nur Gespräche). Die Leute bereiten das Waldfest zum 1024. Jahresring der Alten
// Wurzel vor (roter Faden der Welt, `characters/saetze/wurzelburg.ts`), geben Hinweise auf Orte und Lehrkräfte oder erklären
// eine Spielregel. Texte vorläufig bis zur Abnahme durch den Game Director.
import type { HausSpec } from './haeuser';

export const HAEUSER_WURZELBURG: readonly HausSpec[] = [
  {
    name: 'backstube', bau: 'bau-alt-no2-12', tuer: 'S', label: 'Haus Jahresring', raum: 'raum-wohnkueche',
    personen: [
      ['Frau Jahresring', 'Das wird der Kuchen für das Waldfest. 32 Kerzen, jede steht für 32 Jahre. Ausblasen darf der Förster, der hat die meiste Luft.'],
      ['Herr Jahresring', 'Ich bin für den Teig zuständig. Genauer gesagt für den Teig, der in der Schüssel übrig bleibt.'],
      ['Tochter Linde', 'Unser Nachname ist beim Waldfest sehr praktisch. Alle wollen ein Bild mit mir!'],
    ],
  },
  {
    name: 'kostueme', bau: 'bau-alt-so1-12', tuer: 'S', label: 'Kostümkammer', raum: 'raum-garderobe', ton: { wall: 'G2' },
    personen: [
      ['Kostümbildnerin Frau Fadenreich', 'Zwölf Kinder gehen beim Waldfest als Bäume. Elf wollen eine Eiche sein, eines ein Bagger. Ich nähe jetzt einen Baggerbaum.'],
      ['Baum Nummer sieben', 'Ich bin eine Birke. Ich darf nicht lachen, Birken lachen nicht. Bring mich bitte nicht zum Lachen!'],
    ],
  },
  {
    name: 'kurbel', bau: 'bau-nord-5-12', tuer: 'S', label: 'Erfinderhaus', raum: 'raum-tuefteln', ton: { wall: 'A4' },
    personen: [
      ['Erfinder Herr Kurbelwelle', 'Die Zugbrücke braucht eine Kurbel. Ich habe neun gebaut. Sie passen auf Kaffeemühlen, Angeln und ein Karussell, nur nicht auf die Brücke.'],
      ['Assistentin Frau Mutter', 'Frag lieber den Kastellan im Rittersaal nach der alten Kurbel. Und nimm bitte eine von unseren mit, wir haben genug.'],
    ],
  },
  {
    name: 'baumforscherin', bau: 'bau-nord-1-12', tuer: 'S', label: 'Haus der Baumforscherin', raum: 'raum-dachkammer', ton: { wall: 'G3' },
    personen: [
      ['Baumforscherin Frau Borke', 'Ein Jahr, ein Ring. Die Alte Wurzel hat bald 1024. Gezählt wird mit einem feinen Bohrer, denn umsägen kommt nicht infrage.'],
      ['Praktikant Herr Span', 'Unter der Alten Wurzel gibt es eine Kammer. Der Eingang ist ein Loch gleich daneben. Drei Aufgaben, dann gibt das Geflecht nach.'],
    ],
  },
  {
    name: 'kapitaen', bau: 'bau-hafen-1-21', tuer: 'S', label: 'Kapitänshaus', raum: 'raum-wohnzimmer', ton: { wall: 'B3' },
    personen: [
      ['Kapitänin Frau Ankerwurf', 'Vier Ruderboote gehörten ins Bootshaus, drei liegen dort. Ich habe einen Verdacht, aber keine Beweise. Nur nasse Fußspuren.'],
      ['Schiffskoch Herr Kombüse', 'Unser Papagei Pi ruft den ganzen Tag: „Drei Komma eins vier!“ Weiter kommt er nicht, dann will er einen Keks.'],
    ],
  },
  {
    name: 'welle', bau: 'bau-hafen-4-12', tuer: 'S', label: 'Familie Welle', raum: 'raum-kinderzimmer', ton: { wall: 'W4' },
    personen: [
      ['Finn Welle', 'Der Leuchtturm blinkt alle zwölf Sekunden. Zum Einschlafen zähle ich mit. Bis hundert bin ich noch nie gekommen.'],
      ['Ida Welle', 'Herr Zins steht am Hafenkontor. Ich habe ihn gefragt, ob mein Taschengeld auch wächst. Er sagte: nur, wenn ich es ihm nicht zeige.'],
    ],
  },
  {
    name: 'strandwg', bau: 'bau-see-4-23', tuer: 'S', label: 'Strand-WG', raum: 'raum-wg', ton: { wall: 'A6' },
    personen: [
      ['Rettungsschwimmerin Jule', 'Frau Scheitel steht am Sprungturm und sucht den höchsten Punkt. Ich passe unten auf, falls sie ihn findet und springt.'],
      ['Surfer Kalle', 'Ich warte auf die perfekte Welle. Auf einem See dauert das, aber ich habe Zeit.'],
      ['Mitbewohnerin Svea', 'Stell das Auto vor dem Strandbad ab und geh zu Fuß weiter. Aussteigen kannst du nur, wenn du angehalten hast.'],
    ],
  },
  {
    name: 'spuernase', bau: 'bau-neu-2-12', tuer: 'S', label: 'Detektei Spürnase', raum: 'raum-spurensuche',
    personen: [
      ['Detektiv Herr Spürnase', 'Zwei Fälle: eine Kurbel von 1583 und ein verschwundenes Ruderboot. Im zweiten Fall führt die Spur zum Leuchtturm.'],
      ['Klientin Frau Vermisst', 'Mein Regenschirm ist weg! Der Detektiv sagt, er kümmert sich darum. Er hat dabei meinen Regenschirm in der Hand.'],
    ],
  },
  {
    name: 'lokfuehrer', bau: 'bau-neu-6-22', tuer: 'N', label: 'Haus Gleisbett', raum: 'raum-wohnzimmer', ton: { wall: 'E3' },
    personen: [
      ['Lokführer Herr Gleisbett', 'Die Bahnhofsuhr geht zwei Minuten vor. Ich fahre zwei Minuten später los. So sind am Ende alle pünktlich.'],
      ['Frau Gleisbett', 'Herr Pfeil steht am Bahnhof und zeigt allen, wo es langgeht. Seitdem fährt mein Mann viel ruhiger.'],
    ],
  },
  {
    name: 'schausteller', bau: 'bau-kirmes-ost-11', tuer: 'W', label: 'Schaustellerhaus', raum: 'raum-wohnkueche', ton: { wall: 'R4' },
    personen: [
      ['Schaustellerin Frau Rummel', 'Seit fünf Generationen drehen wir das Karussell. Mein Uropa ist einmal in die andere Richtung gefahren. Davon erzählt man noch heute.'],
      ['Geist in der Pause', 'Buh. Entschuldige, ich habe Feierabend. Zum Erschrecken komm bitte in die Geisterbahn.'],
    ],
  },
];
