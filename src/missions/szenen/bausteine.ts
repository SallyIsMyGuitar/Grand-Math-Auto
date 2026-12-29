// Bausteine für Szenen-Einkleider (NS-1): je Aufgabenart eine Fabrik, die aus Ortsdaten einen Einkleider baut.
// Alle Texte entstehen aus den kanonischen Parametern der erzeugten Aufgabe; nichts wird neu gerechnet außer
// Kontrollwerten für die Plausibilität (z. B. Preis je Stück).

import { MINUS } from '../../math/formatting';
import { ratToNumber } from '../../math/geometry';
import type { BaumdiagrammFigure, MathTask, Rational, SolutionStep, TaskParamValue } from '../../math/types';
import { convertQuantity, getUnit, kindOf, maszzahlText, unitTex } from '../../math/units';
import { geldText } from '../../math/generators/groHelpers';
import type { Einkleider, Einkleidung } from './einkleidung';
import { antwortHinweis } from './einkleidung';

// ---------------------------------------------------------------------------
// Hilfen
// ---------------------------------------------------------------------------

type Param = TaskParamValue | readonly TaskParamValue[] | undefined;

const istRational = (v: Param): v is Rational =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && typeof (v as Rational).n === 'number' && typeof (v as Rational).d === 'number';

/** Zahlwert eines Parameters (Zahl oder Bruch), sonst NaN. */
export function zahl(v: Param): number {
  if (typeof v === 'number') return v;
  if (istRational(v)) return ratToNumber(v);
  return Number.NaN;
}

function rational(v: Param): Rational | null {
  if (typeof v === 'number') return { n: v, d: 1 };
  return istRational(v) ? v : null;
}

/** Größenangabe im Klartext: Geld als „8 €“ oder „2,50 €“, sonst „2,5 kg“. */
export function angabe(wert: Rational | number, einheit: string): string {
  const r = typeof wert === 'number' ? { n: wert, d: 1 } : wert;
  return einheit === '€' ? `${geldText(r)} €` : `${maszzahlText(r)} ${einheit}`;
}

/** Ganze Zahl mit echtem Minuszeichen („−5“). */
export function vz(n: number): string {
  return n < 0 ? `${MINUS}${-n}` : String(n);
}

/** Anzahl mit Nomen im Singular oder Plural („1 Breze“, „4 Brezen“). */
export function stk(n: number, sg: string, pl: string): string {
  return `${n} ${n === 1 ? sg : pl}`;
}

const param = (t: MathTask, k: string): Param => t.params[k];

/** Plausibler Bereich [min, max] in einer Bezugseinheit, z. B. [100, 5000, 'g']. */
export type Bereich = readonly [number, number, string];

/** Liegen alle Werte (in `einheit`) im Bereich? Andere Größenart: nein. */
function imBereich(werte: readonly number[], einheit: string, b: Bereich | undefined): boolean {
  if (b === undefined) return true;
  if (kindOf(einheit) !== kindOf(b[2])) return false;
  return werte.every((w) => {
    const r = convertQuantity({ n: Math.round(w * 1000), d: 1000 }, einheit, b[2]);
    const x = r.n / r.d;
    return x >= b[0] && x <= b[1];
  });
}

// ---------------------------------------------------------------------------
// Dreisatz (M05-GRO-05 Niveau 1, M06-PROP-02 Niveau 1)
// ---------------------------------------------------------------------------

export interface DreisatzKontext {
  /** Einheit der Angabe; muss zur erzeugten Aufgabe passen (€, kg, ℓ, m, min). */
  readonly einheit: string;
  readonly ding: string;
  readonly mehrzahl: string;
  /** „eine Breze“, „einen Sack“, „ein Glas“ (Akkusativ, für „Wie viel kostet …“ bzw. „auf … herunter“). */
  readonly eins: string;
  /** Satz, der die direkte Proportionalität festlegt („Alle Brezen kosten gleich viel.“). */
  readonly gleich: string;
  /** Angabe mit gegebener Anzahl, z. B. (a, w) => `${a} kosten ${w}.` */
  readonly satz: (anzahl: string, wert: string) => string;
  /** Frage nach der gesuchten Anzahl, z. B. (a) => `Wie viel kosten ${a}?` */
  readonly frage: (anzahl: string) => string;
  /** Frage nach einem Stück, z. B. „Wie viel kostet eine Breze?“ */
  readonly frageEins: string;
  /** Plausibler Wert für ein Stück in der Einheit (einschließlich). */
  readonly jeStueck: readonly [number, number];
}

/** Nennt in Hinweisen und Rechenschritten das Stück der Szene statt des Generatorkontexts („auf eine Tasse“ statt „auf einen Beutel“). */
const stueckDerSzene = (text: string, k: DreisatzKontext): string => text.replace(/\b(auf|für) (?:eine Dose|einen Beutel|eine Stange|eine Runde|einen Eimer)(?![\wäöüß])/g, (_g, wort: string) => `${wort} ${k.eins}`);

/** Ersetzt das Zählwort am Anfang einer Dreisatz-Formel („4\ \text{Hefte}“) durch das Zählwort der Szene. */
function dreisatzFormeln(solution: readonly SolutionStep[], k: DreisatzKontext): SolutionStep[] {
  return solution.map((s) => {
    if (s.formula === null) return s;
    const formula = s.formula.replace(/^(\d+)\\ \\text\{[^}]*\}/, (_g, n: string) => `${n}\\ ${unitTex(Number(n) === 1 ? k.ding : k.mehrzahl)}`);
    return { ...s, formula };
  });
}

export function dreisatz(kontexte: readonly DreisatzKontext[]): Einkleider {
  return (t, rand) => {
    if (t.difficulty !== 1) return null;
    const einheit = param(t, 'einheit');
    let n1: number;
    let n2: number | null;
    let gesamt1: Rational;
    let jeStueck: number;
    if (t.generatorId === 'M05-GRO-05') {
      n1 = zahl(param(t, 'menge1'));
      n2 = zahl(param(t, 'menge2'));
      gesamt1 = rational(param(t, 'wert1'))!;
      jeStueck = ratToNumber(gesamt1) / n1;
      if (n1 === n2) return null; // gleiche Anzahl gefragt wie gegeben: keine echte Dreisatzaufgabe
    } else if (t.generatorId === 'M06-PROP-02') {
      n1 = zahl(param(t, 'n1'));
      n2 = t.variant === 'dreisatz-einheit' ? null : zahl(param(t, 'n2'));
      gesamt1 = rational(param(t, 'gesamt1'))!;
      jeStueck = zahl(param(t, 'wert'));
    } else {
      return null;
    }
    if (n1 < 2 || (n2 !== null && n2 < 2)) return null;
    const passend = kontexte.filter((k) => k.einheit === einheit && jeStueck >= k.jeStueck[0] && jeStueck <= k.jeStueck[1]);
    if (passend.length === 0) return null;
    const k = rand.pick(passend);
    const a1 = stk(n1, k.ding, k.mehrzahl);
    const w1 = angabe(gesamt1, k.einheit);
    const solution = dreisatzFormeln(t.solution, k).map((z) => ({ ...z, text: stueckDerSzene(z.text, k) }));
    if (n2 === null) {
      const ergebnis = angabe(rational(param(t, 'wert'))!, k.einheit);
      solution[solution.length - 1] = { text: `Auf ${k.eins} entfallen ${ergebnis}. Das ist zugleich der Proportionalitätsfaktor der Zuordnung.`, formula: null };
      return {
        prompt: `${k.gleich} ${k.satz(a1, w1)} ${k.frageEins} Gib das Ergebnis in ${k.einheit} an.`,
        hint1: {
          text: `Rechne die Angabe für ${a1} auf ${k.eins} herunter. Weil die Zuordnung direkt proportional ist, teilst du dazu die Angabe für alle ${a1} durch ${n1}.`,
          formula: null,
        },
        solution,
      };
    }
    return {
      prompt: `${k.gleich} ${k.satz(a1, w1)} ${k.frage(stk(n2, k.ding, k.mehrzahl))} Gib das Ergebnis in ${k.einheit} an.`,
      hint1: { ...t.hint1, text: stueckDerSzene(t.hint1.text, k) },
      hint2: { ...t.hint2, text: stueckDerSzene(t.hint2.text, k) },
      solution,
    };
  };
}

// ---------------------------------------------------------------------------
// Prozentrechnung (M06-PROP-03 Niveau 1), nur Geld- und Literangaben
// ---------------------------------------------------------------------------

export interface ProzentKontext {
  /** Vollständiger Text mit Frage; gw als Klartext („120 €“). */
  readonly prozentwert?: (gw: string, p: number) => string;
  readonly grundwert?: (pw: string, p: number) => string;
  readonly prozentzahl?: (gw: string, pw: string) => string;
  /** Aussage mit allen drei Angaben (für „Welche Größe beschreibt …“). */
  readonly aussage?: (gw: string, pw: string, p: number) => string;
}

export function prozent(kontexte: Readonly<Partial<Record<'€' | 'ℓ', ProzentKontext>>>): Einkleider {
  return (t) => {
    if (t.difficulty !== 1) return null;
    let einheit = String(param(t, 'einheit'));
    if (t.variant === 'prozentzahl-einfach') einheit = t.prompt.includes(' €') ? '€' : t.prompt.includes(' ℓ') ? 'ℓ' : '';
    if (einheit !== '€' && einheit !== 'ℓ') return null;
    const k = kontexte[einheit];
    if (k === undefined) return null;
    const p = zahl(param(t, 'p'));
    const gw = angabe(rational(param(t, 'gw'))!, einheit);
    const pw = angabe(rational(param(t, 'pw'))!, einheit);
    let prompt: string | null = null;
    if (t.variant === 'prozentwert-einfach' && k.prozentwert) prompt = k.prozentwert(gw, p);
    else if (t.variant === 'grundwert-einfach' && k.grundwert) prompt = k.grundwert(pw, p);
    else if (t.variant === 'prozentzahl-einfach' && k.prozentzahl) prompt = k.prozentzahl(gw, pw);
    else if (t.variant === 'groesse-erkennen' && k.aussage) {
      const frage = /Welche Größe beschreibt die Angabe .+ in diesem Text\?/.exec(t.prompt);
      if (frage) prompt = `${k.aussage(gw, pw, p)} ${frage[0]}`;
    }
    return prompt === null ? null : { prompt };
  };
}

// ---------------------------------------------------------------------------
// Brüche (M06-FRAC-01 und M06-FRAC-02, Niveau 1)
// ---------------------------------------------------------------------------

export interface BruchKontext {
  /** „Ein Blech Kuchen“ */
  readonly einGanzes: string;
  /** „Jedes Blech“ */
  readonly jedesGanze: string;
  /** „des Blechs“ */
  readonly desGanzen: string;
  /** „Bleche“ */
  readonly ganzePl: string;
  /** „Stücke“ */
  readonly teilePl: string;
  /** „Stücken“ */
  readonly teileDatPl: string;
  /** „Jedes Stück“ */
  readonly jedesTeil: string;
  /** „geschnitten“ */
  readonly geteilt: string;
  /** „verkauft“ (Kürzen: Welcher Anteil ist …?) */
  readonly weg: string;
  /** Addition: Satz mit beiden Anzahlen, z. B. „Auf der Theke liegen 5 Stück Apfelkuchen und 3 Stück Käsekuchen.“ */
  readonly plus: (a: number, b: number) => string;
  /** Subtraktion: Satz mit Bestand a und Abgang b. */
  readonly minus: (a: number, b: number) => string;
  /** Größter sinnvoller Nenner (Stücke je Ganzes). */
  readonly nennerMax: number;
}

export function bruch(k: BruchKontext): Einkleider {
  return (t) => {
    if (t.difficulty !== 1) return null;
    if (t.generatorId === 'M06-FRAC-01') {
      const n = zahl(param(t, 'zaehler'));
      const d = zahl(param(t, 'nenner'));
      if (d > k.nennerMax || n < 1 || n >= d) return null;
      const sind = n === 1 ? 'ist' : 'sind';
      if (t.variant === 'kuerzen') {
        return {
          prompt: `${k.einGanzes} ist in ${d} gleich große ${k.teilePl} ${k.geteilt}. ${n} davon ${sind} ${k.weg}. Welcher Anteil ${k.desGanzen} ist ${k.weg}? Kürze den Bruch vollständig und gib den gekürzten Bruch an.`,
        };
      }
      if (t.variant === 'erweitern-faktor') {
        const f = zahl(param(t, 'faktor'));
        return {
          prompt: `${k.einGanzes} ist in ${d} gleich große ${k.teilePl} ${k.geteilt}; ${n} davon ${sind} noch übrig. ${k.jedesTeil} wird noch einmal in ${f} gleich große ${k.teilePl} ${k.geteilt}. Erweitere den übrigen Anteil mit dem Faktor ${f} und gib ihn mit den kleineren ${k.teileDatPl} an.`,
        };
      }
      return null;
    }
    if (t.generatorId === 'M06-FRAC-02') {
      const brueche = param(t, 'brueche') as readonly Rational[] | undefined;
      const ops = param(t, 'operationen') as readonly string[] | undefined;
      if (!brueche || !ops || brueche.length !== 2 || ops.length !== 1) return null;
      // Die Parameter sind gleichnamig dargestellt; Anzahlen der Stücke aus Zähler und gemeinsamem Nenner.
      const [x, y] = brueche as readonly [Rational, Rational];
      const prompt = t.promptFormula ?? '';
      const m = /\\tfrac\{(\d+)\}\{(\d+)\} [-+] \\tfrac\{(\d+)\}\{(\d+)\}/.exec(prompt);
      if (!m || m[2] !== m[4]) return null;
      const a = Number(m[1]);
      const b = Number(m[3]);
      const d = Number(m[2]);
      if (d > k.nennerMax || a < 1 || b < 1 || ratToNumber(x) < 0 || ratToNumber(y) < 0) return null;
      const einleitung = `${k.jedesGanze} ist in ${d} gleich große ${k.teilePl} ${k.geteilt}.`;
      if (ops[0] === '+') {
        return {
          prompt: `${einleitung} ${k.plus(a, b)} Wie viele ${k.ganzePl} sind das zusammen? Berechne und kürze das Ergebnis vollständig.`,
        };
      }
      if (a < b) return null;
      return {
        prompt: `${einleitung} ${k.minus(a, b)} Wie viele ${k.ganzePl} sind dann noch übrig? Berechne und kürze das Ergebnis vollständig.`,
      };
    }
    return null;
  };
}

// ---------------------------------------------------------------------------
// Ganze Zahlen (M05-INT-01, -02, -03, Niveau 1)
// ---------------------------------------------------------------------------

export interface GanzzahlKontext {
  /** a + b: Stand a, Änderung b (vollständiger Text mit Frage). null = passt nicht. */
  readonly plus?: (a: number, b: number) => string | null;
  /** a − b: Unterschied zwischen a und b. */
  readonly minus?: (a: number, b: number) => string | null;
  /** anzahl · je (anzahl ≥ 2). */
  readonly mal?: (anzahl: number, je: number) => string | null;
  /** gesamt : anzahl (anzahl ≥ 2). */
  readonly geteilt?: (gesamt: number, anzahl: number) => string | null;
  /** start + anzahl · je (anzahl ≥ 2, je beliebig). */
  readonly startPlus?: (start: number, anzahl: number, je: number) => string | null;
  /** start − anzahl · je (anzahl ≥ 2, je > 0). */
  readonly startMinus?: (start: number, anzahl: number, je: number) => string | null;
}

/** Zählfaktor und Faktor „je“ aus einem Produkt b · c: der positive Faktor (≥ 2) zählt, bevorzugt der rechte. */
function zaehlfaktor(b: number, c: number): { anzahl: number; je: number } | null {
  if (c >= 2) return { anzahl: c, je: b };
  if (b >= 2) return { anzahl: b, je: c };
  return null;
}

export function ganzzahl(k: GanzzahlKontext): Einkleider {
  return (t) => {
    if (t.difficulty !== 1) return null;
    let text: string | null | undefined = null;
    if (t.generatorId === 'M05-INT-01') {
      const ops = param(t, 'operationen') as readonly string[];
      const [a, b] = param(t, 'operanden') as readonly number[];
      if (ops.length !== 1 || a === undefined || b === undefined) return null;
      // „Um wie viel höher …?“ setzt einen Unterschied voraus: gleiche Werte passen nicht.
      text = ops[0] === '+' ? k.plus?.(a, b) : a === b ? null : k.minus?.(a, b);
    } else if (t.generatorId === 'M05-INT-02') {
      if (t.variant === 'multiplikation') {
        const z = zaehlfaktor(zahl(param(t, 'a')), zahl(param(t, 'b')));
        text = z && z.je !== 0 ? k.mal?.(z.anzahl, z.je) : null;
      } else {
        const gesamt = zahl(param(t, 'dividend'));
        const anzahl = zahl(param(t, 'divisor'));
        text = anzahl >= 2 && gesamt !== 0 ? k.geteilt?.(gesamt, anzahl) : null;
      }
    } else if (t.generatorId === 'M05-INT-03') {
      const start = zahl(param(t, 'a'));
      const op = param(t, 'op');
      const z = zaehlfaktor(zahl(param(t, 'b')), zahl(param(t, 'c')));
      if (z === null || z.je === 0) return null;
      if (op === '+') text = k.startPlus?.(start, z.anzahl, z.je);
      else if (z.je > 0) text = k.startMinus?.(start, z.anzahl, z.je);
    }
    return text ? { prompt: text } : null;
  };
}

// ---------------------------------------------------------------------------
// Größen: Umrechnen (M05-GRO-02) und Rechnen (M05-GRO-03), Niveau 1
// ---------------------------------------------------------------------------

export interface UmrechnenKontext {
  /** Zulässige Einheiten; Ausgangs- und Zieleinheit müssen beide dazugehören. */
  readonly einheiten: readonly string[];
  /** Sachsatz mit der Ausgangsangabe, z. B. (a) => `Die große Glocke wiegt ${a}.` */
  readonly satz: (angabe: string) => string;
  /** Plausibler Bereich der Angabe. */
  readonly bereich?: Bereich;
}

export function umrechnen(kontexte: readonly UmrechnenKontext[]): Einkleider {
  return (t, rand) => {
    if (t.difficulty !== 1 || t.generatorId !== 'M05-GRO-02') return null;
    const von = String(param(t, 'von'));
    const nach = String(param(t, 'nach'));
    const wert = rational(param(t, 'wert'));
    if (wert === null) return null;
    const passend = kontexte.filter((k) => k.einheiten.includes(von) && k.einheiten.includes(nach) && imBereich([ratToNumber(wert)], von, k.bereich));
    if (passend.length === 0) return null;
    const k = rand.pick(passend);
    return { prompt: `${k.satz(`${maszzahlText(wert)} ${von}`)} ${t.prompt}` };
  };
}

export interface RechnenKontext {
  readonly einheiten: readonly string[];
  readonly summe?: (a: string, b: string) => string;
  readonly differenz?: (a: string, b: string) => string;
  readonly vielfaches?: (a: string, faktor: number) => string;
  readonly teilung?: (a: string, divisor: number) => string;
  /** Plausibler Bereich aller vorkommenden Größen (Operanden und Ergebnis). */
  readonly bereich?: Bereich;
}

export function rechnen(kontexte: readonly RechnenKontext[]): Einkleider {
  return (t, rand) => {
    if (t.difficulty !== 1 || t.generatorId !== 'M05-GRO-03') return null;
    const einheit = String(param(t, 'einheit'));
    const ops = param(t, 'operanden') as readonly TaskParamValue[];
    const g = (i: number): string => angabe(rational(ops[i])!, einheit);
    const werte = [...ops.map((o) => zahl(o)), ratToNumber(t.expected)];
    const passend = kontexte.filter(
      (k) => k.einheiten.includes(einheit) && k[t.variant as keyof RechnenKontext] !== undefined && imBereich(werte, einheit, k.bereich),
    );
    if (passend.length === 0) return null;
    const k = rand.pick(passend);
    let text: string | undefined;
    if (t.variant === 'summe') text = k.summe?.(g(0), g(1));
    else if (t.variant === 'differenz') text = k.differenz?.(g(0), g(1));
    else if (t.variant === 'vielfaches') text = k.vielfaches?.(g(0), zahl(param(t, 'faktor')));
    else if (t.variant === 'teilung') text = k.teilung?.(g(0), zahl(param(t, 'divisor')));
    return text ? { prompt: `${text} ${antwortHinweis(t.prompt)}`.trim() } : null;
  };
}

// ---------------------------------------------------------------------------
// Größenvorstellung (M05-GRO-01, Niveau 1)
// ---------------------------------------------------------------------------

export interface EinheitKontext {
  /** Je Einheit Sätze mit Lücke „…“ für die Einheit, z. B. „Ein Bilderbuch wiegt etwa 400 …“. */
  readonly dinge: Readonly<Partial<Record<string, readonly string[]>>>;
  /** Satz, der die Angabe für „Maßzahl und Maßeinheit“ einführt, z. B. (a) => `Auf einem Paket steht ${a}.` */
  readonly angabe?: (angabe: string) => string;
}

export function einheitWaehlen(k: EinheitKontext): Einkleider {
  return (t, rand) => {
    if (t.difficulty !== 1 || t.generatorId !== 'M05-GRO-01') return null;
    if (t.variant === 'einheit-waehlen') {
      const einheit = String(param(t, 'einheit'));
      const saetze = k.dinge[einheit];
      if (!saetze || saetze.length === 0) return null;
      const satz = rand.pick(saetze);
      const realistisch = satz.replace(' …', ` ${einheit}`);
      const solution = t.solution.map((s) =>
        s.text.startsWith('Passend ist')
          ? { ...s, text: `Passend ist ${getUnit(einheit).name} (${einheit}): Die Angabe „${realistisch}“ ist realistisch.` }
          : s,
      );
      return { prompt: `${satz} Welche Maßeinheit passt?`, solution };
    }
    if (t.variant === 'masszahl-einheit' && k.angabe) {
      return { prompt: `${k.angabe(String(param(t, 'angabe')))} ${t.prompt}` };
    }
    return null;
  };
}

// ---------------------------------------------------------------------------
// Maßstab (M05-GRO-04, Niveau 1)
// ---------------------------------------------------------------------------

export interface MassstabObjekt {
  /** „eine Tür“ */
  readonly ein: string;
  /** „die Tür“ */
  readonly der: string;
  /** „Sie“ */
  readonly pronomen: string;
  /** Wirkliche Länge in cm (einschließlich). */
  readonly min: number;
  readonly max: number;
}

export interface MassstabKontext {
  /** „Auf dem Bauplan des Rathauses“ */
  readonly aufPlan: string;
  /** „im Bauplan“ */
  readonly imPlan: string;
  readonly objekte: readonly MassstabObjekt[];
}

const gross = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function massstab(k: MassstabKontext): Einkleider {
  return (t, rand) => {
    if (t.difficulty !== 1 || t.generatorId !== 'M05-GRO-04') return null;
    const m = zahl(param(t, 'massstab'));
    const wirklich = t.variant === 'wirkliche-laenge' ? zahl(param(t, 'zeichnung')) * m : zahl(param(t, 'wirklich'));
    const passend = k.objekte.filter((o) => wirklich >= o.min && wirklich <= o.max);
    if (passend.length === 0) return null;
    const o = rand.pick(passend);
    const tail = antwortHinweis(t.prompt);
    if (t.variant === 'wirkliche-laenge') {
      return {
        prompt: `${k.aufPlan} ist ${o.ein} ${zahl(param(t, 'zeichnung'))} cm lang. Der Maßstab beträgt 1 : ${m}. Wie lang ist ${o.der} in Wirklichkeit? ${tail}`,
      };
    }
    if (t.variant === 'zeichnungslaenge') {
      return {
        prompt: `${gross(o.der)} ist in Wirklichkeit ${wirklich} cm lang. ${o.pronomen} soll ${k.imPlan} im Maßstab 1 : ${m} gezeichnet werden. Wie lang wird ${o.der} ${k.imPlan}? ${tail}`,
      };
    }
    return null;
  };
}

// ---------------------------------------------------------------------------
// Geometrie: Sachtext je Variante und Längeneinheit
// ---------------------------------------------------------------------------

/** Text zu einer Variante; `l(x)` schreibt eine Länge in der Szeneneinheit („18 m“). */
export type FigurText = (p: MathTask['params'], l: (x: TaskParamValue | readonly TaskParamValue[] | undefined) => string) => string;

/**
 * Geometrie-Einkleider: Text je Variante; die Antwortangabe („Gib das Ergebnis in … an.“) wird aus dem Generatortext
 * übernommen und mit der Längeneinheit umgestellt. Varianten ohne Text passen nicht zum Ort.
 */
export function figur(
  einheit: 'mm' | 'cm' | 'dm' | 'm',
  texte: Readonly<Record<string, FigurText>>,
  seiten?: readonly [number, number],
): Einkleider {
  return (t) => {
    if (t.difficulty !== 1) return null;
    const text = texte[t.variant];
    if (text === undefined) return null;
    // Plausible Seitenlängen (Parameter a, b, c, kante), falls angegeben.
    if (seiten !== undefined) {
      const laengen = ['a', 'b', 'c', 'kante'].map((k) => param(t, k)).filter((v) => typeof v === 'number') as number[];
      if (laengen.some((x) => x < seiten[0] || x > seiten[1])) return null;
    }
    const l = (x: TaskParamValue | readonly TaskParamValue[] | undefined): string => {
      const r = rational(x as Param);
      return r === null ? '?' : `${maszzahlText(r)} ${einheit}`;
    };
    const tail = antwortHinweis(t.prompt);
    const ziel = getUnit(einheit);
    const tailNeu = tail
      .replace('Quadratzentimetern (cm²)', `${getUnit(`${einheit}²`).dativ} (${einheit}²)`)
      .replace('Zentimetern (cm)', `${ziel.dativ} (${einheit})`);
    const e: Einkleidung = { prompt: `${text(t.params, l)} ${tailNeu}`.trim(), laengeneinheit: einheit };
    return e;
  };
}

// ---------------------------------------------------------------------------
// Rahmen, Kontextwahl und Umbenennen (NS-2): Familien mit kontextfreien Abbildungen oder festen Generatorkontexten
// ---------------------------------------------------------------------------

/**
 * Rahmen: Ein Satz zum Ort vor einer kontextfreien Aufgabe (Winkel, Symmetrie, Konstruktion, Koordinaten, Terme).
 * Abbildung, Zahlen und Frage bleiben unverändert. Sätze je Variante; „*“ gilt für alle übrigen Varianten.
 * Varianten ohne Satz passen nicht zum Ort.
 */
export function rahmen(saetze: Readonly<Record<string, readonly string[]>>): Einkleider {
  return (t, rand) => {
    if (t.difficulty !== 1) return null;
    const liste = saetze[t.variant] ?? saetze['*'];
    if (liste === undefined || liste.length === 0) return null;
    return { prompt: `${rand.pick(liste)} ${t.prompt}` };
  };
}

/**
 * Kontextwahl: Nur Aufgaben, deren Generatorkontext (`params.kontext`) zum Ort passt, z. B. „Fahrgäste im Stadtbus“ im
 * Busdepot. Optional ein Einleitungssatz davor (leerer Text = keiner).
 */
export function kontextwahl(kontexte: Readonly<Record<string, string>>): Einkleider {
  return (t) => {
    if (t.difficulty !== 1) return null;
    const id = t.params['kontext'];
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(kontexte, id)) return null;
    const satz = kontexte[id]!;
    return { prompt: satz === '' ? t.prompt : `${satz} ${t.prompt}` };
  };
}

export interface Umbenennung {
  /** Wortersatz in Text, Abbildung, Hinweisen und Lösung, der Reihe nach (längere Wendungen zuerst). */
  readonly ersatz: readonly (readonly [string, string])[];
  readonly einleitung?: string;
}

/**
 * Umbenennen: Ein Generatorkontext bekommt die Dinge des Orts (Diagrammtitel, Achse, gezählte Dinge). Nur für Kontexte,
 * deren Antworten Zahlen, Wochentage oder Uhrzeiten sind, damit keine Antwort umbenannt wird.
 */
export function umbenennen(kontexte: Readonly<Record<string, Umbenennung>>): Einkleider {
  return (t) => {
    if (t.difficulty !== 1) return null;
    const id = t.params['kontext'];
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(kontexte, id)) return null;
    const u = kontexte[id]!;
    let prompt = t.prompt;
    for (const [von, nach] of u.ersatz) prompt = prompt.replaceAll(von, nach);
    return { prompt: u.einleitung === undefined ? prompt : `${u.einleitung} ${prompt}`, ersetzen: u.ersatz };
  };
}

// ---------------------------------------------------------------------------
// Kombinatorik (M05-KOM-01, Niveau 1): Auswahl aus zwei Stufen mit Dingen des Orts
// ---------------------------------------------------------------------------

export interface KombiStufe {
  readonly name: string;
  readonly plural: string;
  /** Mindestens 4 (erste Stufe) bzw. 5 (zweite Stufe) Dinge, verschieden. */
  readonly dinge: readonly string[];
}

export interface KombiKontext {
  /** Wer auswählt, z. B. „Herr Samen“. */
  readonly person: string;
  /** Was ausgewählt wird, nach „möchte“: „einen Strauß aus einer Blumensorte und einer Bandfarbe binden“. */
  readonly tun: string;
  readonly stufen: readonly [KombiStufe, KombiStufe];
}

/**
 * Zählprinzip mit zwei Stufen (ohne und mit Baumdiagramm). Das Baumdiagramm wird mit den Dingen des Orts neu gezeichnet;
 * Anzahlen und Lösung bleiben. „Baum ergänzen“ (Antwort ist ein Ding) und Aufgaben ohne zwei Stufen passen nicht.
 */
export function kombinieren(k: KombiKontext): Einkleider {
  const [s1, s2] = k.stufen;
  return (t) => {
    if (t.difficulty !== 1 || t.generatorId !== 'M05-KOM-01') return null;
    if (t.variant === 'zaehlprinzip-zwei') {
      const n1 = zahl(param(t, 'n1'));
      const n2 = zahl(param(t, 'n2'));
      if (n1 > s1.dinge.length || n2 > s2.dinge.length) return null;
      return {
        prompt: `${k.person} hat ${n1} ${s1.plural} und ${n2} ${s2.plural} zur Auswahl und möchte ${k.tun}. Wie viele Möglichkeiten gibt es?`,
        hint1: { text: `Stell dir ein Baumdiagramm vor: In der ersten Stufe gibt es ${n1} Äste (${s1.plural}), an jedem davon ${n2} Äste (${s2.plural}).`, formula: null },
      };
    }
    if (t.variant === 'baum-zaehlen') {
      const a = (param(t, 's1') as readonly unknown[] | undefined)?.length ?? 0;
      const b = (param(t, 's2') as readonly unknown[] | undefined)?.length ?? 0;
      if (a < 2 || b < 2 || a > s1.dinge.length || b > s2.dinge.length) return null;
      const zweite = s2.dinge.slice(0, b);
      const figure: BaumdiagrammFigure = {
        kind: 'baumdiagramm',
        stufen: [s1.name, s2.name],
        aeste: s1.dinge.slice(0, a).map((x) => ({ text: x, kinder: zweite.map((y) => ({ text: y, kinder: [] })) })),
      };
      return { prompt: `${k.person} möchte ${k.tun}. Das Baumdiagramm zeigt alle Möglichkeiten. Wie viele Möglichkeiten gibt es?`, figure };
    }
    return null;
  };
}
