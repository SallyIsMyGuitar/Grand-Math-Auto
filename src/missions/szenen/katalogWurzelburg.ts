// Szenen der Personen in Wurzelburg (NW-E1): Sachkontexte zu Familien der Jahrgangsstufen 7 bis 9 auf Niveau 1.
// Regeln wie in `katalog.ts`: Zahlen, Antwortform und Rechenweg kommen unverändert aus den Generatorfamilien; nur Sachtext,
// Dinge und Längeneinheit gehören zum Ort. Texte und Zusammenstellung sind vorläufig bis zur Abnahme durch den Game Director.

import type { MathTask } from '../../math/types';
import { rahmen } from './bausteine';
import type { Einkleider, Szene } from './einkleidung';
import { ersetzeEinheit } from './einkleidung';
import { satz } from './katalog';

const szene = (name: string, einkleider: Szene['einkleider']): Szene => ({ name, einkleider });

type Einheit = 'cm' | 'dm' | 'm';

/** Satz zum Ort vor der Aufgabe; Längen in der Einheit des Orts (Maßzahlen bleiben gleich). */
export const inEinheit =
  (einheit: Einheit, ...saetze: string[]): Einkleider =>
  (t, rand) =>
    t.difficulty === 1 ? { prompt: `${rand.pick(saetze)} ${ersetzeEinheit(t.prompt, einheit)}`, laengeneinheit: einheit } : null;

/** Tauscht den Anfang der Sachaufgabe gegen ein Ding des Orts; null, wenn die Aufgabe anders beginnt. */
const beginn = (t: MathTask, alt: string, neu: string): string | null => (t.prompt.startsWith(alt) ? neu + t.prompt.slice(alt.length) : null);

/** M09-KRE-01: „Ein Kreis hat den Radius …“ mit glaubhaftem Radius (`von` bis `bis`), eingekleidet als rundes Ding des Orts; die Kreisteile bekommen einen Satz zum Ort. */
export const rund =
  (ding: string, einheit: Einheit, teile: string, von = 2, bis = 15): Einkleider =>
  (t) => {
    if (t.difficulty !== 1) return null;
    if (t.variant === 'kreisteil') return { prompt: `${teile} ${t.prompt}` };
    const text = beginn(t, 'Ein Kreis hat den Radius', `${ding} hat den Radius`);
    const q = t.params['q'];
    return text === null || typeof q !== 'number' || q < von || q > bis ? null : { prompt: ersetzeEinheit(text, einheit), laengeneinheit: einheit };
  };

/** M09-KRE-02: gleich große Sektoren an einem runden Ding des Orts; Anteile mit einem Satz zum Ort. */
export const sektoren =
  (ding: string, anteil: string): Einkleider =>
  (t) => {
    if (t.difficulty !== 1) return null;
    if (t.variant === 'anteil-am-kreis') return { prompt: `${anteil} ${t.prompt.replace('Ein Kreissektor hat', 'Der zugehörige Kreissektor hat')}` };
    const text = beginn(t, 'Ein Kreis ist', `${ding} ist`);
    return text === null ? null : { prompt: text };
  };

/** M09-RAU-01: Quader als Ding des Orts mit glaubhaften Maßen (`laenge`, `hoehe` als Höchstwerte); `besitz` ist das Fürwort zum Ding („seiner“ oder „ihrer“ Grundfläche). */
const quader =
  (ding: string, besitz: 'seiner' | 'ihrer', einheit: Einheit, laenge = 30, hoehe = 12): Einkleider =>
  (t) => {
    const [a, b, h] = [Number(t.params['a']), Number(t.params['b']), Number(t.params['h'])];
    if (a > laenge || b > laenge || h > hoehe) return null;
    const text = t.difficulty === 1 ? beginn(t, 'Ein Quader', ding) : null;
    return text === null ? null : { prompt: ersetzeEinheit(text.replace('seiner Grundfläche', `${besitz} Grundfläche`), einheit), laengeneinheit: einheit };
  };

/** M09-PYT-01: Dreieck aus Dingen des Orts, Längen in der Einheit des Orts. */
export const dreieck =
  (einheit: Einheit, ...saetze: string[]): Einkleider =>
  (t, rand) =>
    inEinheit(einheit, ...saetze)({ ...t, prompt: t.prompt.replace('In einem Dreieck ABC', 'In diesem Dreieck ABC') }, rand);

/** M07-PRO-01: Preisänderung einer Ware des Orts mit passendem Preis. */
const ware =
  (waren: readonly (readonly [name: string, min: number, max: number])[]): Einkleider =>
  (t, rand) => {
    const g = t.params['g'];
    if (t.difficulty !== 1 || typeof g !== 'number') return null;
    const passend = waren.filter(([, min, max]) => g >= min && g <= max);
    if (passend.length === 0) return null;
    const text = beginn(t, `${String(t.params['name'])} kostet`, `${rand.pick(passend)[0]} kostet`);
    return text === null ? null : { prompt: text };
  };

/** M07-IND-01: Satz zum Ort; in den Auswahltexten Stifte statt Hefte (Wort des neutralen Generatorkontexts). */
const zuordnungen =
  (...saetze: string[]): Einkleider =>
  (t, rand) =>
    t.difficulty === 1 ? { prompt: `${rand.pick(saetze)} ${t.prompt}`, ersetzen: [['Hefte', 'Stifte']] } : null;

/** Nur Aufgaben, deren Text `teil` enthält, mit einem Satz zum Ort davor. */
const nurMit =
  (teil: string, einleitung: string): Einkleider =>
  (t) =>
    t.difficulty === 1 && t.prompt.includes(teil) ? { prompt: `${einleitung} ${t.prompt}` } : null;

export const SZENEN_WURZELBURG: Readonly<Record<string, Szene>> = {
  'wb-rittersaal': szene('Rittersaal der Wurzelburg', {
    'M09-PYT-01': dreieck('dm', 'Pfosten, Balken und Strebe im Rittersaal bilden ein Dreieck.', 'Herr Zugbrücke stützt einen Balken mit einer schrägen Strebe.'),
    'M09-RAU-01': quader('Eine Truhe in Quaderform', 'ihrer', 'dm', 16, 10),
  }),
  'wb-verlies': szene('Burgverlies', {
    'M09-LGS-01': satz('Zwei Gleichungen sind in die Kerkerwand geritzt.', 'Zum Zahlenschloss im Verlies gehören zwei Gleichungen.'),
    'M08-GLE-01': satz('Neben der Kette steht eine Gleichung an der Wand.', 'Die Lösung dieser Gleichung öffnet ein Schloss von Frau Riegel.'),
  }),
  'wb-torwache': szene('Torwache', {
    'M08-DAT-01': nurMit('Besucherinnen und Besucher einer Burg', 'Herr Hellebarde hat am Burgtor mitgezählt.'),
    'M09-WKT-01': satz('In der ruhigen Mittagsstunde denkt Herr Hellebarde über Zufallsversuche nach.', 'Die Torwache vertreibt sich die Zeit mit einem Glücksspiel ohne Einsatz.'),
  }),
  'wb-foersterei': szene('Försterei', {
    'M09-KRE-01': rund('Eine runde Baumscheibe', 'cm', 'Herr Farn zeichnet eine runde Baumscheibe auf.', 10, 40),
    'M09-VEK-01': satz('Auf der Waldkarte führt ein Pfeil von Baum A zu Baum B.', 'Herr Farn beschreibt den Weg zwischen zwei Bäumen mit einem Vektor.'),
  }),
  'wb-hoehle': szene('Tropfsteinhöhle', {
    'M07-ZEH-02': satz('Tropfsteine wachsen winzig langsam, deshalb rechnet Frau Sinter mit sehr kleinen und sehr großen Zahlen.', 'Im Forschungsbuch von Frau Sinter stehen Messwerte mit Zehnerpotenzen.'),
    'M09-WUR-01': satz('Durch die Höhlendecke wachsen Wurzeln. Frau Sinter hat an jede eine Zahl gehängt.', 'Auf der Tafel der Forscherin steht eine Quadratwurzel.'),
  }),
  'wb-saegewerk': szene('Holzlager', {
    'M09-PYT-01': dreieck('dm', 'Herr Span sägt aus Brettern einen dreieckigen Rahmen.', 'Ein Regal im Holzlager bekommt eine schräge Strebe.'),
    'M07-WIN-02': satz('Herr Span stellt die Säge auf den richtigen Winkel ein.', 'Aus dem Brett wird ein Vieleck gesägt. Ein Winkel fehlt noch.'),
  }),
  'wb-wurzelkammer': szene('Wurzelkammer', {
    'M09-WUR-02': satz('Zwei Wurzelstränge wachsen hier zu einem zusammen.', 'Herr Maulwurf hat an zwei Wurzelstränge Zahlen geschrieben.'),
    'M08-POT-01': satz('Jeder Strang teilt sich immer wieder, deshalb rechnet Herr Maulwurf mit Potenzen.', 'An der Wand der Kammer steht ein Term mit Potenzen.'),
  }),
  'wb-steinbruch': szene('Steinbruch', {
    'M09-RAU-01': quader('Ein quaderförmiger Granitblock', 'seiner', 'dm'),
    'M09-STR-02': inEinheit('m', 'Frau Granit vermisst die Abbruchkante mit zwei Seilen und zeichnet eine Skizze.', 'Die Skizze zeigt zwei Messlinien im Steinbruch.'),
  }),
  'wb-kran': szene('Kran', {
    'M07-IND-01': zuordnungen('Je weiter außen die Last am Ausleger hängt, desto kleiner muss sie sein. Herr Haken kennt solche Zusammenhänge.', 'Herr Haken prüft eine Tabelle am Kran.'),
    'M09-PYT-01': dreieck('m', 'Mast, Ausleger und Halteseil des Krans bilden ein Dreieck.'),
  }),
  'wb-steinmetz': szene('Steinmetz', {
    'M09-RAU-01': quader('Eine Steinbank in Quaderform', 'ihrer', 'dm', 24, 6),
    'M09-FLA-01': satz('Frau Kante überträgt ein Muster vergrößert oder verkleinert auf eine Steinplatte.', 'Die Vorlage für das Wappen bekommt eine neue Größe.'),
  }),
  'wb-umspannwerk': szene('Umspannwerk', {
    'M07-ZEH-01': satz('Auf den Anzeigen im Umspannwerk stehen Einheiten mit Vorsilben.', 'Frau Volt rechnet Messwerte in andere Einheiten um.'),
    'M09-KRE-01': rund('Der Kreis, den die Flügelspitze eines Windrads beschreibt,', 'm', 'Die Flügelspitzen eines Windrads bewegen sich auf einem Kreis.', 20, 40),
  }),
  'wb-rathaus': szene('Rathaus der Waldstadt', {
    'M08-DAT-01': rahmen({ 'tafel-ergaenzen': ['Herr Moos ergänzt eine Statistik für den Stadtrat.', 'In einer Akte im Rathaus ist eine Zahl verwischt.'] }),
    'M09-LIN-01': satz('Herr Moos stellt gleichmäßige Entwicklungen in der Stadt als Geraden dar.', 'In der Akte zur Stadtkasse liegt eine lineare Funktion.'),
  }),
  'wb-brunnengang': szene('Brunnengang', {
    'M09-KRE-01': rund('Ein runder Brunnenschacht', 'dm', 'Von oben sieht der Brunnen aus wie ein Kreis.', 5, 25),
    'M09-KRE-02': sektoren('Der runde Brunnendeckel', 'Frau Tiefe färbt ein Stück des runden Brunnendeckels.'),
  }),
  'wb-bibliothek': szene('Bibliothek', {
    'M09-ZAH-01': satz('Frau Rinde sortiert Zahlen wie Bücher: jede ins kleinste passende Fach.', 'Auf einem Buchrücken steht eine Zahl.'),
    'M08-ALG-01': satz('In einem alten Rechenbuch steht ein langer Term.', 'Ein Lesezeichen zeigt auf eine angefangene Rechnung.'),
  }),
  'wb-geheime-formel': szene('Bibliothekskeller', {
    'M08-BIN-02': satz('Im ältesten Buch steht die geheime Formel. Herr Staub wendet sie auf einen Term an.', 'Auf einer vergilbten Seite fehlt das Ergebnis.'),
    'M09-WUR-02': satz('Die ältesten Bücher haben Wurzeln geschlagen, auch in den Rechnungen.', 'Herr Staub hat eine Rechnung mit zwei Wurzeln gefunden.'),
  }),
  'wb-cafe': szene('Café Wurzelwerk', {
    'M09-KRE-02': sektoren('Ein runder Karottenkuchen', 'Ein Stück Karottenkuchen sieht von oben aus wie ein Kreissektor.'),
    'M08-BRG-01': satz('Beim Kuchenteilen rechnet Frau Möhre mit Brüchen, in denen eine Variable steht.', 'Auf dem Rezeptblock im Café steht eine Variable im Nenner.'),
  }),
  'wb-baeckerei': szene('Bäckerei', {
    'M07-IND-01': zuordnungen('Doppelt so viele Hände in der Backstube, halbe Zeit: Frau Kruste kennt solche Zusammenhänge.', 'In der Backstube hängt ein Plan mit Zuordnungen.'),
    'M09-KRE-01': rund('Ein rundes Gebäckstück', 'cm', 'Frau Kruste zeichnet ein Muster auf ein rundes Gebäckstück.', 4, 20),
  }),
  'wb-kirche': szene('Kirche', {
    'M07-IND-01': zuordnungen('Halbe Pfeifenlänge, doppelte Tonhöhe: Herr Pfeife untersucht Zuordnungen.', 'Herr Pfeife hat eine Tabelle zu seinen Orgelpfeifen angelegt.'),
    'M09-STR-02': inEinheit('m', 'Zwei Balken im Kirchendach verlaufen parallel. Herr Pfeife hat eine Skizze gemacht.'),
  }),
  'wb-gasthaus': szene('Gasthaus Zur Alten Wurzel', {
    'M08-HFK-01': satz('Neben der Kegelbahn im Gasthaus hängt eine Zählliste.', 'Zwischen zwei Kegelrunden wertet jemand am Stammtisch einen Zufallsversuch aus.'),
    'M09-WKT-01': satz('Am Stammtisch wird über Zufallsversuche gerätselt.', 'Vor der nächsten Kegelrunde stellt Herr Zapfen eine Knobelfrage.'),
  }),
  'wb-eisdiele': szene('Eisdiele', {
    'M09-KRE-01': rund('Ein rundes Tablett in der Eisdiele', 'cm', 'Von oben sieht ein Eisbecher aus wie ein Kreis.', 10, 25),
    'M08-HFK-01': satz('Auf dem Tresen der Eisdiele liegt eine Zählliste.', 'In der Warteschlange vor der Eisdiele wird ein Zufallsversuch ausgewertet.'),
  }),
  'wb-riesenrad': szene('Riesenrad', {
    'M09-KRE-02': sektoren('Die Kreisfläche des Riesenrads', 'Herr Nabe streicht einen Teil des Riesenrads neu.'),
    'M09-KRE-01': rund('Der Kreis, auf dem eine Gondel fährt,', 'm', 'Herr Nabe erklärt sein Riesenrad mit einer Kreiszeichnung.', 8, 30),
  }),
  'wb-losbude': szene('Losbude', {
    'M09-WKT-02': satz('An der Losbude hängt aus, wie gut die Chancen stehen.', 'Herr Glückspilz prüft seine Gewinnchancen.'),
    'M08-HFK-01': satz('An der Losbude liegt eine Strichliste.', 'Zwischen den Losen steckt eine Auswertung.'),
  }),
  'wb-geisterbahn': szene('Geisterbahn', {
    'M09-LIN-02': satz('Frau Schauder beschreibt die Schienen im Dunkeln mit Geradengleichungen.', 'Auf dem Gleisplan der Geisterbahn sind Geraden eingezeichnet.'),
    'M07-WIN-01': satz('Zwei Schienen g und h werden von einer dritten gekreuzt.', 'Der Gleisplan zeigt zwei Schienen und ein kreuzendes Gleis.'),
  }),
  'wb-mandeln': szene('Mandelstand', {
    'M07-PRO-01': ware([['Ein Sack Mandeln', 40, 120], ['Ein Kupferkessel', 100, 400], ['Eine neue Waage für den Mandelstand', 60, 240], ['Eine Röstmaschine', 400, 800]]),
    'M09-KRE-02': sektoren('Der runde Boden des Kupferkessels', 'Von oben ist der Kupferkessel ein Kreis. Ein Teil davon ist mit Mandeln bedeckt.'),
  }),
  'wb-hof': szene('Hof Knollinger', {
    'M09-FLA-01': satz('Frau Knollinger zeichnet ihr Rübenbeet in einem anderen Maßstab.', 'Der Plan des Kräutergartens wird vergrößert oder verkleinert.'),
    'M07-DET-01': satz('Ein dreieckiges Feld ist auf dem Lageplan durch Vektoren festgelegt. Dafür braucht Frau Knollinger Determinanten.'),
  }),
  'wb-scheune': szene('Scheune', {
    'M09-PYT-01': dreieck('dm', 'Der Giebel der Scheune bekommt eine neue Strebe.', 'Herr Garbe nagelt drei Latten zu einem Dreieck zusammen.'),
    'M07-WIN-02': satz('Herr Garbe misst Winkel am schiefen Scheunendach.', 'An der Scheunenwand fehlt auf der Bauskizze eine Winkelangabe.'),
  }),
  'wb-leuchtturm': szene('Leuchtturm', {
    'M09-STR-02': inEinheit('m', 'Frau Blink peilt vom Leuchtturm aus und zeichnet eine Skizze.', 'Zwei Peillinien kreuzen den Steg und das Ufer.'),
    'M07-WIN-01': satz('Zwei Uferlinien g und h werden von einem Lichtstrahl gekreuzt.', 'Der Lichtstrahl des Leuchtturms trifft zwei Stege g und h.'),
  }),
  'wb-hafenkontor': szene('Hafenkontor', {
    'M09-LGS-01': satz('Herr Frachtbrief rechnet mit zwei Unbekannten auf einmal.', 'Zwischen zwei Frachtbriefen liegt ein Zettel mit einem Gleichungssystem.'),
    'M07-PRO-01': ware([['Der Transport einer Kiste', 40, 120], ['Der Transport einer Palette', 100, 300], ['Die Fracht für einen Container', 400, 800]]),
  }),
  'wb-fischhalle': szene('Fischhalle', {
    'M07-IND-01': zuordnungen('Mehr Leute am Band, weniger Zeit pro Lieferung: Frau Forelle plant die Schicht.', 'An der Kühltheke hängt eine Übersicht mit Zuordnungen.'),
    'M09-RAU-01': quader('Eine quaderförmige Fischkiste', 'ihrer', 'dm', 12, 6),
  }),
  'wb-bootsbau': szene('Bootsbau', {
    'M09-STR-01': satz('Herr Kiel überträgt ein Bootsmodell in eine andere Größe.', 'Der Bauplan des Boots wird maßstäblich verändert.'),
    'M09-PYT-01': dreieck('dm', 'Mast, Deck und Drahtseil bilden ein Dreieck.', 'Herr Kiel schneidet ein dreieckiges Segel zu.'),
  }),
  'wb-strandbad': szene('Strandbad', {
    'M07-DAT-01': nurMit('Mittagstemperaturen', 'Frau Bahn wertet ihr Wettertagebuch aus.'),
    'M09-KRE-01': rund('Der runde Bereich für Kinder im Wasser', 'm', 'Der Bereich für Kinder im Wasser ist kreisrund.', 4, 20),
  }),
  'wb-bootsverleih': szene('Bootsverleih', {
    'M08-FKT-01': satz('Frau Paddel untersucht Zuordnungen, bevor sie eine neue Preistafel schreibt.', 'Auf der Rückseite der Preistafel steht eine Rechnung.'),
    'M09-LIN-01': satz('Frau Paddel stellt Zusammenhänge gern als Geraden dar.', 'Neben der Preistafel hängt ein Blatt mit einer linearen Funktion.'),
  }),
  'wb-sprungturm': szene('Sprungturm', {
    'M08-EXT-01': satz('Herr Köpper sucht höchste und tiefste Punkte mit quadratischen Termen.', 'Im Trainingsheft steht ein quadratischer Term.'),
    'M09-PYT-02': inEinheit('m', 'Turm, Beckenrand und Sichtlinie bilden ein rechtwinkliges Dreieck.', 'Herr Köpper skizziert die Entfernungen am Sprungbecken.'),
  }),
  'wb-strandkiosk': szene('Strandkiosk', {
    'M09-LGS-02': satz('Auf der Rückseite eines Kassenzettels steht ein Gleichungssystem.', 'Zwischen zwei Portionen Pommes übt Herr Pommes Gleichungssysteme.'),
    'M07-PRO-01': ware([['Ein Sonnenschirm', 40, 120], ['Ein Schlauchboot', 80, 300], ['Ein Stehpaddelbrett', 300, 800]]),
  }),
  'wb-waldschule': szene('Waldschule', {
    'M09-WUR-01': satz('An der Tafel der Waldschule steht eine Quadratwurzel.', 'Frau Kastanie fragt Wurzeln ab, diesmal keine von Bäumen.'),
    'M08-BIN-01': satz('Im Schulheft steht ein Term.', 'Frau Kastanie schreibt einen Term an die Tafel.'),
  }),
  'wb-bahnhof': szene('Bahnhof', {
    'M09-LIN-01': satz('Im Bildfahrplan ist jeder Zug eine Gerade.', 'Frau Weiche liest Fahrpläne als Geraden.'),
    'M07-IND-01': zuordnungen('Doppelte Geschwindigkeit, halbe Fahrzeit: Frau Weiche untersucht Zuordnungen.', 'Am Schalter hängt eine Übersicht mit Zuordnungen.'),
  }),
  'wb-vermessungsamt': szene('Vermessungsamt', {
    'M09-VEK-01': satz('Im Stadtplan führt ein Pfeil vom Messpunkt A zum Messpunkt B.', 'Frau Lot beschreibt eine Messstrecke mit einem Vektor.'),
    'M09-STR-02': inEinheit('m', 'Frau Lot bestimmt eine Strecke, die sie nicht direkt messen kann.', 'Die Messskizze zeigt zwei parallele Strecken.'),
  }),
  'wb-glaserei': szene('Glaserei', {
    'M08-VIE-01': satz('Herr Splitter sortiert Glasscheiben nach ihrer Form.', 'Eine viereckige Scheibe wird für das Fenster beschrieben.'),
    'M09-PYT-01': dreieck('dm', 'Herr Splitter schneidet eine dreieckige Scheibe zu.', 'In der Glaserei liegt ein dreieckiger Fensterrahmen.'),
  }),
  'wb-supermarkt': szene('Supermarkt', {
    'M07-PRO-01': ware([['Ein Mixer', 40, 160], ['Eine Kaffeemaschine', 80, 300], ['Ein Kühlschrank', 300, 800]]),
    'M09-WKT-02': satz('Zum Jubiläum gibt es im Supermarkt ein Gewinnspiel.', 'Neben der Kasse steht ein Gewinnspiel.'),
  }),
  'wb-postamt': szene('Post', {
    'M09-VEK-01': satz('Die Postdrohne fliegt geradeaus vom Punkt A zum Punkt B.', 'Herr Marke zeichnet einen Zustellweg als Vektor.'),
    'M09-RAU-01': quader('Ein quaderförmiges Paket', 'seiner', 'cm'),
  }),
  'wb-museum': szene('Museum', {
    'M09-ZAH-01': satz('In der Vitrine hat jede Zahlenmenge ihr eigenes Fach.', 'Auf einem alten Rechenstein steht eine Zahl.'),
    'M09-WUR-01': satz('Auf einer Tontafel ist eine Quadratwurzel zu erkennen.', 'Schon früher wurden Wurzeln berechnet, ganz ohne Taschenrechner.'),
  }),
  'wb-kartenraum': szene('Kartenraum im Vermessungsamt', {
    'M09-FLA-01': satz('Frau Legende zeichnet einen See auf einer Karte in anderer Größe.', 'Ein Waldstück wird für eine neue Karte vergrößert oder verkleinert.'),
    'M09-STR-01': satz('Frau Legende vergrößert und verkleinert Karten.', 'Eine alte Karte wird in neuer Größe gezeichnet.'),
  }),
  'wb-stollen': szene('Stollen im Steinbruch', {
    'M07-IND-01': zuordnungen('Größere Loren, weniger Fahrten: Herr Grubenlicht plant den Tag.', 'Im Stollen hängt eine Tafel mit Zuordnungen.'),
    'M09-PYT-01': dreieck('dm', 'Ein schräger Balken stützt die Stollenwand.', 'Boden, Pfosten und Stütze bilden im Stollen ein Dreieck.'),
  }),
  'wb-bootshaus': szene('Bootshaus unter dem Strandbad', {
    'M09-LIN-02': satz('Frau Dolle legt die Ruder ab und beschreibt ihre Lage mit Geraden.', 'Zwei Riemen liegen im Bootshaus. Auf der Skizze sind sie Geraden.'),
    'M08-GER-01': satz('Auf der Skizze im Bootshaus ist ein Ruder eine Gerade.', 'Die Rampe ins Wasser fällt gleichmäßig ab. Frau Dolle rechnet mit Geraden.'),
  }),
};
