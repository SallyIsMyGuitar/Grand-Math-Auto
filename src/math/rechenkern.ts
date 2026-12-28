// Mathematischer Kern einer Aufgabe (QM-E3): erkennt Aufgaben, die sich nur in der Einkleidung unterscheiden.
//
// Der Fingerprint (fingerprint.ts) beschreibt den präsentierten Inhalt. „Ben legt 8000 € zu 5 % an“ und „David legt 8000 €
// zu 5 % an“ haben deshalb verschiedene Fingerprints, verlangen aber dieselbe Rechnung. Der Rechenkern besteht aus
// Generatorfamilie, Variante (Operation, gesuchte Größe und Rechenrichtung), den mathematischen Parametern, den Zahlen des
// Aufgabentexts und dem Ergebnis. Nicht dazu gehören Namen, Waren, Sachkontexte, Drehlagen von Skizzen, falsche
// Antwortmöglichkeiten und das Generatorniveau. Gleiche Ergebnisse allein machen zwei Aufgaben nie gleich, weil Parameter
// und Zahlen mit eingehen. Bewertet wird aus strukturierten Daten; der Aufgabentext liefert nur seine Zahlen, und nur
// Aufgaben ganz ohne Zahlen und Parameter werden über den Wortlaut unterschieden.
import type { MathTask } from './types';

/** Parameter, die in allen Familien nur Einkleidung oder Darstellung beschreiben. */
const EINKLEIDUNG: ReadonlySet<string> = new Set([
  'wer', 'name', 'namen', 'ding', 'ware', 'stueck', 'kontext', 'leute', 'titel', 'zaehlwort', 'gruppe',
  'drehung', 'dreh', 'spiegeln',
  'optionen', 'falsch', 'andere', 'angebotene_regeln', 'gleichungen', 'kennungen', 'ordnung', 'reihenfolge',
]);

/** Weitere reine Darstellungsparameter einzelner Familien. */
const EINKLEIDUNG_JE_FAMILIE: Readonly<Record<string, readonly string[]>> = {
  'M06-GEO-01': ['basis'],
  'M06-GEO-02': ['basis'],
  'M05-GRO-05': ['einheit'],
  'M06-PROP-01': ['einheit'],
  'M06-PROP-02': ['einheit'],
  'M06-PROP-03': ['einheit'],
  'M06-GEO-06': ['netz'],
  'M05-FIG-02': ['seite'],
  'M07-IND-02': ['einheit'],
};

/** Vertauschbare Angaben: Umfang und Flächeninhalt eines Rechtecks 14 cm × 15 cm und 15 cm × 14 cm sind dieselbe Rechnung. */
const VERTAUSCHBAR: Readonly<Record<string, readonly string[]>> = {
  'M05-GEO-01|rechteck-umfang': ['a', 'b'],
  'M05-GEO-02|rechteck-flaeche': ['a', 'b'],
  'M06-GEO-04|flaeche-raute': ['e', 'f'],
  'M06-GEO-04|flaeche-drachenviereck': ['e', 'f'],
  'M06-GEO-06|quader-schraegbild': ['a', 'b', 'c'],
  'M06-GEO-06|netz-quader': ['a', 'b', 'c'],
};

/** Alle Zahlen eines Texts, unabhängig von Reihenfolge und Schreibweise (4,50 = 4,5); Klassennamen wie 7b zählen nicht. */
function zahlen(text: string | null): string[] {
  const t = (text ?? '')
    .replace(/\b\d{1,2}[a-e]\b/g, '')
    .replace(/\{,\}/g, ',')
    .replace(/(\d)(?:\\,|[\u202f\u00a0])(?=\d{3})/g, '$1');
  return (t.match(/\d+(?:,\d+)?/g) ?? []).map((z) => String(Number(z.replace(',', '.')))).sort();
}

function ergebnis(t: MathTask): unknown {
  if (t.answerType === 'single_choice') {
    const c = t.choices?.find((x) => x.id === t.expectedChoiceId);
    return c?.figure ? null : (c?.formula ?? c?.text ?? null);
  }
  const e = t.eingabe;
  if (e?.art === 'felder') return e.werte;
  if (e?.art === 'gitter') return e.punkte;
  if (e?.art === 'loesungsmenge') return e.wert;
  if (e?.art === 'reihenfolge') return e.schritte.map((s) => s.formel ?? s.text).sort();
  if (e?.art === 'luecken') return e.bausteine.map((b) => b.formel ?? b.text).sort();
  return t.expectedPair ?? t.expectedInterval ?? t.expected;
}

/** Schlüssel des mathematischen Kerns: gleich genau dann, wenn dieselbe Rechnung verlangt wird. */
export function rechenkern(t: MathTask): string {
  const ohne = new Set(EINKLEIDUNG_JE_FAMILIE[t.generatorId] ?? []);
  const params: Record<string, unknown> = {};
  for (const k of Object.keys(t.params).sort()) if (!EINKLEIDUNG.has(k) && !ohne.has(k)) params[k] = t.params[k];
  const tausch = VERTAUSCHBAR[`${t.generatorId}|${t.variant}`];
  if (tausch) {
    params['#'] = tausch.map((k) => JSON.stringify(params[k])).sort();
    for (const k of tausch) delete params[k];
  }
  const text = zahlen(t.prompt);
  const formel = zahlen(t.promptFormula);
  const wortlaut = text.length + formel.length === 0 && Object.keys(params).length === 0 ? t.prompt : null;
  return JSON.stringify([t.generatorId, t.variant, params, text, formel, ergebnis(t), wortlaut]);
}
