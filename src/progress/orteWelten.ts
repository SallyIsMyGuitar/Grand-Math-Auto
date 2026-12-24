// Orte der Welten 2 bis 4 (W2-7, W3-6, W4-6): besondere Orte und freiwillige Entdeckungen (WORLD_*.md 8). Eine Quelle für
// Karte, Fortschritt, Abenteuerbuch und Zugangsrätsel; Weltkoordinaten in Pixeln. Namen und Texte sind ENTWÜRFE bis zur Abnahme durch den Game Director.
//
// Die Reihenfolge der Orte ist Teil des Spielstandscodes (welten.ts): nur anhängen, nie umsortieren.
import type { GeneratorId } from '../math/types';

export type FolgeWelt = 'termstadt' | 'achsenburg' | 'wurzelburg';

export interface FolgeOrt {
  readonly id: string;
  readonly welt: FolgeWelt;
  readonly kind: 'besonderer_ort' | 'entdeckung';
  readonly name: string;
  readonly x: number;
  readonly y: number;
  /** Text im Abenteuerbuch nach der Entdeckung. */
  readonly text: string;
  /** Zugangsrätsel: Der Raum dahinter bleibt verschlossen, bis die drei Aufgaben bearbeitet sind. */
  readonly raetsel?: { readonly raum: string; readonly tuer: string; readonly titel: string; readonly familien: readonly GeneratorId[] };
}

type Zeile = readonly [id: string, name: string, x: number, y: number, text: string];
type RaetselZeile = readonly [...Zeile, raum: string, titel: string, tuer: string, familien: string];

const orte = (welt: FolgeWelt, auffinden: readonly Zeile[], raetsel: readonly RaetselZeile[], entdeckungen: readonly Zeile[]): FolgeOrt[] => [
  ...auffinden.map(([id, name, x, y, text]): FolgeOrt => ({ id: `ort-${welt}-${id}`, welt, kind: 'besonderer_ort', name, x, y, text })),
  ...raetsel.map(([id, name, x, y, text, raum, titel, tuer, familien]): FolgeOrt => ({
    id: `ort-${welt}-${id}`, welt, kind: 'besonderer_ort', name, x, y, text, raetsel: { raum, titel, tuer, familien: familien.split(' ') as GeneratorId[] },
  })),
  ...entdeckungen.map(([id, name, x, y, text]): FolgeOrt => ({ id: `ort-${welt}-${id}`, welt, kind: 'entdeckung', name, x, y, text })),
];

export const ORTE_TERMSTADT: readonly FolgeOrt[] = orte(
  'termstadt',
  [
    ['muehle', 'Versunkene Mühle', 704, 2128, 'Bei jedem Hochwasser stand sie ein Stück tiefer im Fluss. Jetzt mahlt hier nur noch die Strömung.'],
    ['burgruine', 'Burgruine', 976, 680, 'Von der Burg stehen noch fünf Mauerstücke. Die sechste Mauer ist heute vermutlich ein Gartenhaus.'],
    ['lokschuppen', 'Alter Lokschuppen', 5984, 792, 'Hinter der Wand schläft eine alte Dampflok. Nachts soll man sie schnaufen hören.'],
    ['lastkahn', 'Gestrandeter Lastkahn', 5816, 3000, 'Er hatte zu viel geladen und zu wenig gerechnet. Seitdem liegt er im Hafenbecken.'],
  ],
  [
    ['geheimgang', 'Geheimgang in der Stadtmauer', 1728, 988, 'Ein schmaler Gang mitten in der Mauer. Wer ihn gebaut hat, war nicht sehr groß.', 'innen-ts-geheimgang', 'Die Tür im Westtor', 'Im Torturm klemmt ein Stein. Drei Aufgaben zeigen, welcher es ist.', 'M05-GEO-01 M05-GRO-04 M06-ALG-01'],
    ['kuppel', 'Kuppel der Sternwarte', 824, 324, 'Das Dach öffnet sich mit einem Knopfdruck. Der Himmel ist zum Glück immer schon da.', 'innen-ts-kuppel', 'Das Schloss der Kuppel', 'Die Kuppel ist verschlossen. Drei Aufgaben stellen das Zahlenschloss ein.', 'M05-WIN-01 M05-KOS-01 M05-GRO-02'],
    ['brueckenkeller', 'Brückenkeller', 2912, 1900, 'Kühl, feucht und sehr stabil. Rudi, die Kanalratte, zahlt hier keine Miete.', 'innen-ts-brueckenkeller', 'Die Luke am Brückentor', 'Eine schwere Luke führt unter das Tor zur Steinbrücke. Drei Aufgaben lösen die Riegel.', 'M05-INT-02 M06-FRAC-01 M05-GRO-03'],
    ['wasserturm', 'Wasserturm am Hafen', 5904, 3500, 'Oben gluckert der Tank, unten gluckert der Hafen. Dazwischen gluckert ein Lehrling.', 'innen-ts-wasserturm', 'Das Ventil am Wasserturm', 'Drei Ventile, eine richtige Reihenfolge. Drei Aufgaben verraten sie.', 'M05-GRO-02 M05-DAT-03 M06-PROP-01'],
  ],
  [
    ['x-brunnen', 'Brunnen am x-Platz', 2968, 1376, 'Vier Wege, ein Brunnen, ein großes x. Was x bedeutet, muss hier jeder selbst herausfinden.'],
    ['nordtor', 'Nordtor', 3056, 768, 'Früher wurde das Tor um acht Uhr geschlossen. Wer zu spät kam, lernte die Uhr sehr schnell.'],
    ['steinbruecke', 'Mitte der Steinbrücke', 2968, 2304, 'Genau in der Mitte der Brücke. Zu beiden Ufern ist es gleich weit.'],
    ['kirchhof', 'Kirchhof', 3856, 1424, 'Zwei Baumreihen, eine Bank und sehr viel Ruhe. Nur die Turmuhr redet dazwischen.'],
    ['kai', 'Nordende des Kais', 5800, 2544, 'Hier riecht es nach Teer, Fisch und Fernweh. In dieser Reihenfolge.'],
    ['auwald', 'Lichtung im Auwald', 2280, 3784, 'Bäume in ordentlichen Reihen. Die Eichhörnchen haben sich trotzdem verlaufen.'],
    ['spielplatz', 'Siedlungsspielplatz', 896, 3280, 'Schaukel, Rutsche, Sandkasten. Alles da, was man nach drei Aufgaben braucht.'],
    ['badestrand', 'Strand am Badesee', 3744, 3824, 'Zwölf Liegen in einer Reihe. Dreizehn Handtücher. Hier beginnt der Streit.'],
  ],
);

export const ORTE_ACHSENBURG: readonly FolgeOrt[] = orte(
  'achsenburg',
  [
    ['achsenstein', 'Achsenstein', 3648, 2796, 'Hier ist null, und zwar in beide Richtungen. Jede Hausnummer der Stadt beginnt an diesem Stein.'],
    ['bergstation', 'Bergstation', 3908, 1444, 'Endstation der Standseilbahn. Wer hier oben steht, hat eine ordentliche Steigung hinter sich.'],
    ['insel', 'Insel im Baggersee', 1304, 4192, 'Nur ein schmaler Damm führt herüber. Die Enten halten die Insel für ihren Hauptsitz.'],
    ['foerderturm', 'Förderturm', 2272, 4120, 'Das alte Förderband quietscht noch. Früher lief hier der ganze Kies der Stadt darüber.'],
    ['weinpresse', 'Alte Weinpresse', 5656, 1832, 'Drei Männer mussten kurbeln, damit ein Fass voll wurde. Heute kurbelt nur noch der Wind.'],
    ['spiegelkabinett', 'Spiegelkabinett', 1944, 2280, 'Von vorne siehst du dich einmal, von der Seite siebenmal. Welcher davon bist du?'],
  ],
  [
    ['verlies', 'Burgverlies', 3648, 812, 'Feucht, dunkel und voller Strichlisten. Hier hat jemand sehr lange gezählt.', 'innen-ab-burg-palas-unten', 'Das Schloss am Verlies', 'Eine Eisentür hinter der Burg. Drei Aufgaben sind in das Schloss geritzt.', 'M08-POT-01 M06-ALG-01 M05-GEO-01'],
    ['weinkeller', 'Weinkeller', 6304, 1780, 'Sieben Fässer Traubensaft und eine Katze. Die Katze ist die Chefin.', 'innen-ab-weinkeller', 'Der Schlüssel zum Weinkeller', 'Der Keller ist verschlossen. Die Winzerin hat drei Aufgaben an die Tür geheftet.', 'M07-ALG-04 M06-FRAC-01 M06-PROP-02'],
    ['wasserturm', 'Wasserturm', 6280, 2196, 'Achtzig Stufen führen nach oben. Von dort sieht das Gitterviertel aus wie ein Schachbrett.', 'innen-ab-wasserturm', 'Das Ventilrad', 'Das Ventilrad an der Tür dreht sich nur nach der richtigen Reihenfolge. Drei Aufgaben verraten sie.', 'M05-DAT-03 M05-GRO-04 M08-GLE-01'],
    ['uhrwerk', 'Uhrwerk im Rathausturm', 3488, 1948, 'Zahnräder, Gewichte und ein sehr lautes Ticken. Die Uhr geht genau, seit hier niemand mehr dreht.', 'innen-ab-rathaus-unten', 'Die Tür zum Uhrwerk', 'Hinter dem Rathaus tickt es. Drei Aufgaben öffnen die Tür zum Turm.', 'M07-IND-01 M05-WIN-01 M06-PROP-01'],
    ['mosaikhof', 'Fliesenmosaik-Hof', 5312, 3676, 'Tausende Fliesen, kein Muster doppelt. Zumindest hat noch niemand eines gefunden.', 'innen-ab-fliesenhandel-unten', 'Das Muster am Tor', 'Am Tor fehlen drei Fliesen. Wer die Aufgaben bearbeitet, findet die passenden.', 'M08-VIE-01 M06-GEO-04 M06-SYM-02'],
    ['requisiten', 'Requisitenkeller', 2864, 4380, 'Pappkronen, Gummischwerter und ein Drache aus Karton. Alles für den großen Auftritt.', 'innen-ab-buehne-unten', 'Der Vorhang im Keller', 'Hinter der Bühne führt eine Tür nach unten. Drei Aufgaben sind das Losungswort.', 'M05-KOM-01 M07-VEK-01 M06-FRAC-02'],
  ],
  [
    ['bahnhofsbrunnen', 'Bahnhofsbrunnen', 952, 992, 'Wer auf den Zug wartet, wirft hier eine Münze hinein. Der Brunnen ist sehr reich.'],
    ['fernrohr', 'Fernrohr am Burgberg', 2560, 1272, 'An klaren Tagen sieht man bis nach Zahlenheim. Sagt der Mann mit dem Fernrohr.'],
    ['burgtor', 'Burgtor', 3648, 1352, 'Das Tor steht seit hundert Jahren offen. Der Schlüssel ist seit hundertundeinem Jahr weg.'],
    ['terrasse', 'Oberste Terrasse', 5744, 1000, 'Hier oben ist die Sonne am längsten zu sehen. Die Trauben wissen das zu schätzen.'],
    ['karussell', 'Achsenburger Karussell', 1416, 2456, 'Das Karussell dreht sich, der Mittelpunkt bleibt stehen. Er hat es am besten.'],
    ['parkteich', 'Teich im Stadtpark', 2872, 4088, 'Der einzige rechteckige Teich weit und breit. Die Fische schwimmen trotzdem Kurven.'],
    ['freilichtbuehne', 'Freilichtbühne', 2864, 4712, 'Heute im Programm: „Der unbekannte Dritte“. Der Eintritt ist frei.'],
    ['seestrand', 'Strand am Baggersee', 1776, 4200, 'Feiner Kies statt Sand. Dafür kratzt nichts in den Schuhen. Fast nichts.'],
    ['gitterkreuzung', 'Gitterkreuzung', 5736, 2336, 'Vier Straßen, vier rechte Winkel. Verlaufen ist hier unmöglich. Theoretisch.'],
    ['achsenende', 'Ende der x-Achse', 6856, 2752, 'Die Straße geht weiter bis Unendlich. Gebaut ist sie aber nur bis hier.'],
  ],
);

export const ORTE_WURZELBURG: readonly FolgeOrt[] = orte(
  'wurzelburg',
  [
    ['alte-wurzel', 'Krone der Alten Wurzel', 4400, 616, 'Der größte Baum weit und breit. Wer unter der Krone steht, hört die Blätter rechnen.'],
    ['aussichtskanzel', 'Aussichtskanzel', 6224, 1328, 'Tief unten rauscht der Bach. Wirf lieber nichts hinunter, es dauert sehr lange, bis es platscht.'],
    ['laternenraum', 'Laternenraum des Leuchtturms', 1264, 5720, 'Alle zwölf Sekunden wird es hier sehr hell. Am besten vorher blinzeln.'],
    ['gondel', 'Höchste Gondel im Riesenrad', 6152, 2776, 'Ganz oben bleibt die Zeit kurz stehen. Dann geht es wieder abwärts.'],
    ['windrad', 'Höchstes Windrad', 2560, 1864, 'Drei Flügel, drei gleich große Winkel. Und oben eine Plattform mit sehr viel Wind.'],
    ['anleger', 'Verlassener Anleger', 2096, 5600, 'Hier hat seit Jahren kein Schiff mehr angelegt. Nur der Nebel kommt pünktlich.'],
    ['felsentreppe', 'Felsentreppe mit Inschrift', 520, 960, 'In die unterste Stufe ist etwas geritzt: „Noch 143 Stufen“. In die oberste auch.'],
  ],
  [
    ['hoehle', 'Tropfsteinhöhle', 5312, 632, 'Tropf. Tropf. Tropf. In tausend Jahren wird das eine schöne Säule.', 'innen-wb-hoehle', 'Das Gitter vor der Höhle', 'Ein Gitter schützt die Höhle. Drei Aufgaben stehen auf der Tafel der Forscherin.', 'M05-GRO-02 M06-PROP-01 M05-INT-01'],
    ['brunnengang', 'Brunnengang', 3936, 2668, 'Ein Gang genau unter dem Wurzelplatz. Oben laufen Leute, unten läuft das Wasser.', 'innen-wb-rathaus-unten', 'Die Klappe hinter dem Rathaus', 'Eine schwere Klappe führt nach unten. Drei Aufgaben lösen die Riegel.', 'M05-GRO-01 M05-INT-03 M06-ALG-03'],
    ['wurzelkammer', 'Wurzelkammer', 4536, 612, 'Direkt unter der Alten Wurzel. Jeder Strang teilt sich, bis man nicht mehr mitzählen kann.', 'innen-wb-wurzelloch', 'Das Loch unter der Wurzel', 'Ein Wurzelgeflecht versperrt den Eingang. Mit jeder Aufgabe gibt es ein Stück nach.', 'M05-KOM-01 M05-INT-02 M06-FRAC-01'],
    ['bibliothekskeller', 'Bibliothekskeller', 4272, 2668, 'Hier stehen die Bücher, die niemand zurückgebracht hat. Bis jemand sie heimlich zurückbrachte.', 'innen-wb-bibliothek-unten', 'Das Bücherschloss', 'Drei Bücher müssen in der richtigen Reihenfolge gezogen werden. Drei Aufgaben zeigen, welche.', 'M06-ALG-01 M06-ALG-02 M05-GRO-04'],
    ['verlies', 'Burgverlies mit Wurzelwerk', 1704, 300, 'Die Wurzeln haben die Mauer aufgebrochen. Oder halten sie sie zusammen?', 'innen-wb-burg-palas-unten', 'Die Tür im Burgfelsen', 'Hinter der Burg ist eine Tür im Fels. Drei Aufgaben sind der Schlüssel.', 'M05-GEO-01 M05-WIN-02 M06-ALG-03'],
    ['kartenraum', 'Kartenraum im Vermessungsamt', 5576, 3212, 'Karten von Karten von Karten. Jede ist ein bisschen kleiner als die vorige.', 'innen-wb-vermessungsamt-unten', 'Der Kartenschrank', 'Der Kartenraum ist verschlossen. Drei Aufgaben führen zum richtigen Fach.', 'M05-GRO-04 M05-KOS-01 M06-GEO-03'],
    ['stollen', 'Stollen im Steinbruch', 6328, 780, 'Der Stollen führt weit in den Berg. Am Ende steht ein Stuhl. Niemand weiß, warum.', 'innen-wb-steinmetz-unten', 'Das Tor zum Stollen', 'Ein Bretterzaun versperrt den Stollen. Drei Aufgaben stehen mit Kreide darauf.', 'M06-GEO-06 M05-GRO-03 M05-GEO-03'],
    ['bootshaus', 'Bootshaus unter dem Strandbad', 3616, 4940, 'Drei alte Ruderboote und ein Rettungsring. Das vierte Boot sucht man noch.', 'innen-wb-strandbad-unten', 'Das Tor zum Bootshaus', 'Das Tor klemmt. Drei Aufgaben auf dem Schild erklären, wie man es öffnet.', 'M06-SYM-01 M05-GRO-05 M05-DAT-01'],
  ],
  [
    ['wurzelbrunnen', 'Brunnen am Wurzelplatz', 4096, 3176, 'Das Pflaster zeigt Jahresringe. Der Brunnen steht genau dort, wo der Baum am jüngsten war.'],
    ['zugbruecke', 'Zugbrücke', 1704, 900, 'Sie wurde zuletzt 1583 hochgezogen. Dann hat jemand die Kurbel verlegt.'],
    ['waldweiher', 'Weiher im Wurzelwald', 4688, 912, 'Ganz still. Nur die Kröten diskutieren über irgendetwas.'],
    ['schluchtbruecke', 'Schluchtbrücke', 5968, 1152, 'Schnurgerade führt sie über die Schlucht. Nach unten schauen auf eigene Gefahr.'],
    ['geisterbahn', 'Vor der Geisterbahn', 6608, 2456, 'Man hört Schreie von drinnen. Meistens ist es das Gespenst selbst.'],
    ['hafenbrunnen', 'Hafenbrunnen', 1744, 5184, 'Die Seeleute behaupten, er sei mit dem See verbunden. Die Möwen auch.'],
    ['badesteg', 'Badesteg', 4080, 5416, 'Genau in der Mitte des Stegs ist es am schönsten. Links Wasser, rechts Wasser.'],
    ['spielplatz', 'Waldspielplatz', 4544, 1480, 'Die Wippe ist nur bei gleichem Gewicht im Gleichgewicht. Oder mit etwas Abstand.'],
    ['holzlager', 'Holzstapel', 4096, 1000, 'Gestapelt wie eine Pyramide. Wer ganz unten einen Stamm herauszieht, sollte schnell sein.'],
    ['museum', 'Museumsvorplatz', 6288, 3480, 'Drinnen liegt ein Rechenbrett, das älter ist als die Stadt. Es braucht keine Batterie.'],
    ['endstation', 'Bahnhofsuhr', 7584, 3344, 'Sie geht zwei Minuten vor, damit niemand den Zug verpasst. Der Zug weiß das und kommt später.'],
    ['ruebenfeld', 'Rübenfeld am Feldweg', 1240, 2000, 'Die Reihen sind schnurgerade. Von hier hat man den besten Blick auf die Windräder.'],
  ],
);

const JE_WELT: Readonly<Record<FolgeWelt, readonly FolgeOrt[]>> = { termstadt: ORTE_TERMSTADT, achsenburg: ORTE_ACHSENBURG, wurzelburg: ORTE_WURZELBURG };
export const ORTE_FOLGEWELTEN: readonly FolgeOrt[] = Object.values(JE_WELT).flat();
const ids = (welt: FolgeWelt, kind: FolgeOrt['kind']): string[] => JE_WELT[welt].filter((o) => o.kind === kind).map((o) => o.id);
export const besondereOrte = (welt: FolgeWelt): string[] => ids(welt, 'besonderer_ort');
export const entdeckungen = (welt: FolgeWelt): string[] => ids(welt, 'entdeckung');
