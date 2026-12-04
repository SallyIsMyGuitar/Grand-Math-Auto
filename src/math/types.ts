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

/**
 * Antworttyp: Zahl, strukturierter Bruch mit Zähler und Nenner oder genau eine
 * von mehreren vorgegebenen Antwortmöglichkeiten (Single Choice, P2.2.2).
 */
export type AnswerType = 'number' | 'fraction' | 'single_choice';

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

/**
 * Exakte rationale Zahl in kanonischer Form: ggT(n, d) = 1, d > 0,
 * |n| ≤ 10^9 und d ≤ 10^9 (siehe rational.ts). JSON-kompatibel (Number-Komponenten).
 */
export interface Rational {
  readonly n: number;
  readonly d: number;
}

/**
 * Rationale Darstellung ohne Kanonisierungsgarantie (z. B. Ergebnis von
 * expandTo): Zähler und Nenner sind sichere ganze Zahlen, der Nenner ist ≠ 0,
 * die Darstellung kann ungekürzt sein.
 */
export interface Fraction {
  readonly n: number;
  readonly d: number;
}

/**
 * Deklarative Abbildung gleich großer Teilflächen (rechteckiges Raster).
 * Die Teilflächen sind zeilenweise von links nach rechts, von oben nach unten
 * ab 0 nummeriert; `gefaerbt` enthält die Nummern der eingefärbten Teilflächen
 * (aufsteigend, ohne Doppelungen). Gesamtzahl der Teilflächen: zeilen · spalten.
 * Vollständig aus den mathematischen Parametern abgeleitet, JSON-kompatibel.
 */
export interface TeilflaechenFigure {
  readonly kind: 'teilflaechen-raster';
  readonly zeilen: number;
  readonly spalten: number;
  readonly gefaerbt: readonly number[];
}

/**
 * Deklarative Tabelle ohne Renderer (P2.2.2): Spaltenüberschriften und Zeilen
 * als reine Textzellen. Alle Inhalte sind aus den mathematischen Parametern
 * abgeleitet; JSON-kompatibel.
 */
export interface TabelleFigure {
  readonly kind: 'tabelle';
  readonly spalten: readonly string[];
  readonly zeilen: readonly (readonly string[])[];
}

/** Optionale Abbildung einer Aufgabe: Teilflächen-Raster oder Tabelle. */
export type TaskFigure = TeilflaechenFigure | TabelleFigure;

/**
 * Eine Antwortmöglichkeit einer Single-Choice-Aufgabe. `id` ist eine stabile,
 * von der Präsentationsreihenfolge abgeleitete Kennung (A, B, C, D); der
 * Anzeigetext steht in `text`.
 */
export interface AnswerChoice {
  readonly id: string;
  readonly text: string;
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
  /**
   * Stabiler Fingerprint des präsentierten Aufgabeninhalts (16 Hex-Zeichen):
   * prompt, promptFormula, figure, answerType, requiredForm, targetDenominator
   * und die Antwortmöglichkeiten (choices, nur Anzeigetexte in
   * Präsentationsreihenfolge). Unabhängig von Seed, Generator-ID, Stufe,
   * Variante und von der ID der richtigen Antwort.
   */
  readonly fingerprint: string;
  /** Mathematisch relevante, kanonisierte Parameter. */
  readonly params: TaskParams;
  /** Aufgabenvariante (stabil, z. B. 'standard', 'sachkontext-temperatur'). */
  readonly variant: string;
  /**
   * Aufgabentext (Klartext, ohne HTML, ohne Formelsyntax): Anweisung bzw.
   * Sachkontext. Der mathematische Ausdruck steht – sofern vorhanden – nur in
   * `promptFormula` und nicht zusätzlich im Klartext (keine doppelte Darstellung).
   */
  readonly prompt: string;
  /** KaTeX-Darstellung des Aufgabenausdrucks (amtliche Darstellung), sonst null. */
  readonly promptFormula: string | null;
  /** Optionale deklarative Abbildung (null, wenn die Aufgabe keine hat). */
  readonly figure: TaskFigure | null;
  readonly answerType: AnswerType;
  /**
   * Erwarteter mathematischer Wert (exakt, kanonisch) bei `number` und
   * `fraction`. Bei `single_choice` ist `expected` der 0-basierte Index der
   * richtigen Antwortmöglichkeit in `choices` (ganze Zahl); maßgeblich für die
   * Validierung ist dort `expectedChoiceId`.
   */
  readonly expected: Rational;
  readonly requiredForm: RequiredForm;
  /** Zielnenner, falls requiredForm === 'fraction_denominator'. */
  readonly targetDenominator: number | null;
  /**
   * Antwortmöglichkeiten in Präsentationsreihenfolge (nur `single_choice`),
   * sonst null. Genau eine davon ist richtig; die Reihenfolge ist deterministisch
   * aus dem Seed abgeleitet.
   */
  readonly choices: readonly AnswerChoice[] | null;
  /** Stabile ID der richtigen Antwortmöglichkeit (nur `single_choice`), sonst null. */
  readonly expectedChoiceId: string | null;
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
