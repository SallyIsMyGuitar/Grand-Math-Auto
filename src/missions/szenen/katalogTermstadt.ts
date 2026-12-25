// Szenen der Personen in Termstadt (AT-E5): je Person eine Familie der Jahrgangsstufe 5/6 mit der vorhandenen Einkleidung und
// eine Familie der Jahrgangsstufe 7 auf Niveau 1 mit einem Sachkontext zum Ort. Regeln wie in `katalog.ts`: Zahlen, Antwortform und
// Rechenweg kommen unverändert aus den Generatorfamilien. Die Texte zu M07 sind vorläufig bis zur Abnahme durch den Game Director.

import type { GeneratorId } from '../../math/types';
import type { Einkleider, Szene } from './einkleidung';
import { rahmen } from './bausteine';
import { satz, SZENEN as BASIS } from './katalog';
import { SZENEN_WELTEN } from './katalogWelten';

/** Szene aus der vorhandenen Einkleidung zu `familie` (Szene `quelle`) und neuen Einkleidern für die Jahrgangsstufe 7. */
function gemischt(name: string, quelle: string, familie: GeneratorId, neu: Szene['einkleider']): Szene {
  const vorhanden = (SZENEN_WELTEN[quelle] ?? BASIS[quelle])?.einkleider[familie];
  if (vorhanden === undefined) throw new Error(`Szene ${quelle} kleidet ${familie} nicht ein`);
  return { name, einkleider: { [familie]: vorhanden, ...neu } };
}

/** Nur Aufgaben, deren Text `teil` enthält: `teil` wird durch `neu` ersetzt, davor steht ein Satz zum Ort. */
const nurMit =
  (teil: string, einleitung: string, neu: string = teil): Einkleider =>
  (t) =>
    t.difficulty === 1 && t.prompt.includes(teil) ? { prompt: `${einleitung} ${t.prompt.replace(teil, neu)}` } : null;

/** M07-PRO-01: Preisänderung einer Ware des Orts mit plausiblem Preis (Spanne in Euro). */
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

export const SZENEN_TERMSTADT: Readonly<Record<string, Szene>> = {
  'ts-rathaus': gemischt('Rathaus', 'rathaus', 'M05-INT-03', {
    'M07-ALG-02': satz('Im Haushaltsplan fehlt eine Zahl. Herr Klammer hat dafür eine Gleichung aufgestellt.', 'Auf einem Antrag im Rathaus steht eine Gleichung.'),
  }),
  'ts-archiv': gemischt('Stadtarchiv', 'bibliothek', 'M06-ALG-01', {
    'M07-ALG-01': satz('Frau Register ordnet Terme wie Akten: Gleichartiges kommt zusammen.', 'Auf einer alten Akte steht ein Term.'),
  }),
  'ts-kaufhaus': gemischt('Kaufhaus', 'supermarkt', 'M06-PROP-03', {
    'M07-PRO-01': ware(['Ein Wintermantel', 60, 240], ['Eine Lampe', 40, 120], ['Ein Teppich', 80, 400], ['Ein Sofa', 300, 900]),
  }),
  'ts-cafe': gemischt('Café an der Steinbrücke', 'eisdiele', 'M06-FRAC-02', {
    'M07-ALG-04': satz('Frau Löffel rechnet Rezepte um und stößt auf eine Gleichung.', 'Auf der Rückseite eines Bestellzettels steht eine Gleichung.'),
  }),
  'ts-buchladen': gemischt('Buchladen', 'laden', 'M05-GRO-05', {
    'M07-DAT-01': nurMit('So viele Bücher', 'Frau Umschlag hat im Buchladen eine Umfrage gemacht.'),
  }),
  'ts-kirche': gemischt('Stadtkirche', 'kirche', 'M05-GRO-04', {
    'M07-WIN-02': satz('Frau Gewölbe zeigt eine Skizze vom Dach der Stadtkirche.', 'In einem bunten Kirchenfenster stecken Dreiecke und Vierecke. Ein Winkel fehlt auf der Skizze.'),
  }),
  'ts-sternwarte': gemischt('Sternwarte', 'sterne', 'M05-KOS-01', {
    'M07-ZEH-02': satz('In der Sternwarte sind die Zahlen riesig oder winzig.', 'Herr Komet schreibt Messwerte mit Zehnerpotenzen auf.'),
  }),
  'ts-kuppel': gemischt('Kuppel der Sternwarte', 'kuppel', 'M05-WIN-02', {
    'M07-WIN-01': satz('Zwei parallele Schienen tragen das Kuppeldach, eine Strebe kreuzt sie.', 'Frau Okular prüft zwei parallele Träger der Kuppel und eine schräge Strebe.'),
  }),
  'ts-aussichtsturm': gemischt('Aussichtsturm', 'aussichtsturm', 'M05-GRO-04', {
    'M07-PAR-01': satz('Auf der Karte im Aussichtsturm wird ein Weg als Verschiebung eingezeichnet.', 'Herr Ausblick beschreibt Wege auf seiner Karte mit Pfeilen.'),
  }),
  'ts-burggasthof': gemischt('Burggasthof', 'gasthof', 'M05-GRO-05', {
    'M07-IND-01': zuordnungen('Je mehr Gäste kommen, desto weniger Knödel bleiben für jeden. Frau Knödel kennt solche Zusammenhänge.', 'In der Küche des Gasthofs hängt eine Übersicht mit Zuordnungen.'),
  }),
  'ts-bahnhof': gemischt('Bahnhof', 'busdepot', 'M05-GRO-02', {
    'M07-IND-01': zuordnungen('Doppelte Geschwindigkeit, halbe Fahrzeit: Herr Takt untersucht Zuordnungen.', 'Neben dem Fahrplan hängt eine Übersicht mit Zuordnungen.'),
  }),
  'ts-lokschuppen': gemischt('Lokschuppen', 'lokschuppen', 'M05-GRO-03', {
    'M07-WIN-01': satz('Zwei Schienen g und h werden von einem anderen Gleis gekreuzt.', 'Frau Kessel zeichnet zwei parallele Schienen und ein kreuzendes Gleis.'),
  }),
  'ts-gueterhalle': gemischt('Güterhalle', 'lager', 'M06-GEO-06', {
    'M07-IND-01': zuordnungen('Mehr Leute, weniger Zeit? Frau Gabel denkt über den Schichtplan nach.', 'An der Hallentür hängt eine Übersicht mit Zuordnungen.'),
  }),
  'ts-sparkasse': gemischt('Bank', 'bank', 'M05-INT-01', {
    'M07-ZIN-01': satz('Frau Heller erklärt am Schalter, wie Sparen funktioniert.', 'In der Bank geht es heute um Zinsen.'),
  }),
  'ts-hotel': gemischt('Hotel', 'hotel', 'M05-KOM-01', {
    'M07-PRO-01': ware(['Eine Nacht im Einzelzimmer', 60, 120], ['Eine Nacht im Doppelzimmer', 80, 240], ['Eine Woche im Hotel', 400, 900]),
  }),
  'ts-schulzentrum': gemischt('Schulzentrum', 'schule', 'M05-GEO-02', {
    'M07-IND-02': nurMit('Turnhalle', 'Im Schulzentrum steht ein Fest an.'),
  }),
  'ts-stadion': gemischt('Stadion', 'vereinsheim', 'M05-INT-01', {
    'M07-DAT-01': nurMit('einer Gruppe in cm', 'Für das Mannschaftsfoto stellt Frau Anpfiff alle der Größe nach auf.', 'einer Mannschaft in cm'),
  }),
  'ts-sporthalle': gemischt('Sporthalle', 'sportfest', 'M05-GRO-02', {
    'M07-DAT-01': nurMit('Beim Zielwerfen', 'Frau Reck wertet das Sportfest aus.'),
  }),
  'ts-strandbad': gemischt('Strandbad', 'freibad', 'M05-INT-01', {
    'M07-ORT-01': satz('Herr Flosse plant auf dem Lageplan, wo Bojen liegen dürfen.', 'Auf dem Lageplan des Strandbads zeichnet Herr Flosse Abstände ein.'),
  }),
  'ts-bootshaus': gemischt('Bootshaus', 'bootsbau', 'M06-SYM-01', {
    'M07-VEK-01': satz('Auf der Seekarte zeigt ein Pfeil, wohin ein Boot fährt.', 'Herr Riemen beschreibt den Kurs eines Boots mit einem Vektor.'),
  }),
  'ts-spedition': gemischt('Spedition', 'post', 'M05-GRO-03', {
    'M07-IND-02': nurMit('eine Radstrecke', 'Kleine Pakete kommen mit dem Lastenrad.', 'eine Tour'),
  }),
  'ts-containerlager': gemischt('Containerlager', 'container', 'M06-GEO-06', {
    'M07-VEK-02': rahmen({
      bildpunkt: ['Der Kran versetzt einen Container. Auf dem Lagerplan ist das eine Verschiebung.'],
      mittelpunkt: ['Auf dem Lagerplan soll ein Container genau in der Mitte zwischen zwei Punkten stehen.'],
    }),
  }),
  'ts-wasserturm': gemischt('Wasserturm', 'wasserturm', 'M05-DAT-03', {
    'M07-IND-02': nurMit('ein Becken', 'Neben dem Wasserturm liegt ein Speicherbecken.', 'das Becken'),
  }),
  'ts-werft': gemischt('Werft', 'werft', 'M06-GEO-03', {
    'M07-DET-01': rahmen({
      'dreieck-vektoren': ['Auf dem Bauplan ist ein dreieckiges Blech durch zwei Pfeile festgelegt.'],
      determinante: ['Für den Flächeninhalt eines dreieckigen Blechs braucht Frau Spant eine Determinante.'],
    }),
  }),
  'ts-fischhalle': gemischt('Fischhalle', 'lager', 'M05-GRO-05', {
    'M07-PRO-01': ware(['Eine große Kiste Fisch', 40, 160], ['Ein Fischernetz', 100, 400], ['Eine Kühltheke', 400, 900]),
  }),
  'ts-geheimgang': gemischt('Geheimgang in der Stadtmauer', 'geheimgang', 'M05-GRO-04', {
    'M07-WIN-01': satz('Die beiden Wände des Gangs sind auf Herrn Fuges Plan parallele Geraden.', 'Ein Balken liegt schräg zwischen zwei parallelen Mauern. Herr Fuge zeichnet die Winkel ein.'),
  }),
  'ts-brueckenkeller': gemischt('Brückenkeller', 'brueckenkeller', 'M05-INT-02', {
    'M07-ALG-03': satz('Ein Pfeiler trägt nicht beliebig viel. Solche Grenzen beschreibt Frau Bogen mit Ungleichungen.', 'Frau Bogen notiert, welche Werte erlaubt sind.'),
  }),
};
