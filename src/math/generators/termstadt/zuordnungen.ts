// Herr Komma (M07-PRO-01, GW7-31, 32, EZ7-01), Herr Zins (M07-ZIN-01, GW7-33 bis 35) und Frau Kehrwert (M07-IND-01, 02,
// GW7-36 bis 38, EZ7-02) in Termstadt. Zinsen nur für ganze Jahre (Jahreszinsen); keine Tages- oder Zinseszinsen.

import type { Rational, TabelleFigure, ZuordnungsgraphFigure } from '../../types';
import type { RandomSource } from '../../random';
import { LB7, dez, dezK, eine, m07, optionen, r, satz, schritt, tip, waehle } from './helpers';
import type { ZwDraft } from './helpers';

/** Geldbetrag: ganze Euro ohne, sonst mit zwei Nachkommastellen. */
function euro(x: Rational): string {
  if (x.d === 1) return dez(x);
  const cent = Math.round((x.n * 100) / x.d);
  return `${Math.floor(cent / 100)},${String(cent % 100).padStart(2, '0')}`;
}
const euroK = (x: Rational): string => euro(x).replace(',', '{,}');

const WAREN: readonly (readonly [name: string, werte: readonly number[]])[] = [
  ['Ein Fahrradhelm', [40, 50, 60, 80]],
  ['Ein Rucksack', [40, 60, 80, 120]],
  ['Eine Jacke', [80, 100, 120, 160]],
  ['Ein Kopfhörer', [50, 60, 80, 120]],
  ['Ein Skateboard', [60, 80, 100, 140]],
  ['Ein Zelt', [120, 160, 200, 240]],
  ['Ein Fahrrad', [400, 500, 600, 800]],
];

/** Alter Preis, Prozentsatz und neuer Preis (ganzzahlig in Euro). */
function preis(rand: RandomSource, mehr: boolean): { name: string; g: number; p: number; neu: number; q: number } {
  for (;;) {
    const [name, werte] = rand.pick(WAREN);
    const g = rand.pick(werte);
    const p = rand.pick(mehr ? [5, 10, 15, 20, 25, 30, 40] : [5, 10, 15, 20, 25, 30, 40, 60]);
    const q = mehr ? 100 + p : 100 - p;
    if ((g * q) % 100 === 0) return { name, g, p, neu: (g * q) / 100, q };
  }
}

function neuerPreis(rand: RandomSource): ZwDraft {
  const mehr = rand.bool();
  const { name, g, p, neu, q } = preis(rand, mehr);
  return {
    variant: mehr ? 'preiserhoehung' : 'preissenkung',
    params: { name, g, p, mehr, einheit: '€' },
    prompt: `${name} kostet ${g} €. Der Preis wird um ${p} % ${mehr ? 'erhöht' : 'gesenkt'}. Berechne den neuen Preis.`,
    antwort: { art: 'dezimal', wert: r(neu) },
    hint1: tip(`Der alte Preis entspricht 100 %. Der neue Preis entspricht ${q} %.`),
    hint2: tip('Rechne mit dem Dreisatz über 1 % oder 10 %.'),
    solution: [schritt('Ansatz:', `100\\,\\% \\mathrel{\\widehat{=}} ${g}\\text{ €}`), schritt('Auf 1 % rechnen:', `1\\,\\% \\mathrel{\\widehat{=}} ${dezK(r(g, 100))}\\text{ €}`), schritt(`Auf ${q} % rechnen:`, `${q}\\,\\% \\mathrel{\\widehat{=}} ${neu}\\text{ €}`), satz(`Der neue Preis beträgt ${neu} €.`)],
  };
}

function grundwert(rand: RandomSource, mehr: boolean): ZwDraft {
  const { name, g, p, neu, q } = preis(rand, mehr);
  return {
    variant: mehr ? 'vermehrter-grundwert' : 'verminderter-grundwert',
    params: { name, g, p, mehr, einheit: '€' },
    prompt: `${name} kostet nach einer Preis${mehr ? 'erhöhung' : 'senkung'} um ${p} % jetzt ${neu} €. Berechne den ursprünglichen Preis.`,
    antwort: { art: 'dezimal', wert: r(g) },
    hint1: tip('Der ursprüngliche Preis ist der Grundwert. Er entspricht 100 %.'),
    hint2: tip(`Der jetzige Preis entspricht ${mehr ? `100 % + ${p} %` : `100 % − ${p} %`} = ${q} %.`),
    solution: [
      schritt('Ansatz:', `${q}\\,\\% \\mathrel{\\widehat{=}} ${neu}\\text{ €}`),
      schritt('Auf 100 % rechnen (durch den Prozentsatz dividieren, mal 100):', `\\tfrac{${neu}\\text{ €}}{${q}} \\cdot 100 = ${g}\\text{ €}`),
      satz(`Der ursprüngliche Preis war ${g} €.`),
      schritt('Probe:', `${g}\\text{ €} ${mehr ? '+' : '-'} ${(g * p) / 100}\\text{ €} = ${neu}\\text{ €}`),
    ],
  };
}

/** Waren mit glaubhaften Preisen ohne Mehrwertsteuer in Euro. */
const WAREN_19: readonly (readonly [string, readonly number[]])[] = [
  ['Eine Lampe', [20, 30, 40, 50, 60, 80]],
  ['Ein Spiel', [10, 20, 30, 40]],
  ['Ein Werkzeugset', [30, 50, 60, 80, 100, 200]],
  ['Ein Drucker', [70, 80, 90, 100, 200]],
];
const WAREN_7: readonly (readonly [string, readonly number[]])[] = [
  ['Ein Buch', [10, 20, 30]],
  ['Ein Einkauf mit Lebensmitteln', [20, 30, 40, 50, 60, 70, 80, 90, 100]],
  ['Ein Blumenstrauß', [10, 20, 30, 40]],
];

function ohneMwst(rand: RandomSource): ZwDraft {
  const satz19 = rand.bool();
  const p = satz19 ? 19 : 7;
  const [ding, preise] = rand.pick(satz19 ? WAREN_19 : WAREN_7);
  const netto = rand.pick(preise);
  const brutto = r(netto * (100 + p), 100);
  return {
    variant: 'ohne-mehrwertsteuer',
    params: { netto, p, ding, einheit: '€' },
    prompt: `${ding} kostet einschließlich ${p} % Mehrwertsteuer ${euro(brutto)} €. Berechne den Preis ohne Mehrwertsteuer.`,
    antwort: { art: 'dezimal', wert: r(netto) },
    hint1: tip('Der Preis ohne Mehrwertsteuer ist der Grundwert: 100 %.'),
    hint2: tip(`Der Preis mit Mehrwertsteuer entspricht ${100 + p} %.`),
    solution: [schritt('Ansatz:', `${100 + p}\\,\\% \\mathrel{\\widehat{=}} ${euroK(brutto)}\\text{ €}`), schritt('Auf 1 % rechnen:', `1\\,\\% \\mathrel{\\widehat{=}} ${euroK(brutto)}\\text{ €} : ${100 + p} = ${dezK(r(netto, 100))}\\text{ €}`), schritt('Auf 100 % rechnen:', `100\\,\\% \\mathrel{\\widehat{=}} ${netto}\\text{ €}`), satz(`Ohne Mehrwertsteuer kostet die Ware ${netto} €.`)],
  };
}

function zweimal(rand: RandomSource): ZwDraft {
  for (;;) {
    const [name, werte] = rand.pick(WAREN);
    const g = rand.pick(werte) * rand.pick([1, 2]);
    const [p1, p2] = [rand.pick([10, 20, 25, 50]), rand.pick([10, 20, 25, 50])];
    const erstMehr = rand.bool();
    const z1 = r(g * (100 + (erstMehr ? p1 : -p1)), 100);
    const z2 = r(z1.n * (100 + (erstMehr ? -p2 : p2)), z1.d * 100);
    if (z1.d !== 1 || z2.d !== 1) continue;
    return {
      variant: 'zwei-aenderungen',
      params: { name, g, p1, p2, erstMehr, einheit: '€' },
      prompt: `${name} kostet ${g} €. Der Preis wird zuerst um ${p1} % ${erstMehr ? 'erhöht' : 'gesenkt'} und danach um ${p2} % ${erstMehr ? 'gesenkt' : 'erhöht'}. Berechne den Endpreis.`,
      antwort: { art: 'dezimal', wert: z2 },
      hint1: tip('Rechne in zwei Schritten. Beim zweiten Schritt hat sich der Grundwert geändert.'),
      hint2: tip(`Nach der ersten Änderung kostet die Ware ${z1.n} €. Das sind jetzt 100 %.`),
      solution: [
        schritt(`Erste Änderung (${100 + (erstMehr ? p1 : -p1)} %):`, `${g}\\text{ €} : 100 \\cdot ${100 + (erstMehr ? p1 : -p1)} = ${z1.n}\\text{ €}`),
        schritt(`Zweite Änderung (${100 + (erstMehr ? -p2 : p2)} % des neuen Preises):`, `${z1.n}\\text{ €} : 100 \\cdot ${100 + (erstMehr ? -p2 : p2)} = ${z2.n}\\text{ €}`),
        satz(`Der Endpreis beträgt ${z2.n} €.`),
      ],
    };
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Herr Zins

/** Übliche Zinssätze für Spareinlagen in Prozent. */
const ZINSSAETZE: readonly Rational[] = [r(1, 2), r(1), r(3, 2), r(2), r(5, 2), r(3), r(7, 2), r(4)];

/** Kapital in Euro und Zinssatz als Bruch mit ganzzahligen Jahreszinsen. */
function anlage(rand: RandomSource): { k: number; p: Rational; z: number } {
  for (;;) {
    const k = 100 * rand.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 28, 30, 32, 35, 36, 40, 45, 50, 60, 70, 80, 90]);
    const p = rand.pick(ZINSSAETZE);
    const z = (k * p.n) / (100 * p.d);
    if (Number.isInteger(z)) return { k, p, z };
  }
}

function jahreszinsen(rand: RandomSource): ZwDraft {
  const { k, p, z } = anlage(rand);
  const wer = rand.pick(['Anna', 'Ben', 'Clara', 'David', 'Emma']);
  return {
    variant: 'jahreszinsen',
    params: { k, p: dez(p), wer, einheit: '€' },
    prompt: `${wer} legt ${k} € für ein Jahr an. Der Zinssatz beträgt ${dez(p)} %. Berechne die Jahreszinsen.`,
    antwort: { art: 'dezimal', wert: r(z) },
    hint1: tip('Das Kapital ist der Grundwert, der Zinssatz der Prozentsatz, die Zinsen sind der Prozentwert.'),
    hint2: tip('Rechne zuerst 1 % des Kapitals aus.'),
    solution: [schritt('1 % des Kapitals:', `${k}\\text{ €} : 100 = ${dezK(r(k, 100))}\\text{ €}`), schritt(`${dez(p)} % des Kapitals:`, `${dezK(r(k, 100))}\\text{ €} \\cdot ${dezK(p)} = ${z}\\text{ €}`), satz(`Die Jahreszinsen betragen ${z} €.`)],
  };
}

function begriffe(rand: RandomSource): ZwDraft {
  const { k, p, z } = anlage(rand);
  const ziel = rand.int(0, 2);
  const namen = ['Kapital', 'Zinssatz', 'Zinsen'] as const;
  const werte = [`${k} €`, `${dez(p)} %`, `${z} €`] as const;
  const alt = ['Grundwert', 'Prozentsatz', 'Prozentwert'] as const;
  return {
    variant: 'begriffe',
    params: { k, p: dez(p), ziel },
    prompt: `Auf einem Sparkonto liegen ${k} €. Bei ${dez(p)} % bekommt man dafür nach einem Jahr ${z} €. Wähle aus: Welcher Begriff gehört zur Angabe ${werte[ziel]}?`,
    antwort: { art: 'auswahl', optionen: optionen(namen[ziel]!, [...namen.filter((_, i) => i !== ziel), 'Endbetrag']) },
    hint1: tip('Vergleiche mit der Prozentrechnung: Grundwert, Prozentsatz und Prozentwert.'),
    hint2: tip(`Gesucht ist die Angabe, die in der Prozentrechnung „${alt[ziel]}“ heißt.`),
    solution: [satz(`Kapital: ${werte[0]}, Zinssatz: ${werte[1]}, Zinsen: ${werte[2]}.`), satz(`${werte[ziel]} ist ${ziel === 0 ? 'das Kapital' : ziel === 1 ? 'der Zinssatz' : 'der Betrag der Zinsen'}.`)],
  };
}

function zinssatz(rand: RandomSource): ZwDraft {
  const { k, p, z } = anlage(rand);
  return {
    variant: 'zinssatz',
    params: { k, z, einheit: '%' },
    prompt: `Ein Kapital von ${k} € bringt in einem Jahr ${z} € Zinsen. Berechne den Zinssatz.`,
    antwort: { art: 'dezimal', wert: p },
    hint1: tip('Das Kapital entspricht 100 %. Gesucht ist, wie viel Prozent davon die Zinsen sind.'),
    hint2: tip('Berechne 1 % des Kapitals und dividiere die Zinsen durch dieses Ergebnis.'),
    solution: [schritt('1 % des Kapitals:', `${k}\\text{ €} : 100 = ${dezK(r(k, 100))}\\text{ €}`), schritt('Zinssatz:', `${z} : ${dezK(r(k, 100))} = ${dezK(p)}`), satz(`Der Zinssatz beträgt ${dez(p)} %.`)],
  };
}

function kapital(rand: RandomSource): ZwDraft {
  const { k, p, z } = anlage(rand);
  return {
    variant: 'kapital',
    params: { p: dez(p), z, einheit: '€' },
    prompt: `Bei einem Zinssatz von ${dez(p)} % bekommt man nach einem Jahr ${z} € Zinsen. Berechne das Kapital.`,
    antwort: { art: 'dezimal', wert: r(k) },
    hint1: tip('Die Zinsen entsprechen dem Zinssatz. Gesucht sind 100 %.'),
    hint2: tip(`Dividiere die Zinsen durch ${dez(p)} und multipliziere mit 100.`),
    solution: [schritt('Ansatz:', `${dezK(p)}\\,\\% \\mathrel{\\widehat{=}} ${z}\\text{ €}`), schritt('Auf 1 % rechnen:', `1\\,\\% \\mathrel{\\widehat{=}} ${dezK(r(k, 100))}\\text{ €}`), schritt('Auf 100 % rechnen:', `100\\,\\% \\mathrel{\\widehat{=}} ${k}\\text{ €}`), satz(`Das Kapital beträgt ${k} €.`)],
  };
}

function endbetrag(rand: RandomSource): ZwDraft {
  // Nur ganze Prozentsätze: Eine Division durch 102,5 wäre ohne Taschenrechner unnötig sperrig (AT-E3).
  let { k, p, z } = anlage(rand);
  while (p.d !== 1) ({ k, p, z } = anlage(rand));
  const q = r(100 * p.d + p.n, p.d);
  return {
    variant: 'kapital-aus-endbetrag',
    params: { k, p: dez(p), einheit: '€' },
    prompt: `Nach einem Jahr sind auf einem Sparkonto einschließlich der Zinsen ${k + z} €. Der Zinssatz beträgt ${dez(p)} %. Berechne das Kapital am Jahresanfang.`,
    antwort: { art: 'dezimal', wert: r(k) },
    hint1: tip('Das ist ein vermehrter Grundwert: Kapital und Zinsen zusammen sind mehr als 100 %.'),
    hint2: tip(`Der Endbetrag entspricht 100 % + ${dez(p)} % = ${dez(q)} %.`),
    solution: [schritt('Ansatz:', `${dezK(q)}\\,\\% \\mathrel{\\widehat{=}} ${k + z}\\text{ €}`), schritt('Auf 100 % rechnen:', `\\tfrac{${k + z}\\text{ €}}{${dezK(q)}} \\cdot 100 = ${k}\\text{ €}`), satz(`Am Jahresanfang waren ${k} € auf dem Konto.`)],
  };
}

function vergleich(rand: RandomSource): ZwDraft {
  for (;;) {
    const a = anlage(rand);
    const p2 = rand.pick(ZINSSAETZE);
    // Angebote verschiedener Banken liegen höchstens zwei Prozentpunkte auseinander.
    if (Math.abs(a.p.n / a.p.d - p2.n / p2.d) > 2) continue;
    const z2 = (a.k * p2.n) / (100 * p2.d);
    if (!Number.isInteger(z2) || z2 === a.z) continue;
    const diff = Math.abs(a.z - z2);
    return {
      variant: 'angebote-vergleichen',
      params: { k: a.k, p1: dez(a.p), p2: dez(p2), einheit: '€' },
      prompt: `Für ${a.k} € bietet Bank A einen Zinssatz von ${dez(a.p)} % und Bank B einen Zinssatz von ${dez(p2)} %. Berechne, wie viel Euro mehr Zinsen man beim besseren Angebot nach einem Jahr bekommt.`,
      antwort: { art: 'dezimal', wert: r(diff) },
      hint1: tip('Berechne die Jahreszinsen für beide Angebote und vergleiche.'),
      hint2: tip('Schneller geht es mit dem Unterschied der beiden Zinssätze.'),
      solution: [schritt('Bank A:', `${a.k}\\text{ €} : 100 \\cdot ${dezK(a.p)} = ${a.z}\\text{ €}`), schritt('Bank B:', `${a.k}\\text{ €} : 100 \\cdot ${dezK(p2)} = ${z2}\\text{ €}`), schritt('Unterschied:', `${Math.max(a.z, z2)}\\text{ €} - ${Math.min(a.z, z2)}\\text{ €} = ${diff}\\text{ €}`), satz(`Beim besseren Angebot (Bank ${a.z > z2 ? 'A' : 'B'}) bekommt man ${diff} € mehr.`)],
    };
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Frau Kehrwert

/** Zwei verschiedene Teiler des Produkts mit überschaubaren Werten. */
function paare(rand: RandomSource, anzahl: number): { produkt: number; xs: number[] } {
  const produkt = rand.pick([24, 36, 48, 60, 72, 80, 90, 96, 100, 120, 144, 180, 240]);
  const teiler = Array.from({ length: 24 }, (_, i) => i + 1).filter((t) => produkt % t === 0 && produkt / t >= 2);
  return { produkt, xs: waehle(rand, teiler, anzahl).sort((a, b) => a - b) };
}

function tabelle(xs: readonly (number | string)[], ys: readonly (number | string)[]): TabelleFigure {
  return { kind: 'tabelle', spalten: ['x', ...xs.map(String)], zeilen: [['y', ...ys.map(String)]] };
}

function tabelleErgaenzen(rand: RandomSource): ZwDraft {
  const { produkt, xs } = paare(rand, 4);
  const ys = xs.map((x) => produkt / x);
  const i = rand.int(0, 3);
  const j = i === 0 ? 1 : 0;
  return {
    variant: 'tabelle-ergaenzen',
    params: { produkt, xs, i },
    prompt: 'Die Zuordnung ist indirekt proportional. Berechne den fehlenden Wert.',
    figure: tabelle(xs, ys.map((y, k) => (k === i ? '?' : y))),
    antwort: { art: 'zahl', wert: ys[i]! },
    hint1: tip('Bei einer indirekten Proportionalität haben alle Zahlenpaare dasselbe Produkt.'),
    hint2: tip('Berechne das Produkt mit einem vollständigen Zahlenpaar:', `${xs[j]} \\cdot ${ys[j]} = ${produkt}`),
    solution: [schritt('Produkt bestimmen:', `${xs[j]} \\cdot ${ys[j]} = ${produkt}`), schritt('Fehlender Wert:', `y = ${produkt} : ${xs[i]} = ${ys[i]}`)],
  };
}

const JE_DESTO: readonly { text: string; art: 'direkt' | 'indirekt' | 'keine'; grund: string }[] = [
  { text: 'Anzahl gleich schneller Maler und Zeit für das Streichen einer Wand', art: 'indirekt', grund: 'Doppelt so viele Maler brauchen die Hälfte der Zeit.' },
  { text: 'Anzahl der Tiere und Anzahl der Tage, für die ein Futtervorrat bei gleichem Bedarf je Tier reicht', art: 'indirekt', grund: 'Bei doppelt so vielen Tieren reicht das Futter halb so lange.' },
  { text: 'gleichbleibende Geschwindigkeit und Fahrzeit für dieselbe Strecke', art: 'indirekt', grund: 'Bei doppelter Geschwindigkeit halbiert sich die Fahrzeit.' },
  { text: 'Anzahl der Personen und Anteil je Person bei einem festen Gewinn', art: 'indirekt', grund: 'Doppelt so viele Personen bekommen je die Hälfte.' },
  { text: 'Länge und Breite von Rechtecken mit gleichem Flächeninhalt', art: 'indirekt', grund: 'Das Produkt aus Länge und Breite bleibt gleich.' },
  { text: 'Anzahl gleicher Pumpen und Zeit zum Leeren eines Beckens', art: 'indirekt', grund: 'Dreimal so viele Pumpen brauchen ein Drittel der Zeit.' },
  { text: 'Fassungsvermögen gleicher Kisten und Anzahl der Kisten für dieselbe Menge Äpfel', art: 'indirekt', grund: 'Passt in jede Kiste doppelt so viel, braucht man halb so viele Kisten.' },
  { text: 'gelesene Seiten je Tag und Anzahl der Tage für dasselbe Buch', art: 'indirekt', grund: 'Wer jeden Tag doppelt so viele Seiten liest, braucht halb so viele Tage.' },
  { text: 'Länge gleich langer Stücke und Anzahl der Stücke aus einem ganz aufgeteilten Seil', art: 'indirekt', grund: 'Sind die Stücke doppelt so lang, erhält man halb so viele.' },
  { text: 'Anzahl der Reihen und Anzahl der Stühle je Reihe bei gleich vielen Stühlen insgesamt', art: 'indirekt', grund: 'Bei doppelt so vielen Reihen steht in jeder Reihe die Hälfte der Stühle.' },
  { text: 'täglicher Verbrauch und Anzahl der Tage, für die eine Tankfüllung Heizöl reicht', art: 'indirekt', grund: 'Bei doppeltem Verbrauch reicht die Füllung halb so lange.' },
  { text: 'Preis für einen Liter Saft und Saftmenge, die man für 12 € bekommt', art: 'indirekt', grund: 'Beim doppelten Literpreis bekommt man die Hälfte der Menge.' },
  { text: 'Anzahl gleich schneller Drucker und Zeit für denselben Druckauftrag', art: 'indirekt', grund: 'Doppelt so viele Drucker brauchen die Hälfte der Zeit.' },
  { text: 'Anzahl der Mitfahrenden und Fahrtkosten je Person bei festem Gesamtpreis', art: 'indirekt', grund: 'Teilen sich doppelt so viele Personen den Preis, zahlt jede die Hälfte.' },
  { text: 'Anzahl gleicher Hefte und Gesamtpreis ohne Rabatt', art: 'direkt', grund: 'Doppelt so viele Hefte kosten doppelt so viel.' },
  { text: 'Fahrzeit und Weg bei gleichbleibender Geschwindigkeit', art: 'direkt', grund: 'In der doppelten Zeit schafft man den doppelten Weg.' },
  { text: 'Masse und Preis bei Äpfeln ohne Mengenrabatt', art: 'direkt', grund: 'Die doppelte Masse kostet doppelt so viel.' },
  { text: 'Seitenlänge und Umfang eines Quadrats', art: 'direkt', grund: 'Bei doppelter Seitenlänge verdoppelt sich der Umfang.' },
  { text: 'Benzinmenge und Reichweite bei gleichem Verbrauch', art: 'direkt', grund: 'Mit der doppelten Menge kommt man doppelt so weit.' },
  { text: 'Anzahl der Tage und verbrauchtes Futter bei gleichem Tagesbedarf', art: 'direkt', grund: 'In doppelt so vielen Tagen wird doppelt so viel Futter verbraucht.' },
  { text: 'Radius und Durchmesser eines Kreises', art: 'direkt', grund: 'Beim doppelten Radius verdoppelt sich der Durchmesser.' },
  { text: 'Alter und Körpergröße eines Kindes', art: 'keine', grund: 'Ein doppelt so altes Kind ist nicht doppelt so groß und nicht halb so groß.' },
  { text: 'Fahrstrecke und Taxipreis mit Grundgebühr', art: 'keine', grund: 'Wegen der Grundgebühr kostet die doppelte Strecke nicht doppelt so viel.' },
  { text: 'Uhrzeit und Temperatur an einem Tag', art: 'keine', grund: 'Es gibt keine gleichbleibende Beziehung zwischen den Werten.' },
  { text: 'Seitenlänge und Flächeninhalt eines Quadrats', art: 'keine', grund: 'Bei doppelter Seitenlänge ist der Flächeninhalt viermal so groß.' },
];

function erkennen(rand: RandomSource): ZwDraft {
  const ziel = rand.pick(JE_DESTO.filter((x) => x.art === 'indirekt'));
  const andere = waehle(rand, JE_DESTO.filter((x) => x.art !== 'indirekt'), 3);
  return {
    variant: 'indirekt-erkennen',
    params: { ziel: ziel.text, andere: andere.map((x) => x.text) },
    prompt: 'Wähle aus: Welche Zuordnung ist indirekt proportional?',
    antwort: { art: 'auswahl', optionen: optionen(ziel.text, andere.map((x) => x.text)) },
    hint1: tip('Indirekt proportional: Zum Doppelten der ersten Größe gehört die Hälfte der zweiten Größe.'),
    hint2: tip('Prüfe bei jeder Zuordnung, was passiert, wenn du die erste Größe verdoppelst.'),
    solution: [satz(`${ziel.text}: ${ziel.grund}`), ...andere.map((x) => satz(`Nicht indirekt proportional: ${x.text}. ${x.grund}`))],
  };
}

function tabellePruefen(rand: RandomSource): ZwDraft {
  for (;;) {
    const { produkt, xs } = paare(rand, 4);
    const ys = xs.map((x) => produkt / x);
    const i = rand.int(0, 3);
    const falsch = ys[i]! + rand.pick([-2, -1, 1, 2]);
    if (falsch <= 0 || ys.includes(falsch)) continue;
    const paar = (k: number): string => `(${xs[k]} | ${k === i ? falsch : ys[k]})`;
    return {
      variant: 'fehler-in-tabelle',
      params: { produkt, xs, i, falsch },
      prompt: 'Die Zuordnung soll indirekt proportional sein. Ein Zahlenpaar passt nicht. Wähle es aus.',
      figure: tabelle(xs, ys.map((y, k) => (k === i ? falsch : y))),
      antwort: { art: 'auswahl', optionen: optionen(paar(i), [0, 1, 2, 3].filter((k) => k !== i).map(paar)) },
      hint1: tip('Bei einer indirekten Proportionalität sind alle Zahlenpaare produktgleich.'),
      hint2: tip('Berechne für jedes Paar das Produkt x · y.'),
      solution: [satz(`Drei Paare haben das Produkt ${produkt}.`), schritt('Das unpassende Paar:', `${xs[i]} \\cdot ${falsch} = ${xs[i]! * falsch} \\neq ${produkt}`)],
    };
  }
}

/** Hyperbelast mit ablesbaren Punkten; die gesuchte Stelle ist mit einem Fragezeichen markiert. */
function hyperbel(rand: RandomSource): { fig: (gesucht: number | null) => ZuordnungsgraphFigure; produkt: number; xs: readonly number[] } {
  const [produkt, max, xs] = rand.pick([[12, 12, [1, 2, 3, 4, 6, 12]], [8, 8, [1, 2, 4, 8]], [10, 10, [1, 2, 5, 10]], [6, 6, [1, 2, 3, 6]]] as const);
  return {
    produkt,
    xs,
    fig: (gesucht) => ({
      kind: 'zuordnungsgraph',
      xAchse: { bezeichnung: 'x', einheit: null, max, teilung: max },
      yAchse: { bezeichnung: 'y', einheit: null, max, teilung: max },
      graphen: [{ kennung: null, verbindung: 'hyperbelast', achsenabschnitt: 0, punkte: gesucht === null ? [{ x: xs[1]!, y: produkt / xs[1]!, kennzeichen: 'P', gesucht: false }] : [{ x: gesucht, y: produkt / gesucht, kennzeichen: null, gesucht: true }] }],
      gitter: true,
    }),
  };
}

function graphAblesen(rand: RandomSource): ZwDraft {
  const h = hyperbel(rand);
  const x = rand.pick(h.xs);
  const y = h.produkt / x;
  return {
    variant: 'hyperbel-ablesen',
    params: { produkt: h.produkt, x },
    prompt: `Der Graph einer indirekten Proportionalität ist ein Hyperbelast. Lies den y-Wert für x = ${x} ab.`,
    figure: h.fig(x),
    antwort: { art: 'zahl', wert: y },
    hint1: tip(`Gehe auf der x-Achse zu ${x} und dann senkrecht nach oben bis zum Graphen.`),
    hint2: tip('Gehe vom Graphen waagrecht nach links zur y-Achse und lies den Wert ab.'),
    solution: [satz(`Zu x = ${x} gehört y = ${y}.`), schritt('Probe mit dem Produkt:', `${x} \\cdot ${y} = ${h.produkt}`)],
  };
}

function graphProdukt(rand: RandomSource): ZwDraft {
  const h = hyperbel(rand);
  const [px, py] = [h.xs[1]!, h.produkt / h.xs[1]!];
  const x = rand.pick([16, 20, 24, 40, 48, 60, 80, 100].filter((k) => (h.produkt * 1000) % k === 0));
  const y = r(h.produkt, x);
  return {
    variant: 'hyperbel-produkt',
    params: { produkt: h.produkt, x },
    prompt: `Der Punkt P liegt auf dem Graphen einer indirekten Proportionalität. Berechne den y-Wert für x = ${x} als Dezimalzahl.`,
    figure: h.fig(null),
    antwort: { art: 'dezimal', wert: y },
    hint1: tip(`Der Wert x = ${x} liegt außerhalb der Zeichnung. Lies die Koordinaten von P ab.`),
    hint2: tip('Alle Punkte des Graphen haben dasselbe Produkt x · y.'),
    solution: [schritt('P ablesen und Produkt bilden:', `P(${px} \\mid ${py}),\\quad ${px} \\cdot ${py} = ${h.produkt}`), schritt('y-Wert berechnen:', `y = ${h.produkt} : ${x} = ${dezK(y)}`)],
  };
}

function zuordnungsart(rand: RandomSource): ZwDraft {
  const x = rand.pick(JE_DESTO);
  const NAME = { direkt: 'direkt proportional', indirekt: 'indirekt proportional', keine: 'weder direkt noch indirekt proportional' } as const;
  return {
    variant: 'zuordnungsart',
    params: { text: x.text },
    prompt: `Wähle aus, welche Art von Zuordnung vorliegt: ${x.text}.`,
    antwort: { art: 'auswahl', optionen: optionen(NAME[x.art], (['direkt', 'indirekt', 'keine'] as const).filter((a) => a !== x.art).map((a) => NAME[a])) },
    hint1: tip('Stelle dir vor, die erste Größe verdoppelt sich. Was passiert mit der zweiten?'),
    hint2: tip('Verdoppelt sie sich: direkt proportional. Halbiert sie sich: indirekt proportional. Sonst: keines von beiden.'),
    solution: [satz(x.grund), satz(`Die Zuordnung ist ${NAME[x.art]}.`)],
  };
}

interface Sach {
  readonly id: string;
  readonly einheit: string;
  readonly ding: (n: number) => string;
  readonly text: (a: number, b: number, c: number) => string;
  readonly antwort: (c: number, d: number) => string;
}

const SACH: readonly Sach[] = [
  { id: 'pumpen', einheit: 'Stunden', ding: (n) => (n === 1 ? '1 Pumpe' : `${n} Pumpen`), text: (a, b, c) => `${a === 1 ? 'Eine Pumpe braucht' : `${a} gleiche Pumpen brauchen`} ${b} Stunden, um ein Becken zu leeren. Berechne, wie viele Stunden ${c} solche Pumpen brauchen.`, antwort: (c, d) => `${c} Pumpen brauchen ${d} Stunden.` },
  { id: 'futter', einheit: 'Tage', ding: (n) => `${n} Pferde`, text: (a, b, c) => `Ein Heuvorrat reicht für ${a} Pferde ${b} Tage. Jedes Pferd frisst täglich gleich viel. Berechne, wie viele Tage er für ${c} Pferde reicht.`, antwort: (c, d) => `Für ${c} Pferde reicht der Vorrat ${d} Tage.` },
  { id: 'fliesen', einheit: 'Stunden', ding: (n) => (n === 1 ? '1 Person' : `${n} Personen`), text: (a, b, c) => `${a} Personen brauchen für das Schmücken der Turnhalle ${b} Stunden. Alle arbeiten gleich schnell. Berechne, wie viele Stunden ${c} Personen brauchen.`, antwort: (c, d) => `${c} Personen brauchen ${d} Stunden.` },
  { id: 'reihen', einheit: 'Stühle', ding: (n) => (n === 1 ? '1 Reihe' : `${n} Reihen`), text: (a, b, c) => `Alle Stühle in der Aula stehen in ${a} Reihen mit je ${b} Stühlen. Sie sollen in ${c} gleich lange Reihen umgestellt werden. Berechne die Anzahl der Stühle je Reihe.`, antwort: (c, d) => `In jeder der ${c} Reihen stehen ${d} Stühle.` },
  { id: 'geschwindigkeit', einheit: 'min', ding: (n) => `${n} km/h`, text: (a, b, c) => `Mit gleichbleibend ${a} km/h dauert eine Radstrecke ${b} min. Berechne, wie viele Minuten sie mit gleichbleibend ${c} km/h dauert.`, antwort: (c, d) => `Mit ${c} km/h dauert die Strecke ${d} min.` },
];

function sachWerte(rand: RandomSource, s: Sach, vielfach: boolean): [number, number, number, number] {
  for (;;) {
    const a = s.id === 'geschwindigkeit' ? rand.pick([10, 12, 15, 18, 20, 24]) : rand.int(2, 12);
    const b = s.id === 'geschwindigkeit' ? rand.pick([20, 24, 30, 36, 40, 45, 60]) : rand.int(4, s.id === 'reihen' ? 24 : s.id === 'fliesen' ? 8 : 30);
    const c = s.id === 'geschwindigkeit' ? rand.pick([10, 12, 15, 18, 20, 24]) : rand.int(2, 15);
    // c = b hieße: Die Antwort a steht schon in der Aufgabe (AT-E2).
    if (a === c || b === c || (a * b) % c !== 0) continue;
    const d = (a * b) / c;
    if (d < 2 || d > 90 || (s.id === 'pumpen' && d > 40) || (s.id === 'fliesen' && (d > 8 || a * b > 48))) continue;
    const glatt = c % a === 0 || a % c === 0;
    if (glatt === vielfach) return [a, b, c, d];
  }
}

function sachVielfach(rand: RandomSource): ZwDraft {
  const s = rand.pick(SACH);
  const [a, b, c, d] = sachWerte(rand, s, true);
  const mehr = c > a;
  const k = mehr ? c / a : a / c;
  const [vielfach, teil] = k === 2 ? ['das Doppelte', 'die Hälfte'] : [`das ${k}-Fache`, `der ${k}. Teil`];
  return {
    variant: 'sachaufgabe-vielfaches',
    params: { kontext: s.id, a, b, c, einheit: s.einheit },
    prompt: s.text(a, b, c),
    antwort: { art: 'zahl', wert: d },
    hint1: tip('Die Zuordnung ist indirekt proportional.'),
    hint2: tip(`Vergleiche ${a} und ${c}: Das ist ${mehr ? vielfach : teil}. Dann gehört dazu ${mehr ? teil : vielfach}.`),
    solution: [schritt(`${s.ding(a)}:`, `${b}\\text{ ${s.einheit}}`), schritt(`${s.ding(c)}:`, `${b} ${mehr ? ':' : '\\cdot'} ${k} = ${d}`), satz(s.antwort(c, d))],
  };
}

function sachDreisatz(rand: RandomSource): ZwDraft {
  const s = rand.pick(SACH);
  const [a, b, c, d] = sachWerte(rand, s, false);
  return {
    variant: 'sachaufgabe-dreisatz',
    params: { kontext: s.id, a, b, c, einheit: s.einheit },
    prompt: s.text(a, b, c),
    antwort: { art: 'zahl', wert: d },
    hint1: tip('Die Zuordnung ist indirekt proportional. Nutze die Produktgleichheit oder den Dreisatz.'),
    hint2: tip('Das Produkt ist immer gleich:', `${a} \\cdot ${b} = ${a * b}`),
    solution: [schritt('Produkt bestimmen:', `${a} \\cdot ${b} = ${a * b}`), schritt('Durch den neuen Wert dividieren:', `${a * b} : ${c} = ${d}`), satz(s.antwort(c, d))],
  };
}

function restaufgabe(rand: RandomSource): ZwDraft {
  for (;;) {
    const a = rand.int(3, 12);
    const tage = rand.int(6, 24);
    const vorbei = rand.int(2, tage - 3);
    const dazu = rand.int(1, 6) * rand.pick([1, 1, -1]);
    const c = a + dazu;
    const rest = tage - vorbei;
    if (c < 2 || (a * rest) % c !== 0) continue;
    const d = (a * rest) / c;
    if (d < 2 || d > 30) continue;
    return {
      variant: 'rest-des-vorrats',
      params: { a, tage, vorbei, dazu, einheit: 'Tage' },
      prompt: `Ein Futtervorrat reicht für ${a} Ziegen ${tage} Tage. Jede Ziege frisst täglich gleich viel. Nach ${vorbei} Tagen ${dazu > 0 ? (dazu === 1 ? 'kommt eine Ziege dazu' : `kommen ${dazu} Ziegen dazu`) : dazu === -1 ? 'wird eine Ziege verkauft' : `werden ${-dazu} Ziegen verkauft`}. Berechne, wie viele Tage der Rest des Vorrats noch reicht.`,
      antwort: { art: 'zahl', wert: d },
      hint1: tip(`Überlege zuerst: Wie lange würde der Rest noch für ${a} Ziegen reichen?`),
      hint2: tip(`Für ${a} Ziegen wären es noch ${rest} Tage. Jetzt sind es ${c} Ziegen. Nutze die Produktgleichheit.`),
      solution: [schritt(`Rest für ${a} Ziegen in Tagen:`, `${tage} - ${vorbei} = ${rest}`), schritt('Produkt bestimmen:', `${a} \\cdot ${rest} = ${a * rest}`), schritt(`Rest für ${c} Ziegen:`, `${a * rest} : ${c} = ${d}`), satz(`Der Rest reicht noch ${d} Tage.`)],
    };
  }
}

function kosten(rand: RandomSource): ZwDraft {
  for (;;) {
    const a = rand.pick([20, 24, 25, 30, 32, 36, 40]);
    const b = rand.int(8, 24);
    const krank = rand.pick([2, 4, 5, 6, 8, 10]);
    const c = a - krank;
    // Eine Busmiete unter 300 € wäre unrealistisch.
    if (a * b < 300 || (a * b) % c !== 0) continue;
    const mehr = (a * b) / c - b;
    if (mehr < 1 || mehr > 12) continue;
    return {
      variant: 'busfahrt',
      params: { a, b, krank, einheit: '€' },
      prompt: `Für einen Ausflug wird ein Bus zum festen Preis gemietet. Alle zahlen gleich viel: Bei ${a} Teilnehmenden sind es ${b} € je Person. ${krank} Personen sagen ab. Berechne, wie viel Euro jede verbleibende Person mehr zahlen muss.`,
      antwort: { art: 'zahl', wert: mehr },
      hint1: tip('Der Gesamtpreis bleibt gleich. Berechne ihn zuerst.'),
      hint2: tip(`Jetzt teilen sich ${c} Personen den Preis:`, `${a} \\cdot ${b}\\text{ €} = ${a * b}\\text{ €}`),
      solution: [schritt('Gesamtpreis:', `${a} \\cdot ${b}\\text{ €} = ${a * b}\\text{ €}`), schritt(`Preis je Person bei ${c} Personen:`, `${a * b}\\text{ €} : ${c} = ${b + mehr}\\text{ €}`), schritt('Unterschied:', `${b + mehr}\\text{ €} - ${b}\\text{ €} = ${mehr}\\text{ €}`), satz(`Jede Person muss ${mehr} € mehr zahlen.`)],
    };
  }
}

export const pro01s7 = m07('M07-PRO-01', LB7.proportionalitaeten, [
  neuerPreis,
  eine((rand) => grundwert(rand, true), (rand) => grundwert(rand, false)),
  eine(ohneMwst, zweimal),
]);
export const zin01 = m07('M07-ZIN-01', LB7.proportionalitaeten, [eine(jahreszinsen, jahreszinsen, begriffe), eine(zinssatz, kapital), eine(endbetrag, vergleich)]);
export const ind01 = m07('M07-IND-01', LB7.proportionalitaeten, [eine(tabelleErgaenzen, erkennen), eine(tabellePruefen, graphAblesen), eine(graphProdukt, zuordnungsart)]);
export const ind02 = m07('M07-IND-02', LB7.proportionalitaeten, [sachVielfach, sachDreisatz, eine(restaufgabe, kosten)]);
