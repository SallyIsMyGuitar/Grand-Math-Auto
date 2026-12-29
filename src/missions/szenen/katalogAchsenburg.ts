// Szenen der Personen in Achsenburg (NA-E6): Jede Person behält eine Familie der Jahrgangsstufen 5/6 samt ihrer Einkleidung
// aus `katalog.ts` bzw. `katalogWelten.ts` und stellt dazu Aufgaben einer Familie der Jahrgangsstufe 7 oder 8.
// Zahlen, Antwortform und Rechenweg kommen unverändert aus den Generatorfamilien; nur der Sachtext gehört zum Ort.
// Texte und Zusammenstellung sind vorläufig bis zur Abnahme durch den Game Director.

import type { GeneratorId } from '../../math/types';
import type { Einkleider, Szene } from './einkleidung';
import { satz, SZENEN as SZENEN_BASIS } from './katalog';
import { SZENEN_WELTEN } from './katalogWelten';
import { inEinheit } from './katalogWurzelburg';

/** Bisherige Szene mit nur einer ihrer Familien (`behalten`), ergänzt um die neue Familie. */
export function mit(bisher: string, name: string, behalten: GeneratorId, neu: Szene['einkleider']): Szene {
  const einkleider = (SZENEN_WELTEN[bisher] ?? SZENEN_BASIS[bisher])?.einkleider[behalten];
  if (einkleider === undefined) throw new Error(`Szene ${bisher} kleidet ${behalten} nicht ein`);
  return { name, einkleider: { [behalten]: einkleider, ...neu } };
}

/** M07-PRO-01: Preisänderung einer Ware des Orts mit passendem Preis. */
export const ware =
  (...waren: readonly (readonly [name: string, min: number, max: number])[]): Einkleider =>
  (t, rand) => {
    const g = t.params['g'];
    const alt = `${String(t.params['name'])} kostet`;
    if (t.difficulty !== 1 || typeof g !== 'number' || !t.prompt.startsWith(alt)) return null;
    const passend = waren.filter(([, min, max]) => g >= min && g <= max);
    return passend.length === 0 ? null : { prompt: `${rand.pick(passend)[0]} kostet${t.prompt.slice(alt.length)}` };
  };

/** M07-IND-01: Satz zum Ort; in den Auswahltexten Stifte statt Hefte (Wort des neutralen Generatorkontexts). */
export const zuordnungen =
  (...saetze: string[]): Einkleider =>
  (t, rand) =>
    t.difficulty === 1 ? { prompt: `${rand.pick(saetze)} ${t.prompt}`, ersetzen: [['Hefte', 'Stifte']] } : null;

export const SZENEN_ACHSENBURG: Readonly<Record<string, Szene>> = {
  'ab-rathaus': mit('rathaus', 'Rathaus', 'M05-INT-01', { 'M08-DAT-01': satz('Auf dem Schreibtisch von Frau Null liegt eine Statistik für den Stadtrat.', 'Frau Null prüft vor ihrer Rede noch eine Auswertung.') }),
  'ab-kaufhaus': mit('supermarkt', 'Kaufhaus', 'M06-PROP-03', { 'M07-PRO-01': ware(['Ein Wintermantel', 60, 200], ['Ein Koffer', 40, 160], ['Ein Teppich', 100, 500], ['Ein Kleiderschrank', 200, 800]) }),
  'ab-cafe': mit('eisdiele', 'Zum Steigungsdreieck', 'M06-FRAC-02', { 'M08-GER-01': satz('Herr Hang hat eine Gerade auf eine Serviette gezeichnet.', 'Auf der Speisekarte vom Steigungsdreieck steht ein Rätsel zu Geraden.') }),
  'ab-baeckerei': mit('baeckerei', 'Bäckerei', 'M06-FRAC-02', { 'M07-IND-01': zuordnungen('Doppelt so viele Hände in der Backstube, halbe Zeit: Herr Laib kennt solche Zusammenhänge.', 'In der Backstube hängt ein Plan mit Zuordnungen.') }),
  'ab-kirche': mit('kirche', 'Kirche', 'M05-GRO-04', { 'M08-RAU-01': satz('Frau Kerz zeichnet den Sockel des Taufbeckens im Schrägbild.', 'Im Kirchenarchiv liegt ein Schrägbild vom Turm.') }),
  'ab-bibliothek': mit('bibliothek', 'Bibliothek', 'M06-ALG-01', { 'M07-VEK-02': satz('Herr Band findet jedes Buch über seine Koordinaten.', 'Auf dem Regalplan der Bibliothek liegt ein Gitternetz.') }),
  'ab-apotheke': mit('apotheke', 'Apotheke', 'M05-GRO-02', { 'M07-ZEH-01': satz('In der Apotheke geht es um winzige Mengen, da helfen Vorsilben.', 'Frau Milli erklärt die Vorsilben auf ihren Etiketten.') }),
  'ab-buchladen': mit('laden', 'Buchladen', 'M05-GRO-05', { 'M07-PRO-01': ware(['Ein Lexikon', 40, 160], ['Ein großer Bildband', 40, 120], ['Ein Bücherregal', 100, 400], ['Ein Lesesessel', 200, 800]) }),
  'ab-bahnhof': mit('busdepot', 'Bahnhof', 'M05-DAT-03', { 'M08-FKT-01': satz('Zu jeder Abfahrtszeit gehört genau ein Zug. Frau Gleis kennt sich deshalb mit Funktionen aus.', 'Neben dem Fahrplan hängt eine Knobelaufgabe zu Funktionen.') }),
  'ab-gueterbahnhof': mit('lager', 'Güterbahnhof', 'M06-GEO-06', { 'M08-RAU-01': satz('Herr Waggon zeichnet seine Kisten im Schrägbild.', 'Auf dem Ladeplan ist eine Kiste im Schrägbild zu sehen.') }),
  'ab-bank': mit('bank', 'Bank', 'M05-INT-01', { 'M07-ZIN-01': satz('Frau Konto erklärt am Schalter, wie Zinsen entstehen.', 'In der Bank liegt ein Beispiel zum Sparen aus.') }),
  'ab-hotel': mit('hotel', 'Hotel Nullstelle', 'M05-KOM-01', { 'M08-FKT-01': satz('Zu jedem Gast gehört genau ein Zimmer. So merkt sich Herr Schlüssel, was eine Funktion ist.', 'An der Rezeption liegt ein Rätsel zu Funktionen.') }),
  'ab-rittersaal': mit('rittersaal', 'Burg Achsenburg', 'M05-GEO-03', { 'M08-DRE-01': inEinheit('m', 'Die Balken im Dach der Burg bilden Dreiecke.', 'Frau Zinne untersucht einen dreieckigen Giebel.') }),
  'ab-verlies': mit('verlies', 'Burgverlies', 'M06-ALG-01', { 'M08-POT-01': satz('In die Mauer des Verlieses ist ein Term mit Potenzen geritzt.', 'Herr Meißel legt eine alte Rechnung im Stein frei.') }),
  'ab-seilbahn': mit('seilbahn', 'Standseilbahn', 'M05-DAT-03', { 'M08-GER-01': satz('Die Bahn hat überall dieselbe Steigung, wie eine Gerade.', 'Herr Seil zeichnet den Hang als Gerade.') }),
  'ab-fernrohr': mit('sterne', 'Fernrohr', 'M05-GRO-04', { 'M08-EXT-01': satz('Jeder Stern hat auf seiner Bahn einen höchsten Punkt, manche Terme auch.', 'Frau Linse sucht den Extremwert eines Terms.') }),
  'ab-winzerhof': mit('bauernhof', 'Winzerhof', 'M05-GEO-01', { 'M08-ALG-01': satz('Trauben zu Trauben, Blätter zu Blättern: Frau Rebe sortiert auch Terme.', 'Im Weinbaukalender steht ein langer Term.') }),
  'ab-weinkeller': mit('getraenkemarkt', 'Weinkeller', 'M06-PROP-02', { 'M07-ALG-04': satz('Auf einem Fass steht eine Gleichung mit einem Bruch oder einer Dezimalzahl.', 'Herr Fass hat eine Gleichung an die Kellertür geschrieben.') }),
  'ab-kelter': mit('kelter', 'Alte Weinpresse', 'M05-GRO-05', { 'M07-IND-01': zuordnungen('Mehr Leute an der Kurbel, weniger Zeit: Herr Balken kennt solche Zusammenhänge.', 'Neben der alten Presse hängt eine Tafel mit Zuordnungen.') }),
  'ab-losbude': mit('losbude', 'Losbude', 'M05-KOM-01', { 'M08-HFK-01': satz('Frau Niete führt genau Buch.', 'An der Losbude liegt eine Strichliste.') }),
  'ab-spiegel': mit('spiegel', 'Spiegelkabinett', 'M06-SYM-01', { 'M08-VIE-01': satz('Im Zerrspiegel sieht jedes Viereck anders aus, deshalb zählen die Eigenschaften.', 'Herr Reflex beschreibt die Form eines Spiegels.') }),
  'ab-dosenwerfen': mit('dosenwerfen', 'Dosenwerfen', 'M05-INT-03', { 'M08-HFK-01': satz('In der Pause wertet Herr Scheppert einen Zufallsversuch aus.', 'An der Budenwand hängt eine Zählliste.') }),
  'ab-zuckerwatte': mit('zuckerwatte', 'Zuckerwatte', 'M06-FRAC-01', { 'M07-PRO-01': ware(['Eine Zuckerwattemaschine', 100, 800], ['Eine Lichterkette für die Bude', 40, 140], ['Ein neues Schild für die Bude', 60, 300]) }),
  'ab-messe-staende': mit('messe-staende', 'Messehalle I', 'M05-GEO-02', { 'M08-BIN-01': satz('Frau Stand beschreibt die Flächen der Messestände mit Termen.', 'Auf dem Hallenplan steht statt einer Zahl ein Term.') }),
  'ab-messe-kabel': mit('messe-kabel', 'Messehalle II', 'M05-GEO-01', { 'M08-GLE-01': satz('Links und rechts muss dasselbe herauskommen. Das gilt beim Bühnenbau und bei Gleichungen.', 'Auf dem Werkzeugkoffer von Frau Traverse klebt eine Gleichung.') }),
  'ab-messe-zahlen': mit('messe-zahlen', 'Messehalle III', 'M05-DAT-02', { 'M08-DAT-01': satz('Herr Balkendia wertet eine Zählung aus.', 'Am Stand für Statistik hängt eine neue Auswertung.') }),
  'ab-schule': mit('schule', 'Schulzentrum', 'M05-GEO-02', { 'M08-BIN-02': satz('An der Tafel steht noch eine Aufgabe aus der letzten Stunde.', 'Herr Kreide findet beim Kehren einen Zettel mit einer binomischen Formel.') }),
  'ab-druckerei': mit('druckerei', 'Druckerei', 'M05-GRO-04', { 'M07-VEK-02': satz('Frau Raster verschiebt ein Motiv auf dem Plakat.', 'Auf der Druckvorlage liegt ein Gitternetz.') }),
  'ab-wasserturm': mit('wasserturm', 'Wasserturm', 'M05-DAT-03', { 'M08-GLE-01': satz('Zwischen den Pegelständen im Dienstbuch steht eine Gleichung.', 'Herr Pegel vertreibt sich die Zeit auf der Treppe mit Gleichungen.') }),
  'ab-kieswerk': mit('kieswerk', 'Kieswerk', 'M05-GRO-03', { 'M07-IND-01': zuordnungen('Größere Lkw, weniger Fahrten: Frau Schotter kennt solche Zusammenhänge.', 'In der Fahrerkabine klebt ein Zettel mit Zuordnungen.') }),
  'ab-foerderband': mit('foerderband', 'Förderturm', 'M05-GRO-05', { 'M08-GER-01': satz('Das Förderband steigt gleichmäßig an, wie eine Gerade.', 'Auf dem Bauplan ist das Förderband als Gerade eingezeichnet.') }),
  'ab-gaertnerei': mit('gaertnerei', 'Gärtnerei', 'M06-FRAC-02', { 'M07-DET-01': satz('Herr Setzling legt dreieckige Beete auf dem Gartenplan mit Vektoren fest. Dafür braucht er Determinanten.') }),
  'ab-buehne': mit('buehne', 'Bühne', 'M05-KOM-01', { 'M07-VEK-01': satz('Auf dem Bühnenplan zeigt ein Pfeil, wohin der Drache läuft.', 'Frau Vorhang beschreibt jeden Gang auf der Bühne mit einem Vektor.') }),
  'ab-parkcafe': mit('eisdiele', 'Parkcafé', 'M05-GRO-05', { 'M08-ALG-01': satz('Kakao zu Kakao, Schorle zu Schorle: So fasst Herr Tablett auch Terme zusammen.', 'Auf dem Bestellblock steht ein Term.') }),
  'ab-sportheim': mit('vereinsheim', 'Sportheim', 'M05-INT-01', { 'M08-EXT-01': satz('Jeder hohe Ball hat einen höchsten Punkt. Frau Eckfahne sucht solche Punkte auch bei Termen.', 'An der Taktiktafel steht ein quadratischer Term.') }),
  'ab-fliesen': mit('fliesen', 'Fliesenhandel', 'M06-GEO-04', { 'M08-VIE-01': satz('Herr Fuge sortiert Fliesen nach ihrer Form.', 'Eine Kundin beschreibt am Telefon eine Fliese.') }),
  'ab-baumarkt': mit('baumarkt', 'Baumarkt', 'M06-GEO-05', { 'M08-DRE-02': inEinheit('dm', 'Frau Schraubzwinge baut einen dreieckigen Rahmen aus Latten.', 'Für ein Dreieck aus Holz fehlt auf dem Bauplan noch etwas.') }),
  'ab-uhrwerk': mit('uhrwerk', 'Uhrwerk im Rathausturm', 'M05-WIN-01', { 'M07-IND-01': zuordnungen('Halb so viele Zähne, doppelt so viele Umdrehungen: Frau Unruh kennt solche Zusammenhänge.', 'Zwischen den Zahnrädern hängt eine Tafel mit Zuordnungen.') }),
  'ab-mosaik': mit('fliesen', 'Fliesenmosaik-Hof', 'M06-SYM-01', { 'M07-WIN-02': satz('Frau Splitt schneidet eine Fliese zu und braucht noch einen Winkel.', 'Im Mosaik fehlt ein Stück. Sein Winkel lässt sich berechnen.') }),
  'ab-requisiten': mit('requisiten', 'Requisitenkeller', 'M05-KOM-01', { 'M07-PRO-01': ware(['Ein Samtmantel', 40, 200], ['Eine Ritterrüstung', 200, 800], ['Eine Nebelmaschine', 80, 400], ['Eine Perücke', 20, 100]) }),
};
