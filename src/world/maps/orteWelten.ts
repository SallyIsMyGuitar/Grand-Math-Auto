// Orte der Karten Termstadt, Achsenburg und Wurzelburg: Standorte der Lehrkräfte (docs/welten/WORLD_TERMSTADT.md 6,
// docs/welten/WORLD_ACHSENBURG.md 6, docs/welten/WORLD_WURZELBURG.md 7) sowie besondere Orte und Entdeckungen aus `progress/orteWelten.ts`.
import { ORTE_FOLGEWELTEN, type FolgeWelt } from '../../progress/orteWelten';
import type { PlaceSpec } from '../spec/types';

type Standort = readonly [person: string, name: string, x: number, y: number, note: string];

const STANDORTE: Readonly<Record<FolgeWelt, readonly Standort[]>> = {
  termstadt: [
    ['herr-ziffer', 'Herr Ziffer', 1320, 3348, 'Schulzentrum, Pausenhof'],
    ['frau-bruchmann', 'Frau Bruchmann', 2784, 1464, 'Café an der Steinbrücke, Platzseite'],
    ['herr-komma', 'Herr Komma', 2764, 1248, 'Kaufhaus, am x-Platz'],
    ['frau-mass', 'Frau Maß', 680, 576, 'Sternwarte'],
    ['herr-winkel', 'Herr Winkel', 5384, 1520, 'Bahnhofplatz'],
    ['frau-kubik', 'Frau Kubik', 5560, 2958, 'Containerlager'],
    ['herr-unbekannt', 'Herr Unbekannt', 3172, 1376, 'Stadtarchiv, am x-Platz'],
    ['frau-zufall', 'Frau Zufall', 2596, 3010, 'Stadion, Osttor'],
    ['frau-zirkel', 'Frau Zirkel', 680, 772, 'Aussichtsturm'],
    ['herr-pfeil', 'Herr Pfeil', 4900, 2958, 'Speditionshof'],
    ['herr-zins', 'Herr Zins', 4696, 1632, 'Bank'],
    ['frau-kehrwert', 'Frau Kehrwert', 930, 3660, 'Neubau-Baustelle'],
  ],
  achsenburg: [
    ['herr-ziffer', 'Herr Ziffer', 5860, 2640, 'Schulzentrum, Schulhof'],
    ['frau-bruchmann', 'Frau Bruchmann', 3216, 3016, 'Café „Zum Steigungsdreieck“'],
    ['herr-komma', 'Herr Komma', 3960, 2332, 'Kaufhaus'],
    ['frau-mass', 'Frau Maß', 2240, 3952, 'Kieswerk'],
    ['herr-winkel', 'Herr Winkel', 3544, 1136, 'Burghof'],
    ['frau-kubik', 'Frau Kubik', 6400, 4008, 'Baumarkt'],
    ['herr-unbekannt', 'Herr Unbekannt', 3440, 2332, 'Rathaus'],
    ['frau-zufall', 'Frau Zufall', 1096, 2200, 'Losbude'],
    ['frau-zirkel', 'Frau Zirkel', 2768, 976, 'Aussichtspunkt'],
    ['herr-pfeil', 'Herr Pfeil', 604, 1540, 'Güterbahnhof'],
    ['herr-zins', 'Herr Zins', 1400, 936, 'Bank'],
    ['frau-kehrwert', 'Frau Kehrwert', 2240, 4708, 'Gärtnerei'],
    ['herr-gerade', 'Herr Gerade', 5744, 1262, 'Weinbergterrassen'],
    ['herr-binom', 'Herr Binom', 5368, 3554, 'Druckerei'],
    ['frau-scheitel', 'Frau Scheitel', 4300, 4272, 'Sportplatz'],
    ['frau-raute', 'Frau Raute', 5500, 4008, 'Fliesenhandel'],
  ],
  wurzelburg: [
    ['herr-ziffer', 'Herr Ziffer', 4384, 2866, 'Bibliothek'],
    ['frau-bruchmann', 'Frau Bruchmann', 3624, 3208, 'Café Wurzelwerk'],
    ['herr-komma', 'Herr Komma', 6270, 2776, 'Riesenrad'],
    ['frau-mass', 'Frau Maß', 4760, 5222, 'Bootsverleih'],
    ['herr-winkel', 'Herr Winkel', 1320, 5560, 'Leuchtturm'],
    ['frau-kubik', 'Frau Kubik', 6440, 556, 'Steinbruch'],
    ['herr-unbekannt', 'Herr Unbekannt', 3824, 2866, 'Rathaus'],
    ['frau-zufall', 'Frau Zufall', 5752, 2404, 'Losbude'],
    ['frau-zirkel', 'Frau Zirkel', 1584, 624, 'Burghof'],
    ['herr-pfeil', 'Herr Pfeil', 7592, 3560, 'Bahnhof'],
    ['herr-zins', 'Herr Zins', 2352, 5176, 'Hafenkontor'],
    ['frau-kehrwert', 'Frau Kehrwert', 2680, 2836, 'Umspannwerk'],
    ['herr-gerade', 'Herr Gerade', 5824, 1216, 'Schluchtbrücke'],
    ['herr-binom', 'Herr Binom', 3904, 1014, 'Försterei'],
    ['frau-scheitel', 'Frau Scheitel', 4056, 5552, 'Sprungturm'],
    ['frau-raute', 'Frau Raute', 6736, 3480, 'Glaserei'],
    ['herr-kathete', 'Herr Kathete', 1760, 908, 'Zugbrücke'],
    ['frau-wurzel', 'Frau Wurzel', 4440, 672, 'Alte Wurzel'],
    ['frau-kreisel', 'Frau Kreisel', 2336, 1452, 'Windrad'],
    ['frau-strahl', 'Frau Strahl', 5696, 3480, 'Vermessungsamt'],
  ],
};

/** Alle Orte einer Welt für die Karte. Vor der Ausstattung anlegen, damit sie frei bleiben. */
export function placesFuer(welt: FolgeWelt): PlaceSpec[] {
  return [
    ...STANDORTE[welt].map(([person, name, x, y, note]): PlaceSpec => ({ id: `ort-${welt}-${person}`, kind: 'lehrkraft', name, ref: `${welt}-${person}`, x, y, note })),
    ...ORTE_FOLGEWELTEN.filter((o) => o.welt === welt).map(({ id, kind, name, x, y }): PlaceSpec => ({ id, kind, name, x, y, note: name })),
  ];
}
