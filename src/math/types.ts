// Gemeinsame mathematische Datentypen der Aufgabengeneratoren (P2.2.1).
// Rein technischer Vertrag, unabhängig von Phaser, HUD und Spielwelt.

export type GeneratorId = string;
export type TopicId = string;

/** Jahrgangsstufe laut LehrplanPLUS (hier: 5 oder 6). */
export type Grade = 5 | 6;

/** Didaktische Schwierigkeitsstufe: 1 Grundlagen, 2 Anwendung, 3 Vernetzung. */
export type DifficultyLevel = 1 | 2 | 3;

/**
 * Profilzuordnung. Alle Generatoren dieses Pakets sind für sämtliche
 * mathematischen Profile verfügbar; eine Profiltrennung gibt es erst ab
 * Jahrgangsstufe 7 (I bzw. II/III).
 */
export type ProfileAssignment = 'alle';

/** Antworttyp: Zahl oder strukturierter Bruch mit Zähler und Nenner. */
export type AnswerType = 'number' | 'fraction';

/**
 * Geforderte Darstellungsform der Antwort.
 * - 'integer': Ergebnis muss als ganze Zahl eingegeben werden.
 * - 'fraction_reduced': Ergebnis muss als vollständig gekürzter Bruch
 *   (oder ganze Zahl) eingegeben werden.
 * - 'fraction_denominator': Ergebnis muss als Bruch mit dem im Task
 *   angegebenen Zielnenner eingegeben werden (ungekürzt zulässig).
 * - 'any': keine Formforderung; wertgleiche Darstellungen sind korrekt.
 */
export type RequiredForm =
  | 'integer'
  | 'fraction_reduced'
  | 'fraction_denominator'
  | 'any';

/** Ergebniszustand der Antwortvalidierung. */
export type ValidationState = 'correct' | 'needs_form' | 'incorrect' | 'invalid_input';

/** Exakte rationale Zahl; kanonisch: ggT(n, d) = 1, d > 0. */
export interface Rational {
  readonly n: number;
  readonly d: number;
}

/** Ein Rechenschritt einer Musterlösung (Text und Formel getrennt). */
export interface SolutionStep {
  readonly text: string;
  readonly formula: string | null;
}

/** Gestufte Hilfestellung. */
export interface Hint {
  readonly text: string;
  readonly formula: string | null;
}

/** Parameterwert einer Aufgabe (Zahl, Bruch oder Text). */
export type TaskParamValue = number | Rational | string | boolean | null;

/**
 * Kanonisierte mathematische Aufgabenparameter. Basis des Fingerprints
 * und des späteren Speicherungsdatenvertrags; JSON-kompatibel.
 */
export type TaskParams = Readonly<Record<string, TaskParamValue | readonly TaskParamValue[]>>;

/** Vollständige Aufgabe gemäß Generatorvertrag. */
export interface MathTask {
  readonly generatorId: GeneratorId;
  readonly topicId: TopicId;
  readonly grade: Grade;
  readonly profile: ProfileAssignment;
  readonly difficulty: DifficultyLevel;
  readonly seed: string;
  /** Stabiler kanonischer Aufgabenfingerprint (16 Hex-Zeichen). */
  readonly fingerprint: string;
  /** Mathematisch relevante, kanonisierte Parameter. */
  readonly params: TaskParams;
  /** Aufgabenvariante (stabil, z. B. 'standard', 'sachkontext-temperatur'). */
  readonly variant: string;
  /** Klartext-Aufgabenstellung (ohne HTML, ohne Formelsyntax). */
  readonly prompt: string;
  /** Optionale KaTeX-Darstellung der Aufgabenstellung. */
  readonly promptFormula: string | null;
  readonly answerType: AnswerType;
  /** Erwarteter mathematischer Wert (exakt, kanonisch). */
  readonly expected: Rational;
  readonly requiredForm: RequiredForm;
  /** Zielnenner, falls requiredForm === 'fraction_denominator'. */
  readonly targetDenominator: number | null;
  /** Alle Aufgaben dieses Pakets: ohne Taschenrechner. */
  readonly calculatorAllowed: false;
  readonly hint1: Hint;
  readonly hint2: Hint;
  readonly solution: readonly SolutionStep[];
}

/** Eingabe für einen Generator: deterministisch, ohne Weltbezug. */
export interface GeneratorRequest {
  readonly level: DifficultyLevel;
  readonly seed: string;
}

export interface GeneratorDefinition {
  readonly generatorId: GeneratorId;
  readonly topicId: TopicId;
  readonly grade: Grade;
  readonly generate: (request: GeneratorRequest) => MathTask;
}
