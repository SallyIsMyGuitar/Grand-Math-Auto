// Unabhängige Kontrollrechnung aller Kernaufgaben der Spezialmissionen und Geschichten (src/missions/kernaufgaben).
// Jede Zeile ist von Hand aus dem Aufgabentext gerechnet. Die hinterlegte Lösung wird nie gelesen; sie wird nur über die
// Antwortprüfung des Spiels befragt. `angaben` hält die Zahlen und Zahlwörter des Textes fest: Ändert jemand den Text, muss
// die Rechnung hier neu überlegt werden.
import { describe, expect, it } from 'vitest';
import { validateTaskAnswer } from '../../src/math/validation';
import type { MathTask } from '../../src/math/types';
import { KERNAUFGABEN, kernaufgabe } from '../../src/missions/kernaufgaben';
import { abstand, fragefeld, invarianten, umfang, winkel } from './kontrolle-werkzeug';
import type { P } from './kontrolle-werkzeug';

type Wert = number | readonly [number, number];
interface Zeile {
  readonly angaben: string;
  /** Rechnung; ein Paar steht bei Brüchen für Zähler und Nenner, sonst für zwei Koordinaten oder Felder. */
  readonly rechnung: Wert;
  /** Von Hand notiertes Ergebnis in der Schreibweise der Eingabe. */
  readonly ergebnis: string;
  /** Ergebnis eines naheliegenden Denkfehlers. */
  readonly falsch: Wert;
}

const RECHNUNGEN: Record<string, Zeile> = {
  'zh-inventur-regal': { angaben: '4 7 2', rechnung: 4 * 7 + 2, ergebnis: '30', falsch: 4 * 7 },
  'zh-inventur-vorzeichen': { angaben: '12 12 12', rechnung: 12 - -12, ergebnis: '24', falsch: 12 },
  'zh-pizza-rest': { angaben: 'drei achtel sechs 1 3 8 6 16', rechnung: [1 * 16 - 3 * 2 - 6, 16], ergebnis: '1/4', falsch: [3, 4] },
  'zh-limo-tankstelle': { angaben: '1,20 6', rechnung: (6 * 120) / 100, ergebnis: '7,2', falsch: 6 },
  'zh-limo-einzeln': { angaben: '6 5,40 0,80 6', rechnung: (6 * 80) / 100, ergebnis: '4,8', falsch: 5.4 },
  'zh-limo-laden': { angaben: '4 3 6', rechnung: (3 / 4) * 6, ergebnis: '4,5', falsch: 3 },
  'zh-zaun-weideseite': { angaben: '8 1 1000', rechnung: (8 * 1000) / 100, ergebnis: '80', falsch: 8000 },
  'zh-zaun-rollen': { angaben: '80 20', rechnung: 80 / 20, ergebnis: '4', falsch: 1600 },
  'zh-zaun-probe': { angaben: '1 1000 20', rechnung: (20 * 100) / 1000, ergebnis: '2', falsch: 20 },
  'zh-paletten-flaeche': { angaben: '4 3', rechnung: 4 * 3, ergebnis: '12', falsch: 2 * (4 + 3) },
  'zh-paletten-blech': { angaben: '14 8 50', rechnung: (14 * 8) / 2, ergebnis: '56', falsch: 14 * 8 },
  'zh-paletten-plaetze': { angaben: '4 3 1,2 0,8 4', rechnung: Math.floor(40 / 12) * Math.floor(30 / 8), ergebnis: '9', falsch: Math.floor(1200 / 96) },
  'zh-labor-schloss': { angaben: '7 7 3 4', rechnung: 3 * 7 + 4, ergebnis: '25', falsch: 3 * (7 + 4) },
  'zh-labor-passwort': { angaben: '6 78', rechnung: 78 / 6, ergebnis: '13', falsch: 78 - 6 },
  'zh-krumm-uhr': { angaben: '4 12 12', rechnung: (360 / 12) * 4, ergebnis: '120', falsch: 360 - 120 },
  'zh-krumm-griff': { angaben: '4 3', rechnung: [-1 * -4, 3], ergebnis: '4;3', falsch: [-4, -3] },
  'zh-wuerfel-dreimal': { angaben: 'dreimal 6 6 6 2 5 1', rechnung: 6 * 6 * 6, ergebnis: '216', falsch: 3 * 6 },
  'zh-huetchen-bahn': { angaben: '100 10', rechnung: 100 / 10 + 1, ergebnis: '11', falsch: 100 / 10 },
  'zh-torte-rest': { angaben: 'hälfte hälfte', rechnung: [1, 2 * 2], ergebnis: '1/4', falsch: 0 },
  'ts-geruecht': { angaben: 'drei drei fünften', rechnung: 3 * 3 * 3 * 3 * 3, ergebnis: '243', falsch: 3 * 5 },
  'ts-fleck': { angaben: '0,05', rechnung: (5 * 1000) / 100, ergebnis: '50', falsch: (5 * 100) / 100 },
  'ts-klavier-ziel': { angaben: '1 2 4 1 4 1', rechnung: [1 + 4, 2 + 1], ergebnis: '5|3', falsch: [4 - 1, 1 - 2] },
  'ts-klavier-rueck': { angaben: '1 2 1 4 5 3', rechnung: [5 - (1 + 1), 3 - (2 + 4)], ergebnis: '3|-3', falsch: [-3, 3] },
  'ts-segel-stoff': { angaben: 'zwei 6 1 2 5', rechnung: 6 * 5 - 1 * 2, ergebnis: '28', falsch: (6 * 5 - 1 * 2) / 2 },
  'ts-segel-dreieck': { angaben: '6 1 2 5', rechnung: (6 * 5 - 1 * 2) / 2, ergebnis: '14', falsch: 6 * 5 - 1 * 2 },
  'ts-gleis-winkel': { angaben: '108', rechnung: 180 - 108, ergebnis: '72', falsch: 108 },
  'ts-schatz': { angaben: '40 25', rechnung: new Set([-1, 1].map((v) => v * Math.sqrt(40 ** 2 - 25 ** 2))).size, ergebnis: '2', falsch: 1 },
  'ts-fach': { angaben: 'drei fünfzig', rechnung: (50 - 8) / 3, ergebnis: '14', falsch: (50 + 8) / 2 },
  'ts-tassen-alle': { angaben: 'neun viertel', rechnung: 9 * 4, ergebnis: '36', falsch: 9 * 3 },
  'ts-tassen-fehlen': { angaben: 'neun viertel 30', rechnung: 30 - (9 * 4 - 9), ergebnis: '3', falsch: 9 * 4 - 9 },
  'ts-rucksack-teurer': { angaben: '50 20', rechnung: (50 * (100 + 20)) / 100, ergebnis: '60', falsch: 50 + 20 },
  'ts-rucksack-ende': { angaben: '50 20 20', rechnung: (((50 * 120) / 100) * 80) / 100, ergebnis: '48', falsch: 50 },
  'ts-sparbuch': { angaben: '500 2', rechnung: 500 + (500 * 2) / 100, ergebnis: '510', falsch: (500 * 2) / 100 },
  'ts-lastwagen': { angaben: 'vier 6 drei', rechnung: (4 * 6) / 3, ergebnis: '8', falsch: (3 * 6) / 4 },
  'ts-stadion-spannweite': { angaben: 'fünf 40 46 40 54 320', rechnung: Math.max(40, 46, 40, 54, 320) - Math.min(40, 46, 40, 54, 320), ergebnis: '280', falsch: 320 },
  'ts-stadion-schnitt': { angaben: 'fünften vier 40 46 40 54 vier', rechnung: (40 + 46 + 40 + 54) / 4, ergebnis: '45', falsch: (40 + 46 + 40 + 54) / 5 },
  'ts-chor-auftritt': { angaben: 'zehnt 12 4 20', rechnung: (10 * 12) / 20 + 4, ergebnis: '10', falsch: (12 + 4) / 2 },
  'ts-rasen-luecke': { angaben: 'zwei 12 5', rechnung: 12 - 2 * 5, ergebnis: '2', falsch: 12 - 5 },
  'ts-schatz-pfeile': { angaben: '1 2 drei 3 2 5 1 2 3', rechnung: [1 + 3 - 5 + 2, 2 + 2 + 1 - 3], ergebnis: '1|2', falsch: [3 - 5 + 2 + 3, 2] },
  'ts-papagei-trick': { angaben: 'verdopple 10 halbiere', rechnung: (2 * 7 + 10) / 2 - 7, ergebnis: '5', falsch: 10 },
  'ab-hefte': { angaben: '10 10 4 40', rechnung: 10 ** 4 - 10 * 4, ergebnis: '9960', falsch: 10 ** 4 },
  'ab-torte': { angaben: '16 2 16 2', rechnung: 16 / 2, ergebnis: '8', falsch: 16 - 2 },
  'ab-messe': { angaben: '200 160', rechnung: (160 / 200) * 100, ergebnis: '80', falsch: 160 },
  'ab-umfrage': { angaben: '9 10 90 zwei', rechnung: 90 - ((9 - 1) * 100) / 10, ergebnis: '10', falsch: 1 },
  'ab-grundstueck': { angaben: '60 50 40', rechnung: 60 * 40, ergebnis: '2400', falsch: 60 * 50 },
  'ab-kiste': { angaben: '40 1 2 45', rechnung: 40 / (1 / 2), ergebnis: '80', falsch: 40 / 2 },
  'ab-sack': { angaben: 'zwei 3 11', rechnung: (11 - 3) / 2, ergebnis: '4', falsch: (11 + 3) / 2 },
  'ab-rad': { angaben: 'vier vier 50 26', rechnung: ((50 - 26) * 100) / 50, ergebnis: '48', falsch: (26 * 100) / 50 },
  'ab-rahmen': { angaben: 'zwei 3 4', rechnung: [1, 2, 3, 4, 5, 6, 7, 8].filter((c) => c < 3 + 4 && 3 + c > 4 && 4 + c > 3).length, ergebnis: '5', falsch: 7 },
  'ab-waggon': { angaben: '5 3 3 5', rechnung: [3 - 5, 5 - 3], ergebnis: '-2|2', falsch: [5 - 3, 3 - 5] },
  'ab-saft': { angaben: '8 fünf vier fünf', rechnung: ((5 * 8 - 4 * 8) * 100) / (5 * 8), ergebnis: '20', falsch: ((5 - 4) * 100) / 4 },
  'ab-koffer': { angaben: 'vierter zwei 2 1', rechnung: 2 * 4 + 1, ergebnis: '9', falsch: 2 * (4 + 1) },
  'ab-pfosten': { angaben: 'zwei 2 1 4 2 6 4', rechnung: (1 / 2) * 6, ergebnis: '3', falsch: 4 },
  'ab-hof-flaeche': { angaben: '3 2 3 2', rechnung: (3 + 2) ** 2 - 3 ** 2 - 2 ** 2, ergebnis: '12', falsch: 3 * 2 },
  'ab-hof-fliesen': { angaben: 'zwei 3 2 50', rechnung: (2 * (300 * 200)) / (50 * 50), ergebnis: '48', falsch: (300 * 200) / (50 * 50) },
  'ab-spielfeld': { angaben: '20 10 10', rechnung: Math.max(...Array.from({ length: 101 }, (_, i) => (i / 10) * (10 - i / 10))), ergebnis: '25', falsch: 4 * 6 },
  'ab-teddy': { angaben: '20 12 12 9', rechnung: [(12 * 100) / 20, (9 * 100) / 12], ergebnis: '60;75', falsch: [12, 9] },
  'ab-gaeste': { angaben: '40 25 21 10 10', rechnung: 40 - (25 + 21 - 10), ergebnis: '4', falsch: 25 + 21 - 40 },
  'ab-brezen': { angaben: '19 21 19 21', rechnung: 19 * 21, ergebnis: '399', falsch: 400 },
  'ab-kerzen': { angaben: '12 doppelt 18', rechnung: 2 * 18 + 12, ergebnis: '48', falsch: 18 + 12 },
  'wb-bruchmann-verboten': { angaben: '12 4 12 4', rechnung: 0 + 4, ergebnis: '4', falsch: 0 },
  'wb-bruchmann-gaeste': { angaben: '12 4 2 12 4 2 4', rechnung: 12 / 2 + 4, ergebnis: '10', falsch: 12 / 2 },
  'wb-komma-gondel': { angaben: '24 6', rechnung: (6 * 100) / 24, ergebnis: '25', falsch: 6 },
  'wb-mass-segel': { angaben: '3 2 doppelt doppelt', rechnung: 2 * 3 * (2 * 2), ergebnis: '24', falsch: 2 * 3 * 2 },
  'wb-winkel-boot': { angaben: '2 28 45', rechnung: (2 + 28) * Math.round(Math.tan(Math.PI / 4)), ergebnis: '30', falsch: 28 },
  'wb-kubik-stirnseite': { angaben: '12 4 3 4 3', rechnung: Math.sqrt(4 ** 2 + 3 ** 2), ergebnis: '5', falsch: 4 + 3 },
  'wb-kubik-stange': { angaben: '12 4 3', rechnung: Math.sqrt(12 ** 2 + 4 ** 2 + 3 ** 2), ergebnis: '13', falsch: 12 + 4 + 3 },
  'wb-unbekannt-preise': { angaben: 'zwei 8 zwei 5 2 8 5', rechnung: [8 - 5, 5 - (8 - 5)], ergebnis: '3;2', falsch: [2, 3] },
  'wb-zufall-sechsen': { angaben: '600 200 600', rechnung: 600 / 6, ergebnis: '100', falsch: 200 },
  'wb-zirkel-brunnen': { angaben: '1 1 9 1 1 7 drei', rechnung: [(9 + 1) / 2, (1 + 7) / 2], ergebnis: '5;4', falsch: [4, 5] },
  'wb-pfeil-drohne': { angaben: '3 4 3 4', rechnung: Math.sqrt(3 ** 2 + 4 ** 2), ergebnis: '5', falsch: 3 + 4 },
  'wb-zins-sparbuecher': { angaben: '1000 2 zwei 500 3', rechnung: [(1000 * 2) / 100, (500 * 3) / 100], ergebnis: '20;15', falsch: [2, 3] },
  'wb-kehrwert-windraeder': { angaben: '4 6 8', rechnung: (4 * 6) / 8, ergebnis: '3', falsch: (8 * 6) / 4 },
  'wb-gerade-klasse': { angaben: '25 10 2 4 2 10 4', rechnung: [2 * 25 + 10, 4 * 25], ergebnis: '60;100', falsch: [(2 + 10) * 25, 4 * 25] },
  'wb-gerade-schnittpunkt': { angaben: '10 2 4 2 10 4', rechnung: 10 / (4 - 2), ergebnis: '5', falsch: 10 / 4 },
  'wb-binom-wald': { angaben: '10 3', rechnung: [2 * 10 * 3, (10 - 3) ** 2], ergebnis: '60;49', falsch: [10 * 3, 10 ** 2 - 3 ** 2] },
  'wb-scheitel-tauchbahn': { angaben: '3 2 2', rechnung: [(3 - 3) ** 2 + 2, 3], ergebnis: '2;3', falsch: [3, 2] },
  'wb-raute-ecken': { angaben: '6 8', rechnung: [6 / 2, 8 / 2], ergebnis: '3;4', falsch: [6, 8] },
  'wb-kathete-leiter': { angaben: '5 4', rechnung: Math.sqrt(5 ** 2 - 4 ** 2), ergebnis: '3', falsch: 5 - 4 },
  'wb-wurzel-truhe': { angaben: '49', rechnung: Math.sqrt(49), ergebnis: '7', falsch: 2 * 7 },
  'wb-kreisel-riemen': { angaben: '2 3,14', rechnung: (2 * 314) / 100, ergebnis: '6,28', falsch: (4 * 314) / 100 },
  'wb-strahl-baum': { angaben: '1 2 60', rechnung: (60 / 2) * 1, ergebnis: '30', falsch: 60 * 2 },
  'wb-spuk-waende': { angaben: 'zwei 6 8', rechnung: Math.sqrt(6 ** 2 + 8 ** 2), ergebnis: '10', falsch: 6 + 8 },
  'wb-pizza-flaechen': { angaben: '40 20', rechnung: [(40 / 2) ** 2, (20 / 2) ** 2], ergebnis: '400;100', falsch: [40 ** 2, 20 ** 2] },
  'wb-pizza-anzahl': { angaben: '40 20', rechnung: 40 ** 2 / 20 ** 2, ergebnis: '4', falsch: 40 / 20 },
  'wb-orakel-ergebnisse': { angaben: 'fünfmal', rechnung: 2 * 2 * 2 * 2 * 2, ergebnis: '32', falsch: 2 * 5 },
  'wb-orakel-chance': { angaben: 'fünfmal fünf', rechnung: [1, 2 ** 5], ergebnis: '1/32', falsch: [5, 32] },
  'wb-orakel-erwartung': { angaben: '64 fünf fünf 1 32', rechnung: 64 / 32, ergebnis: '2', falsch: 64 / 5 },
  'wb-nebel-tiere': { angaben: '10 28 2 4 10 2 4 28', rechnung: [10 - (28 - 2 * 10) / (4 - 2), (28 - 2 * 10) / (4 - 2)], ergebnis: '6;4', falsch: [4, 6] },
};

/** Dreiecke (c, α, β) auf einem Raster; eine Angabe legt das Dreieck fest, wenn genau eines passt. */
const DREIECKE = [3, 6, 9].flatMap((c) => [20, 30, 40, 50, 60].flatMap((alpha) => [20, 30, 40, 50, 60].map((beta) => ({ c, alpha, beta, gamma: 180 - alpha - beta }))));
const legtFest = (ok: (d: (typeof DREIECKE)[number]) => boolean): boolean => DREIECKE.filter(ok).length === 1;

const [QUADRAT, RAUTE, RECHTECK]: [P[], P[], P[]] = [[[0, 0], [2, 0], [2, 2], [0, 2]], [[0, 0], [5, 0], [8, 4], [3, 4]], [[0, 0], [3, 0], [3, 1], [0, 1]]];
const seitenGleich = (v: readonly P[]): boolean => v.every((q, i) => Math.abs(abstand(q, v[(i + 1) % 4]!) - umfang(v) / 4) < 1e-9);
const rechterWinkel = (v: readonly P[]): boolean => Math.abs(winkel(v[0]!, v[1]!, v[3]!) - 90) < 1e-9;
const senkrecht = ([a, b, c, d]: readonly P[]): boolean => Math.abs((c![0] - a![0]) * (d![0] - b![0]) + (c![1] - a![1]) * (d![1] - b![1])) < 1e-9;
/** Eine Bestellung ist sicher, wenn alle passenden Beispielvierecke Quadrate sind (und das Quadrat passt). */
const sicherQuadrat = (ok: (v: readonly P[]) => boolean): boolean => ok(QUADRAT) && ![RAUTE, RECHTECK].some(ok);

// Plan der Schatzkarte: Burg B(1 | 1), Torwache T(9 | 1), Försterei F(1 | 7).
const [T, F]: [P, P] = [[9, 1], [1, 7]];
const gleichWeit = (...q: readonly P[]): boolean => q.every((p) => Math.abs(abstand(p, T) - abstand(p, F)) < 1e-9);
// Zwei Leisten, 6 dm und 8 dm lang; die lange liegt auf der x-Achse.
const LEISTEN = (v: readonly [P, P, P, P]): boolean => { if (Math.abs(abstand(v[0], v[2]) - 8) > 1e-9 || Math.abs(abstand(v[1], v[3]) - 6) > 1e-9) throw new Error('Leistenlänge'); return seitenGleich(v); };
const [c60, s60] = [0.5, Math.sqrt(3) / 2];

/** Auswahlaufgaben: jede Antwortmöglichkeit einzeln beurteilt; genau eine darf stimmen. */
const AUSWAHL: Record<string, { readonly angaben: string; readonly optionen: Record<string, boolean> }> = {
  'zh-pizza-vergleich': { angaben: '3 8 6 16', optionen: { // Gemeinsamer Nenner 16: 3/8 = 6/16
    'Der Sportverein bekommt mehr Pizza, weil Achtel größer als Sechzehntel sind.': 3 * 16 > 6 * 8,
    'Die Wasserwacht bekommt doppelt so viel Pizza, weil 6 das Doppelte von 3 ist.': 6 * 8 === 2 * 3 * 16,
    'Das kann man nicht vergleichen, weil die Nenner verschieden sind.': 16 % 8 !== 0,
    'Beide Vereine bekommen gleich viel Pizza.': 3 * 16 === 6 * 8,
  } },
  'ts-gleis-urteil': { angaben: '72 108', optionen: { // Stufenwinkel rechts von k am zweiten Gleis: Nebenwinkel zu 108°
    'Nein, denn 72° und 108° sind verschieden groß.': 180 - 108 !== 72,
    'Nein, denn die Stufenwinkel an beiden Gleisen sind verschieden groß.': 180 - 108 !== 72,
    'Ja, denn Gleise sind immer parallel.': false, // gerade das ist zu prüfen
    'Ja, denn die Stufenwinkel an beiden Gleisen sind gleich groß.': 180 - 108 === 72,
  } },
  'ab-giebel': { angaben: '6 40 40 100', optionen: {
    'c = 6 m und γ = 100°': legtFest((d) => d.c === 6 && d.gamma === 100),
    'α = 40°, β = 40° und γ = 100°': legtFest((d) => d.alpha === 40 && d.beta === 40 && d.gamma === 100),
    'c = 6 m und a = b': legtFest((d) => d.c === 6 && d.alpha === d.beta),
    'c = 6 m, α = 40° und β = 40°': legtFest((d) => d.c === 6 && d.alpha === 40 && d.beta === 40),
  } },
  'ab-bestellung': { angaben: '', optionen: { // In der Raute und im Rechteck sind gegenüberliegende Seiten parallel.
    'vier gleich lange Seiten und gegenüberliegende Seiten parallel': sicherQuadrat(seitenGleich),
    'vier gleich lange Seiten und ein rechter Winkel': sicherQuadrat((v) => seitenGleich(v) && rechterWinkel(v)),
    'vier gleich lange Seiten und zueinander senkrechte Diagonalen': sicherQuadrat((v) => seitenGleich(v) && senkrecht(v)),
    'vier rechte Winkel': sicherQuadrat(rechterWinkel),
  } },
  'wb-ziffer-wurzel2': { angaben: '2 2 1,41421356', optionen: (() => {
    // Eine abbrechende oder periodische Dezimalzahl wäre ein Bruch p/q mit p² = 2 · q². Im gekürzten Bruch wären dann p und q
    // beide gerade: Quadrate lassen bei Division durch 4 nur den Rest 0 oder 1, also bleibt p² − 2 · q² ≠ 0 (Reste durchprobiert).
    const istBruch = [[0, 1], [1, 0], [1, 1]].some(([p, q]) => (p! * p! - 2 * q! * q!) % 4 === 0);
    return {
      'Sie hören nach sehr vielen Stellen auf.': istBruch,
      'Sie hören nach der achten Stelle auf.': 141421356n ** 2n === 2n * 10n ** 16n,
      'Sie hören nie auf, wiederholen sich aber ab einer Stelle periodisch.': istBruch,
      'Sie hören nie auf und wiederholen sich nie periodisch.': !istBruch,
    };
  })() },
  'wb-zirkel-ortslinie': { angaben: '', optionen: { // je zwei Punkte der Linie einsetzen
    'auf der Geraden TF': gleichWeit([5, 4], T),
    'auf dem Kreis um T durch F': gleichWeit(F, [19, 1]),
    'auf der Parallelen zur Geraden TF durch die Burg': gleichWeit([1, 1], [5, -2]),
    'auf der Mittelsenkrechten der Strecke TF': gleichWeit([5, 4], [8, 8], [2, 0]),
  } },
  'wb-raute-eigenschaft': { angaben: 'zwei 6 8', optionen: {
    'Sie stehen senkrecht aufeinander, aber nur die längere wird halbiert.': LEISTEN([[-4, 0], [0, -1], [4, 0], [0, 5]]),
    'Sie halbieren sich gegenseitig und stehen senkrecht aufeinander.': LEISTEN([[-4, 0], [0, -3], [4, 0], [0, 3]]),
    'Sie halbieren sich gegenseitig, stehen aber nicht senkrecht aufeinander.': LEISTEN([[-4, 0], [-3 * c60, -3 * s60], [4, 0], [3 * c60, 3 * s60]]),
    'Sie treffen sich an einem Ende im rechten Winkel.': LEISTEN([[0, 0], [0, 0], [8, 0], [0, 6]]),
  } },
};

const ZAHLWORT = 'zwei|drei|vier|fünf|sechs|neun|zehnt|fünfzig|dreimal|fünfmal|fünften|vierter|viertel|achtel|hälfte|doppelt|verdopple|halbiere';
const angabenIn = (t: MathTask): string => (`${t.prompt} ${t.promptFormula ?? ''}`.replace(/\{,\}/g, ',').match(new RegExp(`(?<![\\d,])\\d+(?:,\\d+)?|(?<!\\p{L})(?:${ZAHLWORT})(?!\\p{L})`, 'giu')) ?? []).join(' ').toLowerCase();
const dezimal = (x: number): string => String(Math.round(x * 1e6) / 1e6).replace('.', ',');
const ggt = (a: number, b: number): number => (b === 0 ? a : ggt(b, a % b));
/** Eingabe, wie das Aufgabenfenster sie für ein gerechnetes Ergebnis übergibt. */
function eingabe(t: MathTask, w: Wert): string {
  if (typeof w === 'number') return dezimal(w);
  if (t.answerType === 'fraction') return `${w[0] / ggt(w[0], w[1])}/${w[1] / ggt(w[0], w[1])}`;
  return w.map(dezimal).join(t.answerType === 'pair' ? '|' : ';');
}

describe('Kernaufgaben unabhängig nachgerechnet', () => {
  it('jede Kernaufgabe steht genau einmal in der Tabelle', () => {
    expect([...Object.keys(RECHNUNGEN), ...Object.keys(AUSWAHL)].sort()).toEqual(Object.keys(KERNAUFGABEN).sort());
  });

  it.each(Object.entries(RECHNUNGEN))('%s', (id, { angaben, rechnung, ergebnis, falsch }) => {
    const t = kernaufgabe(id, 'kontrolle');
    expect(angabenIn(t), 'Angaben im Aufgabentext').toBe(angaben);
    expect(t.choices ?? null, 'offene Eingabe').toBeNull();
    expect(eingabe(t, rechnung), 'Rechnung und notiertes Ergebnis').toBe(ergebnis);
    expect(validateTaskAnswer(ergebnis, t)).toMatchObject({ state: 'correct' });
    expect(eingabe(t, falsch)).not.toBe(ergebnis);
    expect(validateTaskAnswer(eingabe(t, falsch), t), `falsch: ${eingabe(t, falsch)}`).toMatchObject({ state: 'incorrect' });
  });

  it.each(Object.entries(AUSWAHL))('%s: genau eine Antwortmöglichkeit stimmt', (id, { angaben, optionen }) => {
    expect(Object.values(optionen).filter(Boolean)).toHaveLength(1);
    for (const seed of ['a', 'b', 'c']) {
      const t = kernaufgabe(id, seed);
      expect(angabenIn(t), 'Angaben im Aufgabentext').toBe(angaben);
      expect(t.choices!.map((c) => c.text).sort(), 'Antwortmöglichkeiten').toEqual(Object.keys(optionen).sort());
      for (const c of t.choices!) expect(validateTaskAnswer(c.id, t).state, c.text).toBe(optionen[c.text] ? 'correct' : 'incorrect');
    }
  });

  it.each(Object.keys(KERNAUFGABEN))('%s: Hinweise und Musterlösung rechnerisch richtig', (id) => {
    // Auswahlaufgaben begründen in eigenen Worten; der Wortlaut der Antwort muss dort nicht stehen.
    expect(invarianten(kernaufgabe(id, 'a'), id in AUSWAHL ? { ohneAntwort: /./ } : {})).toEqual([]);
  });

  it('Abbildungen passen zu den Angaben', () => {
    const tafel = kernaufgabe('ab-gaeste', 'a').figure;
    if (tafel?.kind !== 'tabelle') throw new Error('Vierfeldertafel fehlt');
    const zeilen = tafel.zeilen.map((z) => [...z]);
    expect(zeilen.map((z) => z.slice(1))).toEqual([['10', '', '25'], ['', '', ''], ['21', '', '40']]);
    zeilen[1]![2] = '?';
    expect(fragefeld(zeilen)).toBe(4);
    const punkte = (id: string): Record<string, P> => { const f = kernaufgabe(id, 'a').figure; if (f?.kind !== 'geo-skizze' && f?.kind !== 'ebene-figur') throw new Error('Figur fehlt'); return Object.fromEntries(f.punkte.map((q) => [q.name, [q.x, q.y] as P])); };
    const g = punkte('ab-grundstueck');
    expect([abstand(g['A']!, g['B']!), abstand(g['B']!, g['C']!), abstand(g['D']!, g['F']!)]).toEqual([60, 50, 40]);
    const s = punkte('ts-gleis-winkel');
    expect(winkel(s['S']!, s['O']!, s['L']!)).toBeCloseTo(108, 3);
    expect(winkel(s['S']!, s['R']!, s['O']!)).toBeCloseTo(72, 3);
    expect(punkte('wb-zirkel-brunnen')).toEqual({ B: [1, 1], T: [9, 1], F: [1, 7] });
    const h = punkte('ab-hof-flaeche');
    expect([abstand(h['A']!, h['P']!), abstand(h['P']!, h['B']!), abstand(h['A']!, h['D']!)]).toEqual([3, 2, 5]);
  });
});
