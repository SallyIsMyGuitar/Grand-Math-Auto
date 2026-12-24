// GE-1: weitere kurze Geschichten in der Art von „Die geschenkte Kiste“ – ein naheliegender Denkfehler, eine Spur über
// mindestens drei Schauplätze und die Auflösung im Finale. Die Lehrkraft erzählt sie, sobald ihre Spezialmission
// abgeschlossen ist; gespeichert wird je Geschichte ein Bit (`WELT_GESCHICHTEN`), es gibt einmalig 50 XP. Für das
// Meisterabzeichen zählen sie nicht. Aufgaben nur aus den Familien der Stufe 1 der Lehrkraft (S-E6).
// Texte sind ENTWURF zur Abnahme durch den Game Director (PRUEFVORLAGE_GESCHICHTEN.md), nicht fachlich freigegeben.
import { getTeacher } from '../characters';
import type { TeacherId } from '../progress/welten';
import type { Spezialmission } from './spezial';
import { frag, knobel, rechne, type Geschichte } from './spezialBaukasten';

interface WeitereGeschichte extends Geschichte {
  readonly id: string;
  readonly lehrkraft: TeacherId;
}

const ZAHLENHEIM: readonly WeitereGeschichte[] = [
  {
    id: 'zh-huetchen',
    lehrkraft: 'herr-ziffer',
    titel: 'Der Hütchendieb',
    einleitung: 'Für den Sporttag stehen auf der 100-Meter-Bahn Hütchen, alle 10 Meter eins. Zehn Stück wurden bestellt, und jetzt fehlt eins! In der Sporthalle reden alle von einem Dieb. Zahlen lügen nicht. Gehst du der Sache nach?',
    schritte: [
      frag('npc-sporthalle-hausmeisterin', 'Frag Hausmeisterin Frau Matte nach den Hütchen.', '100 Meter, alle 10 Meter ein Hütchen: 100 geteilt durch 10 ist 10. Ich habe zehn Hütchen hingestellt, und am Ziel stand keins mehr! Bestimmt war es der Jugendtrainer, der braucht ständig welche.'),
      knobel('npc-vereinsheim-jugendtrainer', 'M05-INT-02', 'Sprich im Vereinsheim mit Jugendtrainer Herrn Flanke.', 'Ich, ein Hütchendieb? Meine Hütchen sind blau, die vom Sporttag sind rot! Rechne lieber noch einmal nach. Beim Teilen kann man sich leicht vertun.'),
      rechne('M05-INT-02 M05-INT-03', 'Rechne mit Herrn Ziffer nach.', 'Der Trainer ist unschuldig, und 100 geteilt durch 10 ist wirklich 10. Aber zehn was? Wir rechnen zwei Aufgaben, dann male ich die Bahn auf.'),
    ],
    finale: ['100 geteilt durch 10 ist 10: Das sind zehn Abschnitte! Hütchen braucht man aber am Anfang und am Ende jedes Abschnitts, also eins mehr: elf.', 'Es wurde nie eins gestohlen, es war von Anfang an eins zu wenig. Frau Matte hat sich beim Trainer entschuldigt. Und er leiht ihr ein blaues.'],
    abschluss: 'Der Hütchendieb: Zehn Abschnitte, elf Hütchen!',
    rueckblick: 'Auf der 100-Meter-Bahn schien ein Hütchen gestohlen. Für zehn Abschnitte zu 10 Metern braucht man aber elf Hütchen, es war von Anfang an eins zu wenig.',
  },
  {
    id: 'zh-torte',
    lehrkraft: 'frau-bruchmann',
    titel: 'Zwei Hälften und ein Rest',
    einleitung: 'In der Bäckerei stand gestern eine ganze Kirschtorte. Gestern wurde die Hälfte verkauft, heute wieder die Hälfte. Zwei Hälften sind ein Ganzes, also müsste sie weg sein. Aber im Kühlfach steht noch Torte! Wo kommt die her?',
    schritte: [
      frag('npc-baeckerei-geselle', 'Frag Gesellen Herrn Teig nach der Kirschtorte.', 'Gestern habe ich die Hälfte der Torte verkauft. Heute habe ich von dem, was noch da war, wieder die Hälfte verkauft. Eine Hälfte und noch eine Hälfte. Der Rest ist mir unheimlich!'),
      knobel('npc-laden', 'M06-FRAC-01', 'Frag Frau Groschen in ihrem Laden, was sie gekauft hat.', 'Gestern habe ich Torte für meine Kundschaft geholt und heute wieder. Das Stück heute war kleiner, ganz bestimmt! Schauen wir uns einmal an, wann zwei Brüche gleich groß sind.'),
      rechne('M06-FRAC-02', 'Rechne mit Frau Bruchmann die Anteile zusammen.', 'Heute war das Stück kleiner? Dann weiß ich, wo der Haken ist. Zwei Aufgaben zum Aufwärmen, dann teilen wir die Torte auf.'),
    ],
    finale: ['Gestern war es die Hälfte der ganzen Torte. Heute war es nur die Hälfte vom Rest, und die Hälfte von einem Halben ist ein Viertel.', 'Ein Halb plus ein Viertel sind drei Viertel. Ein Viertel ist also übrig, ganz ohne Spuk. Frag bei Brüchen immer: ein Bruchteil wovon? Und jetzt hol zwei Gabeln!'],
    abschluss: 'Zwei Hälften und ein Rest: Ein Viertel ist noch da!',
    rueckblick: 'Von einer Torte wurde erst die Hälfte verkauft und dann die Hälfte vom Rest. Das sind zusammen drei Viertel, ein Viertel blieb übrig.',
  },
];

export const geschichten: readonly Spezialmission[] = [...ZAHLENHEIM].map((g) => {
  const name = getTeacher(g.lehrkraft)!.displayName;
  return {
    id: `geschichte-${g.id}`,
    geschichte: g.id,
    lehrkraft: g.lehrkraft,
    titel: g.titel,
    einleitung: g.einleitung,
    abschluss: g.abschluss,
    rueckblick: g.rueckblick,
    offered: true,
    schritte: g.schritte.map((s, i) => ({ id: `${g.id}-${i + 1}`, ...s(name) })),
    finale: g.finale.map((text) => ({ sprecher: name, text })),
  };
});
