// FA-1: Prüfvorlagen für die fachliche Freigabe des gesamten Aufgabenbestands. Je Welt eine Seite mit genau einer Aufgabe
// je Aufgabenvariante, dazu eine Abnahmevorlage für die Qualitätsbefunde Q01–Q18 (docs/spiel/REQUIREMENTS.md, Abschnitt 2).
// Nur Werkzeug für die Abnahme durch den Game Director; nicht Teil des Spiels.

import { generateTask, generators } from '../math/registry';
import type { MathTask } from '../math/types';
import { REVIEW_CSS, REVIEW_HEAD, reviewRow } from './reviewSheet';

type Stufe = 1 | 2 | 3;
const SEEDS_JE_NIVEAU = 600;

export interface Bestandszeile {
  readonly nr: string;
  readonly task: MathTask;
}
export interface Bestandsfamilie {
  readonly generatorId: string;
  readonly zeilen: readonly Bestandszeile[];
}

/** Welten nach Jahrgangsstufe der Familie (N08, N47). */
export const WELTEN = [
  { id: 'zahlenheim', titel: 'Zahlenheim', muster: /^M0[56]-/ },
  { id: 'termstadt', titel: 'Termstadt', muster: /^M07-/ },
  { id: 'achsenburg', titel: 'Achsenburg', muster: /^M08-/ },
  { id: 'wurzelburg', titel: 'Wurzelburg', muster: /^M09-/ },
] as const;

/** Begründungen und Ergänzungen (LA-2, LA-3), abgenommen mit LA-F1; eigene Vorlage über `--neu`. */
export const NEU = { id: 'neu', titel: 'Begründungen und Ergänzungen', muster: /-(BEG|ERG)-/ } as const;
/** Aufgabentypen aus dem Buchabgleich (BU), fachlich abgenommen (BU-F1); eigene Vorlage über `--buch`. */
export const BUCH = { id: 'buchabgleich', titel: 'Neue Aufgaben aus dem Buchabgleich', muster: /-(SAC|MUS|FEH|ANW|RUE|ALT)-/ } as const;

/** Je Familie, Niveau und Variante die erste Aufgabe fester Seeds; die Auftragsstufe entspricht dem Niveau. */
export function bestand(muster: RegExp): Bestandsfamilie[] {
  return generators
    .filter((g) => muster.test(g.generatorId))
    .map((g) => {
      const zeilen: Bestandszeile[] = [];
      for (const niveau of [1, 2, 3] as const) {
        const gefunden = new Map<string, MathTask>();
        for (let i = 0; i < SEEDS_JE_NIVEAU; i++) {
          const t = generateTask(g.generatorId, niveau, `freigabe#${i}`, niveau);
          if (!gefunden.has(t.variant)) gefunden.set(t.variant, t);
        }
        for (const v of [...gefunden.keys()].sort()) {
          zeilen.push({ nr: `${g.generatorId.slice(1)}/${zeilen.length + 1}`, task: gefunden.get(v)! });
        }
      }
      return { generatorId: g.generatorId, zeilen };
    });
}

const seite = (titel: string, kopf: string, inhalt: string, katexCss: string): string => `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${titel}</title>
<link rel="stylesheet" href="${katexCss}">
<style>${REVIEW_CSS}
  h2 { font-size: 14px; margin: 14px 0 4px; break-after: avoid; }
  h2 + p { break-after: avoid; }
  .familie { margin: 0 0 4px; }
  .abnahme { border: 1.5px solid #1b1f23; padding: 6px 8px; margin: 6px 0 14px; break-inside: avoid; break-before: avoid; }
</style>
</head>
<body>
<div class="kopf"><h1>${titel}</h1>${kopf}</div>
${inhalt}
</body>
</html>
`;

export function renderBestand(titel: string, familien: readonly Bestandsfamilie[], lehrkraefte: ReadonlyMap<string, readonly string[]>, opt: { katexCss: string; date: string }): string {
  const anzahl = familien.reduce((n, f) => n + f.zeilen.length, 0);
  const inhalt = familien
    .map(
      (f) => `<h2>${f.generatorId}</h2>
<p class="familie">Lehrkräfte: ${(lehrkraefte.get(f.generatorId) ?? []).join(', ') || 'noch keine (oder nur Personen und Orte)'} · ${f.zeilen.length} Varianten · ☐ ganze Familie freigegeben</p>
<table>${REVIEW_HEAD}<tbody>
${f.zeilen.map((z) => reviewRow(z.nr, z.task)).join('\n')}
</tbody></table>`,
    )
    .join('\n');
  return seite(
    `Fachliche Freigabe: ${titel}`,
    `<p>${familien.length} Aufgabenfamilien, ${anzahl} Varianten, je Variante eine Aufgabe · erzeugt ${opt.date} (reproduzierbar über die Seeds)</p>
<p>Du kannst je Familie oder je Aufgabe freigeben. Für einen Befund genügt die Nummer, zum Beispiel „06-ALG-01/3: …“. Bis zur Freigabe durch den Game Director gilt nichts als fachlich freigegeben.</p>`,
    inhalt,
    opt.katexCss,
  );
}

interface Befund {
  readonly id: string;
  readonly titel: string;
  readonly vorher: string;
  readonly jetzt: string;
  /** Offene Frage an den Game Director. */
  readonly frage?: string;
  /** Beispiele: Familie, Niveau, Auftragsstufe, Bedingung. */
  readonly beispiele: readonly (readonly [string, Stufe, Stufe, (t: MathTask) => boolean])[];
}

const variante =
  (...namen: string[]) =>
  (t: MathTask): boolean =>
    namen.includes(t.variant);
const sichtbar = (t: MathTask): string => JSON.stringify([t.prompt, t.promptFormula, t.hint1, t.hint2, t.solution, t.choices]);
const mit =
  (muster: RegExp) =>
  (t: MathTask): boolean =>
    muster.test(sichtbar(t));

export const BEFUNDE: readonly Befund[] = [
  { id: 'Q01', titel: 'Unnötige Doppelklammern', vorher: 'Negative Zahlen standen in doppelten Klammern: ((−4)), T((−9)).', jetzt: 'Jede negative Zahl steht in der Rechnung in genau einer Klammer. Ein Ergebnis hinter „=“ steht ohne Klammer.', beispiele: [['M05-INT-03', 3, 3, variante('klammern-produkt')], ['M06-ALG-01', 2, 2, (t) => t.variant === 'termwert-klammer' && Number(t.params['x']) < 0]] },
  { id: 'Q02', titel: 'Rechtschreibung und Kleinschreibung', vorher: '„länge je stück“, „preis je stück“.', jetzt: 'Alle Spaltentitel und Texte sind richtig geschrieben.', beispiele: [['M05-GRO-03', 3, 3, variante('tabelle')]] },
  { id: 'Q03', titel: 'Fehlende Tausendergliederung', vorher: '1 : 50000, 15000 mm².', jetzt: 'Ab fünf Stellen steht ein schmales Leerzeichen: 50 000. Vierstellige Zahlen bleiben ohne Gliederung.', beispiele: [['M05-GRO-04', 2, 2, (t) => t.variant === 'karte' && /\d{5}/.test(t.prompt)], ['M05-GEO-02', 3, 3, (t) => t.variant === 'umrechnung-flaeche' && t.expected.n >= 10000]] },
  { id: 'Q04', titel: 'Strecke und Streckenlänge verwechselt', vorher: 'Eine Länge stand nur mit Überstrich.', jetzt: 'Eine Streckenlänge steht in Betragsstrichen, die Strecke selbst nur mit Überstrich.', beispiele: [['M06-GEO-04', 3, 3, variante('teilstrecken-drachenviereck')]] },
  { id: 'Q05', titel: 'Rautenseite s statt a', vorher: 'Die Seite der Raute hieß s.', jetzt: 'Die Seite der Raute heißt a, auch in der Abbildung.', beispiele: [['M06-GEO-04', 2, 2, variante('relevante-groessen')]] },
  { id: 'Q06', titel: 'Uneinheitliche Begriffe', vorher: '„Kiste“ und „Karton“ wechselten in derselben Aufgabe.', jetzt: 'Jeder Gegenstand hat in einer Aufgabe genau einen Namen.', beispiele: [['M06-GEO-06', 3, 3, variante('karton-sachaufgabe')]] },
  { id: 'Q07', titel: 'Fehlende Grundmengen bei Termen', vorher: 'Termwertaufgaben nannten keine Grundmenge.', jetzt: 'Jede Aufgabe mit Einsetzung nennt G; der Einsetzwert liegt in G. „Welcher Term passt?“ bleibt ohne Grundmenge, weil nichts eingesetzt wird (von Dir am 22.12.2026 bestätigt).', beispiele: [['M06-ALG-01', 1, 1, variante('termwert-natuerlich')], ['M06-ALG-01', 3, 3, variante('termwert-mehrfach')], ['M06-ALG-01', 1, 1, variante('term-zuordnung')]] },
  { id: 'Q08', titel: 'Malpunkt nach Schwierigkeitsstufe', vorher: '5 · x und 5x wechselten ohne Regel.', jetzt: 'Stufe 1 mit Malpunkt, Stufen 2 und 3 ohne. Beide Beispiele zeigen dieselbe Aufgabe, zuerst in Stufe 1, dann in Stufe 2.', beispiele: [['M06-ALG-02', 2, 1, () => true], ['M06-ALG-02', 2, 2, () => true]] },
  { id: 'Q09', titel: 'Zahlvariable mit Einheit verbunden', vorher: 'Eingesetzt wurde „x = 9 cm“.', jetzt: 'Variablen stehen für Maßzahlen; die Einheit steht im Text und im Antwortsatz.', beispiele: [['M06-ALG-01', 3, 3, variante('geometrie-zusammenhang')]] },
  { id: 'Q10', titel: 'Fehlerhafter Arbeitsauftrag', vorher: '„Rechnerisch rückwärts und gib die Zahl an.“', jetzt: 'Vollständiger Satz mit eindeutigem Operator.', beispiele: [['M06-ALG-03', 3, 3, variante('zahlraetsel')]] },
  { id: 'Q11', titel: 'Begriff „umgekehrt proportional“ in Zahlenheim', vorher: 'Der Begriff stand in Begründungen und als falsche Antwort.', jetzt: 'Der Begriff kommt in Zahlenheim nicht mehr vor.', beispiele: [['M06-PROP-01', 1, 1, variante('tabelle-pruefen')], ['M06-PROP-01', 1, 1, variante('regel-zuordnen')]] },
  { id: 'Q12', titel: 'Sprachfehler in Sachaufgaben', vorher: '„waren 1 Gewinn“, „Wert für eine einzelne Einheit“, „Kaution, die mitgerechnet wird“.', jetzt: 'Einzahl und Mehrzahl stimmen; Hinweise und Lösungen nennen den konkreten Gegenstand („für 1 Heft“).', beispiele: [['M06-PROP-02', 1, 1, variante('dreisatz-hochrechnen')], ['M06-ALG-01', 2, 2, variante('sachkontext-fahrrad')]] },
  { id: 'Q13', titel: 'Unrealistische Klassen- und Personenzahlen', vorher: 'Klassen mit bis zu 3000 Kindern.', jetzt: 'Klasse 20 bis 32 Kinder, Schule 300 bis 800 Kinder, Verein 40 bis 300 Mitglieder (Grenzen von Dir am 22.12.2026 bestätigt).', beispiele: [['M06-PROP-03', 1, 1, mit(/Klasse/)], ['M06-PROP-03', 3, 3, variante('personengruppe')]] },
  { id: 'Q14', titel: 'Unrealistische Geldbeträge', vorher: 'Die Gemeinde gab 30,20 € für den Sportplatz aus.', jetzt: 'Auf Niveau 2 liegen die Beträge zwischen 200 € und 1200 € und passen zum Gegenstand (Grenzen von Dir am 22.12.2026 bestätigt).', beispiele: [['M06-PROP-03', 2, 2, (t) => t.variant === 'prozentwert-allgemein' && t.prompt.includes('€')]] },
  { id: 'Q15', titel: 'Literzeichen und fehlende Einheiten', vorher: 'Liter stand als l; dℓ, cℓ und das Jahr fehlten.', jetzt: 'Überall steht ℓ. Die Einheiten dℓ, cℓ und das Jahr (1 a = 365 d) sowie Hohlmaß und Raummaß sind noch offen; sie kommen mit dem Grundwissenskatalog.', frage: 'Bitte vorerst nur das Literzeichen abnehmen.', beispiele: [['M05-GRO-02', 1, 1, mit(/ℓ|\\\\ell/)]] },
  { id: 'Q16', titel: 'Begriff „ggT“ in Hinweisen und Lösungen', vorher: 'Hinweise nannten den „größten gemeinsamen Teiler“.', jetzt: 'Hinweise sprechen von einer Zahl, durch die Zähler und Nenner teilbar sind. Für Frau Bruchmann, Stufe 1, hast Du das am 16.12.2026 schon abgenommen.', beispiele: [['M06-FRAC-01', 3, 3, variante('kuerzen-und-erweitern')]] },
  { id: 'Q17', titel: 'Hinweis zur Division durch Dezimalzahlen', vorher: '„Dezimalzahlen dividierst du wie ganze Zahlen und setzt das Komma anschließend richtig.“', jetzt: 'Der Hinweis erklärt das gleichsinnige Verschieben der Kommas, zum Beispiel 1,2 : 1,5 = 12 : 15.', beispiele: [['M06-ALG-03', 2, 2, (t) => t.variant === 'loesen-dezimal' && /\{,\}\d+\)? = -?\d+ : /.test(sichtbar(t))], ['M06-ALG-03', 2, 2, variante('loesen-dezimal')]] },
  { id: 'Q18', titel: 'Nicht altersgerechter Vergleich', vorher: 'Ein Schnapsglas diente als Vergleichsgröße.', jetzt: 'Der Vergleich nutzt Teelöffel und Milchpackung.', beispiele: [['M05-GRO-01', 2, 2, mit(/Trinkglas ungefähr/)]] },
];

/** Sucht je Beispiel die erste passende Aufgabe; Fehlen ist ein Fehler, damit die Vorlage nie lückenhaft ist. */
export function befundBeispiele(b: Befund): MathTask[] {
  return b.beispiele.map(([id, niveau, stufe, passt]) => {
    for (let i = 0; i < 3000; i++) {
      const t = generateTask(id, niveau, `befund#${b.id}#${i}`, stufe);
      if (passt(t)) return t;
    }
    throw new Error(`${b.id}: kein Beispiel in ${id} Niveau ${niveau}`);
  });
}

export function renderBefunde(opt: { katexCss: string; date: string }): string {
  const inhalt = BEFUNDE.map(
    (b) => `<h2>${b.id} – ${b.titel}</h2>
<p><b>Vorher:</b> ${b.vorher}<br><b>Jetzt:</b> ${b.jetzt}${b.frage ? `<br><b>Frage an Dich:</b> ${b.frage}` : ''}</p>
<table>${REVIEW_HEAD}<tbody>${befundBeispiele(b).map((t, i) => reviewRow(`${b.id}/${i + 1}`, t)).join('\n')}</tbody></table>
<div class="abnahme">☐ ${b.id} fachlich abgenommen &nbsp;&nbsp;&nbsp; ☐ ${b.id} nicht abgenommen, weil:</div>`,
  ).join('\n');
  return seite(
    'Abnahme der Qualitätsbefunde Q01–Q18',
    `<p>Alle 18 Befunde sind technisch bearbeitet, bei Q15 bisher nur das Literzeichen. Die fachliche Abnahme liegt beim Game Director · erzeugt ${opt.date}</p>`,
    inhalt,
    opt.katexCss,
  );
}
