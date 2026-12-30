// Hilfreiche Rückmeldung nach einer falschen Antwort (E1). Reine Funktion hinter `validateTaskAnswer`: Sie ersetzt höchstens den
// Text einer `incorrect`-Meldung und entscheidet nie über richtig oder falsch (`state`, XP, Stern und Hinweise bleiben gleich).
//
// Reihenfolge:
// 1. Meldungen der Antwortprüfung, die schon genauer sind (Schätzbereich, Gegenbeispiel, Randwert eines Intervalls), bleiben.
// 2. Diagnose, nur wenn sie aus Eingabe und strukturierten Aufgabendaten eindeutig folgt. Passen zwei verschiedene Diagnosen,
//    entfällt sie.
// 3. Denkanstoß je Familie und Variante (`rueckmeldungTexte.ts`), sonst null (allgemeine Meldung).
// Grundlage sind generatorId, variant, params, expected und Abbildungsdaten, nie der Aufgabentext.
import { add, makeRational, mul, negate, valueEq } from './rational';
import { DENKANSTOESSE, GESCHICHTE_EIGEN, GESCHICHTE_SICHER, WURZEL_NEGATIV, ZAHLENSTRAHL, ZAHLENSTRAHL_0_1 } from './rueckmeldungTexte';
import type { MathTask, Rational, TaskParams } from './types';
import { parseInput, type ParsedInput, type ValidationResult } from './validation';

/** Variantenpräfix der Kernaufgaben (`KERN_VARIANTE` in missions/pool.ts; die Mathematik-Engine kennt die Missionen nicht). */
const GESCHICHTE = 'geschichte:';

export const DIAGNOSE = {
  vorzeichen: 'Prüfe noch einmal das Vorzeichen deines Ergebnisses.',
  vorzeichenBeide: 'Prüfe die Vorzeichen beider Koordinaten.',
  kehrwert: 'Kann es sein, dass du Zähler und Nenner vertauscht hast?',
  koordinatenVertauscht: 'Kann es sein, dass du die beiden Koordinaten vertauscht hast?',
  xFalsch: 'Die y-Koordinate stimmt schon. Prüfe die x-Koordinate noch einmal.',
  yFalsch: 'Die x-Koordinate stimmt schon. Prüfe die y-Koordinate noch einmal.',
  felderVertauscht: 'Prüfe die Reihenfolge deiner beiden Angaben.',
  einFeld: 'Fast geschafft: Nur ein Feld stimmt noch nicht. Prüfe jedes Feld.',
  einheit: 'Prüfe noch einmal, wie du die Einheiten umrechnest.',
  massstab: 'Prüfe noch einmal die Einheiten und den Maßstab.',
  groessenordnung: 'Prüfe mit einem Überschlag, ob die Größenordnung passt.',
  positiveLoesung: 'Lies noch einmal nach: Welche der beiden Lösungen ist gesucht?',
  betrag: 'Kann ein Betrag negativ sein?',
  flaecheNegativ: 'Kann ein Flächeninhalt negativ sein?',
  umfang: 'Gesucht ist der Umfang, nicht der Flächeninhalt.',
  flaeche: 'Gesucht ist der Flächeninhalt, nicht der Umfang.',
  vierSeiten: 'Ein Rechteck hat vier Seiten. Hast du alle addiert?',
  quadrieren: 'Eine Zahl zu quadrieren heißt: Sie wird mit sich selbst multipliziert.',
  potenz: 'Eine Potenz bedeutet: Die Basis wird mehrmals mit sich selbst multipliziert.',
  halb: 'Achte auf den Faktor ½ in der Flächenformel.',
  zweitesProdukt: 'Welches Rechenzeichen steht bei der Determinante zwischen den beiden Produkten?',
  brueche: 'Brüche addierst du nicht, indem du Zähler und Nenner einzeln addierst.',
  kehrbruch: 'Beim Dividieren brauchst du den Kehrbruch des zweiten Bruchs.',
  aenderungOderWert: 'Lies noch einmal nach: Ist die Änderung oder der neue Wert gesucht?',
  richtung: 'Wird der Preis höher oder niedriger?',
  alterWert: 'Der Prozentsatz bezieht sich auf den ursprünglichen Betrag, nicht auf den neuen.',
  zweiteAenderung: 'Die zweite Änderung bezieht sich auf den schon veränderten Preis.',
  laengeOderQuadrat: 'Hast du schon die Länge oder erst ihr Quadrat berechnet?',
  grundmenge: 'Gehört deine Zahl zur Grundmenge?',
  minusVorQuadrat: 'Quadriere zuerst nur die Zahl für x: Gehört das Minuszeichen davor mit zum Quadrat?',
  negativeQuadrieren: 'Setze negative Zahlen in Klammern ein: Welches Vorzeichen hat dann ihr Quadrat?',
  potenzPotenzieren: 'Eine Potenz wird potenziert: Addierst oder multiplizierst du dann die Exponenten?',
  gaesteOderLeute: 'Gesucht sind alle Leute im Haus. Hast du auch die mitgezählt, die dort arbeiten?',
} as const;

const ganz = (n: number): Rational => makeRational(n, 1);
const durch = (n: number, d: number): Rational => makeRational(n, d);

/** Zahlparameter als exakter Wert; fehlt er oder ist er keine exakte Zahl, wird die Diagnose verworfen (siehe `speziell`). */
function wert(p: TaskParams, name: string): Rational {
  const v = p[name];
  if (typeof v === 'number' && Number.isInteger(v)) return ganz(v);
  if (typeof v === 'object' && v !== null && 'n' in v) return v;
  throw new Error(`Parameter ${name} ist keine exakte Zahl.`);
}

/** Ganze Zahlen aus den Parametern. */
function zahlen(p: TaskParams, ...namen: readonly string[]): number[] {
  return namen.map((name) => {
    const w = wert(p, name);
    if (w.d !== 1) throw new Error(`Parameter ${name} ist nicht ganzzahlig.`);
    return w.n;
  });
}

/** Typischer Fehlwert und die Diagnose dazu. */
type Fehlwert = readonly [Rational, string];
type Fehlwerte = (p: TaskParams, e: Rational) => readonly Fehlwert[];

const HALB: Fehlwerte = (_p, e) => [[mul(e, ganz(2)), DIAGNOSE.halb]];
const HALB_UMKEHR: Fehlwerte = (_p, e) => [[mul(e, durch(1, 2)), DIAGNOSE.halb]];
const HALB_ORIENTIERT: Fehlwerte = (_p, e) => [[mul(e, ganz(2)), DIAGNOSE.halb], [negate(e), DIAGNOSE.flaecheNegativ]];
const QUADRAT: Fehlwerte = (_p, e) => [[mul(e, e), DIAGNOSE.laengeOderQuadrat]];
const BETRAG: Fehlwerte = (_p, e) => [[negate(e), DIAGNOSE.betrag]];
const ZWEI_AENDERUNGEN = (p: TaskParams): readonly Fehlwert[] => {
  const [g, p1, p2] = zahlen(p, 'g', 'p1', 'p2') as [number, number, number];
  return [[durch(g * (100 + (p['erstMehr'] === true ? p1 - p2 : p2 - p1)), 100), DIAGNOSE.zweiteAenderung]];
};
const RECHTECKSFLAECHE: Fehlwerte = (p) => {
  const [a, b] = zahlen(p, 'a', 'b') as [number, number];
  return [[ganz(2 * (a + b)), DIAGNOSE.flaeche]];
};
/** Preis vor der Änderung gesucht: Der Prozentsatz wurde auf den neuen statt auf den alten Betrag bezogen. */
const alterBetrag = (g: number, p: Rational, mehr: boolean): readonly Fehlwert[] => {
  const anteil = mul(p, durch(1, 100));
  const neu = mul(ganz(g), add(ganz(1), mehr ? anteil : negate(anteil)));
  return [[mul(neu, add(ganz(1), mehr ? negate(anteil) : anteil)), DIAGNOSE.alterWert]];
};
const PREIS: Fehlwerte = (p) => {
  const [g, prozent] = zahlen(p, 'g', 'p') as [number, number];
  return [
    [durch(g * prozent, 100), DIAGNOSE.aenderungOderWert],
    [durch(g * (100 + (p['mehr'] === true ? -prozent : prozent)), 100), DIAGNOSE.richtung],
  ];
};
const ALTER_PREIS: Fehlwerte = (p) => alterBetrag(zahlen(p, 'g')[0]!, wert(p, 'p'), p['mehr'] === true);
/** Änderung statt neuem Wert oder umgekehrt (Rabatt, Preissteigerung). */
const AENDERUNG: Fehlwerte = (p) => {
  const [gw, pw] = [wert(p, 'gw'), wert(p, 'pw')];
  if (p['modus'] === 'neuer-preis') return [[pw, DIAGNOSE.aenderungOderWert]];
  if (p['modus'] === 'prozentwert') return [[add(gw, p['art'] === 'rabatt' ? negate(pw) : pw), DIAGNOSE.aenderungOderWert]];
  return [];
};
const operanden = (p: TaskParams, name: string): readonly Rational[] => p[name] as unknown as readonly Rational[];
const kehrwert = (x: Rational): Rational => makeRational(x.d, x.n);
const GETEILT: Fehlwerte = (p, e) => {
  const [a, b] = operanden(p, 'operanden') as readonly [Rational, Rational];
  return [[mul(a, b), DIAGNOSE.kehrbruch], [kehrwert(e), DIAGNOSE.kehrbruch]];
};
const BRUECHE_ADDIEREN: Fehlwerte = (p) => {
  const b = operanden(p, 'brueche');
  if (b.length !== 2 || (p['operationen'] as readonly string[])[0] !== '+') return [];
  return [[makeRational(b[0]!.n + b[1]!.n, b[0]!.d + b[1]!.d), DIAGNOSE.brueche]];
};
const BRUCHSUMMEN = ['gleichnamig-standard', 'gleichnamig-negative', 'gleichnamig-integer', 'ungleichnamig-standard', 'ungleichnamig-negative', 'ungleichnamig-integer', 'sachkontext-wanderung'];

/** Familien, bei denen ein Ergebnis das Quadrat einer gesuchten Länge sein kann. */
const LAENGEN = ['M09-PYT-01:hypotenuse', 'M09-PYT-01:kathete', 'M09-PYT-01:leiter', 'M09-PYT-01:raute-diagonalen', 'M09-PYT-02:term-auswerten', 'M09-RAU-01:flaechendiagonale', 'M09-RAU-01:raumdiagonale', 'M09-RAU-01:kante-aus-raumdiagonale', 'M09-RAU-01:pyramide-seitenhoehe', 'M09-VEK-01:betrag-eines-vektors', 'M09-VEK-01:streckenlaenge', 'M09-ANW-01:diagonal-durch-die-oeffnung'];
const je = (ids: readonly string[], f: Fehlwerte): Record<string, Fehlwerte> => Object.fromEntries(ids.map((id) => [id, f]));

/** Typische Fehlwerte aus den Parametern, Schlüssel „Familie:Variante“. */
const FEHLWERTE: Readonly<Record<string, Fehlwerte>> = {
  'M05-GEO-01:rechteck-umfang': (p) => {
    const [a, b] = zahlen(p, 'a', 'b') as [number, number];
    return [[ganz(a * b), DIAGNOSE.umfang], [ganz(a + b), DIAGNOSE.vierSeiten]];
  },
  'M05-GEO-01:quadrat-umfang': (p) => [[mul(wert(p, 'a'), wert(p, 'a')), DIAGNOSE.umfang]],
  'M05-GEO-02:rechteck-flaeche': RECHTECKSFLAECHE,
  'M05-GEO-02:sachaufgabe-flaeche': RECHTECKSFLAECHE,
  'M05-GEO-02:quadrat-flaeche': (p) => [[mul(wert(p, 'a'), ganz(4)), DIAGNOSE.flaeche], [mul(wert(p, 'a'), ganz(2)), DIAGNOSE.quadrieren]],
  ...je(['flaeche-rechtwinklig', 'flaeche-spitzwinklig', 'sachaufgabe', 'hoehe-ausserhalb', 'angaben-auswaehlen', 'einheiten-umrechnung'].map((v) => `M06-GEO-01:${v}`), HALB),
  ...je(['hoehe-gesucht', 'grundseite-gesucht'].map((v) => `M06-GEO-01:${v}`), HALB_UMKEHR),
  ...je(['flaeche-trapez', 'flaeche-rechtwinklig', 'sachaufgabe', 'einheiten-umrechnung', 'seite-aus-beziehung'].map((v) => `M06-GEO-03:${v}`), HALB),
  'M06-GEO-03:hoehe-gesucht': HALB_UMKEHR,
  ...je(['flaeche-raute', 'flaeche-drachenviereck', 'relevante-groessen', 'sachaufgabe', 'sachaufgabe-einheiten', 'teilstrecken-raute', 'teilstrecken-drachenviereck'].map((v) => `M06-GEO-04:${v}`), HALB),
  'M06-GEO-04:diagonale-gesucht': HALB_UMKEHR,
  'M07-DET-01:dreieck-vektoren': HALB_ORIENTIERT,
  'M07-DET-01:dreieck-punkte': HALB_ORIENTIERT,
  'M07-DET-01:grundstueck': HALB_ORIENTIERT,
  'M07-DET-01:determinante': (p) => {
    const [u, v] = [p['u'], p['v']] as unknown as [readonly number[], readonly number[]];
    return [[ganz(u[0]! * v[1]! + u[1]! * v[0]!), DIAGNOSE.zweitesProdukt]];
  },
  ...je(BRUCHSUMMEN.map((v) => `M06-FRAC-02:${v}`), BRUECHE_ADDIEREN),
  'M06-FRAC-03:division-zahl': GETEILT,
  'M06-FRAC-03:division-bruch': GETEILT,
  'M05-GW-02:quadratzahl': (p) => [[mul(wert(p, 'n'), ganz(2)), DIAGNOSE.quadrieren]],
  'M05-GW-02:potenzwert': (p) => [[mul(wert(p, 'a'), wert(p, 'n')), DIAGNOSE.potenz]],
  'M05-GW-06:betrag': BETRAG,
  'M05-GW-06:betrag-einer-summe': BETRAG,
  'M06-PROP-03:rabatt': AENDERUNG,
  'M06-PROP-03:preissteigerung': AENDERUNG,
  'M07-PRO-01:preiserhoehung': PREIS,
  'M07-PRO-01:preissenkung': PREIS,
  'M07-PRO-01:verminderter-grundwert': ALTER_PREIS,
  'M07-PRO-01:vermehrter-grundwert': ALTER_PREIS,
  'M07-PRO-01:ohne-mehrwertsteuer': (p) => alterBetrag(zahlen(p, 'netto')[0]!, wert(p, 'p'), true),
  'M07-PRO-01:zwei-aenderungen': ZWEI_AENDERUNGEN,
  'M07-ZIN-01:kapital-aus-endbetrag': (p) => alterBetrag(zahlen(p, 'k')[0]!, parseInput(String(p['p']), 'number').value, true),
  'M06-ALT-01:rabatt-auf-rabatt': (p) => [[add(wert(p, 'p'), wert(p, 'q')), DIAGNOSE.zweiteAenderung]],
  'M07-RUE-01:erst-rauf-dann-runter': (p) => [[add(add(ganz(100), wert(p, 'p')), negate(wert(p, 'q'))), DIAGNOSE.zweiteAenderung]],
  'M09-KRE-01:umfang-mit-pi': (p) => (p['dm'] === true ? [] : [[mul(wert(p, 'q'), wert(p, 'q')), DIAGNOSE.umfang]]),
  'M09-KRE-01:flaeche-mit-pi': (p) => [[mul(wert(p, 'q'), ganz(2)), DIAGNOSE.flaeche]],
  ...je(LAENGEN, QUADRAT),
  // y = ax² + t: Bei a < 0 und x > 0 wurde das Minus mitquadriert, bei a > 0 und x < 0 das Quadrat negativ gerechnet. Sind beide
  // negativ, führen beide Fehler zum selben Wert: keine Diagnose.
  'M08-FKT-01:funktionswert': (p) => {
    const [a, t, x] = zahlen(p, 'a', 't', 'x') as [number, number, number];
    const w = ganz(-a * x * x + t);
    return [...(a < 0 ? [[w, DIAGNOSE.minusVorQuadrat] as const] : []), ...(x < 0 ? [[w, DIAGNOSE.negativeQuadrieren] as const] : [])];
  },
  'M07-POT-02:potenz-potenzieren': (p) => {
    const [m, n] = zahlen(p, 'm', 'n') as [number, number];
    return [[ganz(m + n), DIAGNOSE.potenzPotenzieren]];
  },
  'M08-POT-01:exponent-gesucht': (p) => {
    const [m, e, n] = zahlen(p, 'm', 'e', 'n') as [number, number, number];
    return [[ganz(m + e - n), DIAGNOSE.potenzPotenzieren]];
  },
  // „Der verbotene Gast“: Anzahl der Gäste statt aller Leute im Haus.
  [`M08-BRG-01:${GESCHICHTE}wb-bruchmann-gaeste`]: (p) => {
    const [stuecke, jeGast] = zahlen(p, 'stuecke', 'jeGast') as [number, number];
    return [[durch(stuecke, jeGast), DIAGNOSE.gaesteOderLeute]];
  },
};

/** Falsche Antwortmöglichkeit als Klartext und die Diagnose dazu. */
type Fehlwahl = readonly [string, string];
const hoch = (v: string, n: number): string => (n === 1 ? v : `${v}${[...String(n)].map((z) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(z)]!).join('')}`);
const wertemenge = (werte: readonly number[]): string => `W={${[...new Set(werte)].sort((a, b) => a - b).join(';')}}`;

/** Typische falsche Antwortmöglichkeiten aus den Parametern, Schlüssel „Familie:Variante“. Verglichen wird ohne Leerzeichen und Malpunkte. */
const FEHLWAHLEN: Readonly<Record<string, (p: TaskParams) => readonly Fehlwahl[]>> = {
  'M08-POT-01:potenz-einer-klammer': (p) => {
    const [a, m, e] = zahlen(p, 'a', 'm', 'e') as [number, number, number];
    return [[`${a ** e}${hoch('x', m + e)}`, DIAGNOSE.potenzPotenzieren]];
  },
  'M08-POT-01:klammer-mal-potenz': (p) => {
    const [a, m, pp, e, b, n, q] = zahlen(p, 'a', 'm', 'p', 'e', 'b', 'n', 'q') as [number, number, number, number, number, number, number];
    return [[`${(-a) ** e * b}${hoch('x', m + e + n)}${hoch('y', pp + e + q)}`, DIAGNOSE.potenzPotenzieren]];
  },
  'M08-FKT-01:wertemenge': (p) => {
    const [s, t] = zahlen(p, 's', 't') as [number, number];
    const xs = p['xs'] as readonly number[];
    return [
      [wertemenge(xs.map((x) => s * x * Math.abs(x) + t)), DIAGNOSE.negativeQuadrieren],
      ...(s < 0 ? [[wertemenge(xs.map((x) => x * x + t)), DIAGNOSE.minusVorQuadrat] as const] : []),
    ];
  },
};

/** Aufgaben, deren Ergebnis selbst der Wert einer Quadratwurzel ist. */
const WURZELWERT: ReadonlySet<string> = new Set(['M09-WUR-01:wurzel-berechnen', 'M09-WUR-01:wurzel-aus-bruch', 'M09-WUR-02:quotient-von-wurzeln', 'M09-WUR-02:produkt-von-wurzeln', 'M09-ERG-01:wurzel-aus-quadrat']);

/** Hier bedeutet der umgekehrte Bruch keinen Vertauschungsfehler, sondern eine übersehene Regel (Denkanstoß passt besser). */
const KEIN_KEHRWERT: ReadonlySet<string> = new Set(['M07-POT-01', 'M08-GER-01:orthogonal', 'M09-LIN-02:orthogonale-steigung']);

const EINHEIT_VARIANTEN: Readonly<Record<string, readonly string[]>> = {
  'M05-GRO-03': ['verschiedene-einheiten', 'sachaufgabe', 'tabelle', 'mehrschrittig'],
  'M05-GRO-05': ['dreisatz-tabelle', 'dreisatz-einheiten'],
  'M05-GEO-01': ['zaun-einheiten'],
  'M05-GEO-02': ['sachaufgabe-fliesen', 'umrechnung-flaeche', 'einheiten-gemischt'],
  'M05-GEO-03': ['einheiten-einfach', 'mehrstufig-einheiten', 'sachaufgabe-grundstueck'],
  'M06-GEO-01': ['einheiten-umrechnung'],
  'M06-GEO-02': ['einheiten-umrechnung'],
  'M06-GEO-03': ['einheiten-umrechnung', 'umkehr-mit-einheiten'],
  'M06-GEO-04': ['sachaufgabe-einheiten'],
  'M06-GEO-05': ['giebelwand-einheiten'],
  'M06-GEO-06': ['wuerfel-umrechnung', 'quader-netz-einheiten'],
  'M06-PROP-02': ['dreisatz-tabelle', 'dreisatz-einheiten'],
  'M07-ZEH-02': ['stapel', 'umrechnen-vorsilben'],
  'M05-GW-09': ['dezi-und-zentiliter', 'dezimal-hohlmasse', 'hohlmasse-gemischt', 'becher-fuellen'],
  'M06-GW-13': ['verschiedene-einheiten', 'aquarium-in-liter', 'wasserstand'],
  'M09-ANW-01': ['radumdrehungen'],
};

/** Diagnose bei einem Ergebnis, das um eine Zehnerpotenz danebenliegt; Schlüssel „Familie“ oder „Familie:Variante“. */
const ZEHNERPOTENZ: Readonly<Record<string, string>> = {
  'M05-GRO-02': DIAGNOSE.einheit,
  'M05-GW-13': DIAGNOSE.einheit,
  'M06-GW-12': DIAGNOSE.einheit,
  ...Object.fromEntries(Object.entries(EINHEIT_VARIANTEN).flatMap(([id, vs]) => vs.map((v) => [`${id}:${v}`, DIAGNOSE.einheit]))),
  'M05-GRO-04': DIAGNOSE.massstab,
  'M09-FLA-01:plan-und-wirklichkeit': DIAGNOSE.massstab,
  'M06-GW-09': DIAGNOSE.groessenordnung,
};

/** Liegt x um den Faktor 10, 100 … 1 000 000 (oder dessen Kehrwert) neben e? */
function zehnerpotenzDaneben(x: Rational, e: Rational): boolean {
  if (x.n === 0 || e.n === 0) return false;
  let [gross, klein] = [BigInt(x.n) * BigInt(e.d), BigInt(e.n) * BigInt(x.d)];
  if ((gross < 0n ? -gross : gross) < (klein < 0n ? -klein : klein)) [gross, klein] = [klein, gross];
  for (let i = 0; i < 6; i++) {
    klein *= 10n;
    if (gross === klein) return true;
  }
  return false;
}

/** Genau eine Diagnose oder keine: Verschiedene passende Diagnosen heben sich auf. */
const eindeutig = (texte: readonly string[]): string | null => (new Set(texte).size === 1 ? texte[0]! : null);

function speziell(task: MathTask, x: Rational): string | null {
  const f = FEHLWERTE[`${task.generatorId}:${task.variant}`];
  if (f === undefined) return null;
  try {
    return eindeutig(f(task.params, task.expected).filter(([w]) => valueEq(w, x)).map(([, text]) => text));
  } catch {
    return null; // Parameter nicht exakt oder Wert außerhalb des Zahlbereichs: keine Diagnose
  }
}

/** Diagnose zu einer falschen Antwortmöglichkeit; nur, wenn sie genau dem Ergebnis eines typischen Fehlers entspricht. */
function wahlDiagnose(raw: string, task: MathTask): string | null {
  const f = FEHLWAHLEN[`${task.generatorId}:${task.variant}`];
  const wahl = task.choices?.find((c) => c.id === raw.trim());
  if (f === undefined || wahl === undefined) return null;
  const text = wahl.text.replace(/[\s·]/g, '').replaceAll('−', '-');
  try {
    return eindeutig(f(task.params).filter(([w]) => w === text).map(([, d]) => d));
  } catch {
    return null; // Parameter nicht exakt: keine Diagnose
  }
}

/** Diagnose für Aufgaben mit genau einem Zahlenwert (Zahl, Bruch, gemischte Zahl, Lösungsmenge). */
function zahlDiagnose(task: MathTask, eingabe: ParsedInput, e: Rational): string | null {
  const x = eingabe.value;
  const id = task.generatorId;
  const schluessel = `${id}:${task.variant}`;
  if (x.n < 0 && WURZELWERT.has(schluessel)) return WURZEL_NEGATIV;
  if (schluessel === 'M09-WUR-01:gleichung-umstellen' && valueEq(x, negate(e))) return DIAGNOSE.positiveLoesung;
  if (schluessel === 'M05-KOS-01:koordinate-ablesen') {
    const andere = wert(task.params, task.params['fragX'] === true ? 'y' : 'x');
    // Bei (3|−3) ist nicht entscheidbar, ob die Koordinate oder das Vorzeichen verwechselt wurde.
    if (valueEq(x, andere)) return valueEq(andere, negate(e)) ? null : DIAGNOSE.koordinatenVertauscht;
  }
  const besonders = speziell(task, x);
  if (besonders !== null) return besonders;
  if (e.n !== 0 && valueEq(x, negate(e))) return DIAGNOSE.vorzeichen;
  if (eingabe.kind === 'fraction' && x.d !== 1 && e.d !== 1 && valueEq(x, kehrwert(e)) && !KEIN_KEHRWERT.has(id) && !KEIN_KEHRWERT.has(schluessel)) return DIAGNOSE.kehrwert;
  const zehner = ZEHNERPOTENZ[schluessel] ?? ZEHNERPOTENZ[id];
  return zehner !== undefined && zehnerpotenzDaneben(x, e) ? zehner : null;
}

function paarDiagnose(raw: string, e: { readonly x: Rational; readonly y: Rational }): string | null {
  const [x, y] = raw.split('|').map((t) => parseInput(t, 'number').value) as [Rational, Rational];
  if (valueEq(x, e.x)) return DIAGNOSE.yFalsch;
  if (valueEq(y, e.y)) return DIAGNOSE.xFalsch;
  return eindeutig([
    ...(valueEq(x, e.y) && valueEq(y, e.x) ? [DIAGNOSE.koordinatenVertauscht] : []),
    ...(valueEq(x, negate(e.x)) && valueEq(y, negate(e.y)) ? [DIAGNOSE.vorzeichenBeide] : []),
  ]);
}

function felderDiagnose(raw: string, werte: readonly Rational[]): string | null {
  const x = raw.split(';').map((t) => parseInput(t, 'number').value);
  if (x.length === 2 && valueEq(x[0]!, werte[1]!) && valueEq(x[1]!, werte[0]!)) return DIAGNOSE.felderVertauscht;
  return x.length > 1 && x.filter((w, i) => !valueEq(w, werte[i]!)).length === 1 ? DIAGNOSE.einFeld : null;
}

/** Eine Zahl löst die Gleichung, liegt aber nicht in der Grundmenge (M06-GW-19: x + b = c bzw. a · x = c). */
function ausserhalbDerGrundmenge(task: MathTask, x: Rational): boolean {
  if (task.generatorId !== 'M06-GW-19') return false;
  const p = task.params;
  const links = 'a' in p ? mul(wert(p, 'a'), x) : add(x, wert(p, 'b'));
  return valueEq(links, wert(p, 'c'));
}

/** Gemischte Zahl „[-]g|z|n“ als Wert; Zahl und Bruch wie im Eingabevertrag. */
function gemischt(raw: string): ParsedInput {
  const text = raw.trim().replaceAll('−', '-');
  if (!text.includes('|')) return parseInput(text, 'fraction');
  const minus = text.startsWith('-');
  const [g, z, n] = (minus ? text.slice(1) : text).split('|').map(Number) as [number, number, number];
  const betrag = makeRational(g * n + z, n);
  const value = minus ? negate(betrag) : betrag;
  // Kein reiner Bruch: Vertauschte Zähler und Nenner sind hier nicht erkennbar.
  return { value, kind: 'decimal', originalNumerator: value.n, originalDenominator: 1 };
}

function diagnose(raw: string, task: MathTask): string | null {
  const e = task.eingabe;
  switch (task.answerType) {
    case 'number':
    case 'fraction':
      return zahlDiagnose(task, parseInput(raw, task.answerType), task.expected);
    case 'mixed':
      return zahlDiagnose(task, gemischt(raw), task.expected);
    case 'solution_set': {
      if (raw.trim() === '{}' || e?.art !== 'loesungsmenge') return null;
      const x = parseInput(raw, 'number');
      if (e.wert === null) return ausserhalbDerGrundmenge(task, x.value) ? DIAGNOSE.grundmenge : null;
      return zahlDiagnose(task, x, e.wert);
    }
    case 'pair':
      return task.expectedPair === undefined ? null : paarDiagnose(raw, task.expectedPair);
    case 'fields':
      return e?.art === 'felder' ? felderDiagnose(raw, e.werte) : null;
    case 'grid': {
      if (e?.art !== 'gitter') return null;
      const gesetzt = new Set(raw.trim().split(';'));
      return e.punkte.every((p) => gesetzt.has(`${p.y}|${p.x}`)) ? DIAGNOSE.koordinatenVertauscht : null;
    }
    case 'single_choice':
      return wahlDiagnose(raw, task);
    default:
      return null;
  }
}

/** Beide Ränder eines Intervalls stimmen: Dann nennt die Antwortprüfung schon die Klammern. */
function raenderStimmen(raw: string, task: MathTask): boolean {
  const i = task.expectedInterval;
  if (i === undefined) return false;
  const [links, rechts] = raw.trim().replaceAll('−', '-').slice(1, -1).split(';') as [string, string];
  const gleich = (t: string, r: Rational | null): boolean => (t.endsWith('∞') ? r === null : r !== null && valueEq(parseInput(t, 'number').value, r));
  return gleich(links, i.links) && gleich(rechts, i.rechts);
}

/** Denkanstoß zur Familie und Variante; null = allgemeine Meldung. */
export function denkanstoss(task: MathTask): string | null {
  const familie = DENKANSTOESSE[task.generatorId];
  if (familie === undefined) return null;
  if (task.variant.startsWith(GESCHICHTE)) {
    return GESCHICHTE_EIGEN[task.variant.slice(GESCHICHTE.length)] ?? (GESCHICHTE_SICHER.has(task.generatorId) ? familie.alle : null);
  }
  const eigen = familie.varianten?.[task.variant];
  const text = eigen === undefined ? familie.alle : eigen;
  if (text !== ZAHLENSTRAHL || task.figure?.kind !== 'zahlengerade') return text;
  const beschriftet = new Set(task.figure.beschriftungen.map((b) => b.text));
  return beschriftet.has('0') && beschriftet.has('1') ? ZAHLENSTRAHL_0_1 : text;
}

/** Text für eine falsche Antwort oder null, wenn die Meldung der Antwortprüfung stehen bleibt. */
export function rueckmeldung(raw: string, task: MathTask, ergebnis: ValidationResult): string | null {
  if (ergebnis.state !== 'incorrect') return null;
  if (task.eingabe?.art === 'bereich' || task.eingabe?.art === 'gegenbeispiel') return null;
  if (task.answerType === 'interval' && raenderStimmen(raw, task)) return null;
  return diagnose(raw, task) ?? denkanstoss(task);
}

/** Ergebnis der Antwortprüfung mit hilfreicher Meldung; `state` bleibt unverändert. */
export function mitRueckmeldung(raw: string, task: MathTask, ergebnis: ValidationResult): ValidationResult {
  const message = rueckmeldung(raw, task, ergebnis);
  return message === null ? ergebnis : { ...ergebnis, message };
}
