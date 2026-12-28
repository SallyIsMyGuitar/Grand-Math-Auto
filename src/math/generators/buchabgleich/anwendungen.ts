// BU-4: Anwendungen für Wurzelburg (Jgst. 9). Fachlich abgenommen (BU-F1).
// Änderungen und Ergänzungen der Qualitätsdurchsicht M07 bis M09 sind noch nicht fachlich freigegeben.
import type { ZwAntwort } from '../zwHelpers';
import { bruchwert } from '../welten34/bau';
import { bruchTex, familie, felder, ggt, klartext, summe, waehleText, zahl, ziehe } from '../grundwissen/bau';

/** Auswahl aus Gleichungssystemen; das erste ist richtig. Angezeigt wird zweizeilig, vorgelesen „… und …“. */
const waehleSystem = (...systeme: readonly (readonly [string, string])[]): ZwAntwort => ({
  art: 'auswahl',
  optionen: systeme.map(([oben, unten], i) => ({
    text: `${klartext(oben)} und ${klartext(unten)}`,
    formula: `\\begin{aligned} ${oben.replace('=', '&=')} \\\\ ${unten.replace('=', '&=')} \\end{aligned}`,
    correct: i === 0,
  })),
});

export const m09anw01 = familie('M09-ANW-01', 'RS-M9-LB3', 9, [
  {
    'diagonal-durch-die-oeffnung': (r) => {
      const [wo, a, b, c] = r.pick([
        ['Türöffnung', 7, 24, 25], ['Türöffnung', 10, 24, 26], ['Türöffnung', 15, 20, 25],
        ['Fensteröffnung', 5, 12, 13], ['Fensteröffnung', 8, 15, 17], ['Fensteröffnung', 9, 12, 15], ['Fensteröffnung', 12, 16, 20],
      ] as const);
      const was = r.pick(['Glasscheibe', 'Holzplatte', 'Spanplatte'] as const);
      return {
        params: { a, b, wo, was },
        text: `Eine lange, sehr dünne ${was} wird schräg durch eine rechteckige ${wo} geschoben. Die Öffnung ist ${a} dm breit und ${b} dm hoch. Wie breit darf die ${was} höchstens sein? Gib die Breite in dm an.`,
        antwort: zahl(c),
        tipps: ['Welche Strecke in einem Rechteck ist die längste?', 'Breite, Höhe und Diagonale der Öffnung bilden ein rechtwinkliges Dreieck.'],
        loesung: ['Die Diagonale ist die längste Strecke in der Öffnung.', ['Satz des Pythagoras:', `${a}^2 + ${b}^2 = ${c * c}`], ['Wurzel ziehen:', `\\sqrt{${c * c}} = ${c}`], `Die ${was} darf höchstens ${c} dm breit sein.`],
      };
    },
    'steigung-in-prozent': (r) => {
      // Übliche Steigungen: Fahrwege bis etwa 15 %, Skipisten von 15 % bis 45 %.
      const [was, von, bis] = r.pick([['Bergstraße', 6, 14], ['Zufahrt', 4, 15], ['Skipiste', 15, 45], ['Forststraße', 5, 14]] as const);
      const [p, d] = ziehe(r, (t) => [t.int(von, bis), was === 'Zufahrt' ? t.pick([50, 150, 200]) : t.pick([50, 150, 200, 250, 300, 400, 600])] as const, ([q, e]) => (q * e) % 100 === 0);
      const h = (p * d) / 100;
      return {
        params: { d, h, was },
        text: `Eine ${was} überwindet auf ${d} m waagrechter Entfernung einen Höhenunterschied von ${h} m. Wie viel Prozent beträgt die Steigung?`,
        antwort: zahl(p),
        tipps: ['Die Steigung vergleicht den Höhenunterschied mit der waagrechten Entfernung.', ['Wie bei einer Geraden:', 'm = \\frac{\\text{Höhenunterschied}}{\\text{waagrechte Entfernung}}']],
        loesung: [['Steigung:', `m = \\tfrac{${h}}{${d}} = \\tfrac{${p}}{100}`], `Die Steigung beträgt ${p} %.`],
      };
    },
    'gegenereignis-zum-text': (r) => {
      const [versuch, treffer] = r.pick([
        ['Freiwürfe beim Basketball', 'Treffer'], ['Würfe mit einem Spielwürfel', 'Sechser'], ['Drehungen eines Glücksrads', 'Gewinne'],
      ] as const);
      const n = r.int(5, 10);
      const mindestens = r.bool();
      const k = r.int(2, n - 2);
      const T = (wort: string, i: number): string => `${wort} ${i} ${i === 1 ? treffer.replace('Gewinne', 'Gewinn') : treffer}`;
      const e = mindestens ? T('mindestens', k) : T('höchstens', k);
      const gegen = mindestens ? T('höchstens', k - 1) : T('mindestens', k + 1);
      return {
        params: { n, k, mindestens, treffer },
        text: `Es werden ${n} ${versuch} betrachtet. Ereignis E: „${e}“. Welches ist das Gegenereignis von E?`,
        antwort: waehleText(gegen, mindestens ? [T('höchstens', k), T('genau', k - 1), T('mehr als', k)] : [T('mindestens', k), T('genau', k + 1), T('weniger als', k)]),
        tipps: ['Welche Anzahlen gehören zu E? Zum Gegenereignis gehören alle übrigen.', `Prüfe, ob die Anzahl ${k} zu E gehört. Dann darf sie nicht zum Gegenereignis gehören.`],
        loesung: [`Zu E gehören die Anzahlen ${mindestens ? `${k} bis ${n}` : `0 bis ${k}`}.`, `Übrig bleiben die Anzahlen ${mindestens ? `0 bis ${k - 1}` : `${k + 1} bis ${n}`}.`, `Gegenereignis: „${gegen}“`],
      };
    },
  },
  {
    'gleichungssystem-zum-text': (r) => {
      const [a, b, x, y] = ziehe(r, (t) => [t.int(6, 14), t.int(3, 9), t.int(12, 60), t.int(12, 60)] as const, ([p, q, v, w]) => p > q + 1 && v !== w);
      const [wer, gross, klein] = r.pick([
        ['Das Freibad verkauft', 'Karten für Erwachsene', 'Karten für Kinder'],
        ['Das Schultheater verkauft', 'Karten in der ersten Reihe', 'Karten in den übrigen Reihen'],
        ['Der Zoo verkauft', 'Tageskarten', 'Abendkarten'],
      ] as const);
      const [n, g] = [x + y, a * x + b * y];
      const anzahl = `x + y = ${n}`;
      const preis = (p: number, q: number, s: number): string => `${summe([p, 'x'], [q, 'y'])} = ${s}`;
      return {
        params: { a, b, x, y },
        text: `${wer} x ${gross} zu je ${a} € und y ${klein} zu je ${b} €. Es sind zusammen ${n} Karten für insgesamt ${g} €. Welches Gleichungssystem passt?`,
        antwort: waehleSystem([anzahl, preis(a, b, g)], [anzahl, preis(b, a, g)], [`x + y = ${g}`, preis(a, b, n)], [`x - y = ${n}`, preis(a, b, g)]),
        tipps: ['Eine Gleichung beschreibt die Anzahl der Karten, die andere den Gesamtpreis.', `Für die x Karten werden zusammen ${a} · x € bezahlt.`],
        loesung: [['Anzahl der Karten:', anzahl], ['Gesamtpreis in Euro:', preis(a, b, g)]],
      };
    },
    radumdrehungen: (r) => {
      const [d, n] = [r.pick([35, 42, 49, 56, 63, 70]), r.pick([50, 100, 150, 200, 250, 300, 400, 500])];
      const u = (22 * d) / 7;
      const s = (n * u) / 100;
      return {
        params: { d, s },
        text: `Ein Rad hat den Durchmesser ${d} cm. Wie oft dreht es sich auf einer Strecke von ${s} m? Rechne mit dem Näherungswert für π.`,
        formel: '\\pi \\approx \\tfrac{22}{7}',
        antwort: zahl(n),
        tipps: ['Bei einer Umdrehung rollt das Rad genau um seinen Umfang weiter.', 'Berechne den Umfang in cm und wandle die Strecke in cm um.'],
        loesung: [['Umfang in cm:', `u = \\tfrac{22}{7} \\cdot ${d} = ${u}`], ['Strecke in cm:', `${s} \\cdot 100 = ${s * 100}`], ['Umdrehungen:', `${s * 100} : ${u} = ${n}`]],
      };
    },
    'umweg-in-prozent': (r) => {
      const [[p, q, c], k] = r.pick([
        ...[10, 20, 30, 40, 50, 60, 80, 100].map((f) => [[3, 4, 5], f] as const),
        ...[2, 4, 6, 8, 10, 20].map((f) => [[7, 24, 25], f] as const),
      ]);
      const [a, b, diagonale] = [p * k, q * k, c * k];
      const [mehr, prozent] = [a + b - diagonale, ((p + q - c) * 100) / c];
      const was = r.pick(diagonale <= 100 ? ['Eine Wiese', 'Ein Parkplatz', 'Ein Schulhof'] : diagonale <= 200 ? ['Eine Wiese', 'Ein Parkplatz'] : ['Eine Wiese']);
      return {
        params: { a, b, was },
        text: `${was} ist ein Rechteck mit den Seitenlängen ${a} m und ${b} m. Du gehst an zwei Seiten entlang zur gegenüberliegenden Ecke statt geradeaus auf der Diagonalen. Wie viel Meter mehr sind das? Wie viel Prozent der Diagonale beträgt der Mehrweg?`,
        antwort: felder([['Mehrweg:'], mehr, '\\text{m}'], [['Das sind'], prozent, '\\%']),
        tipps: ['Berechne zuerst die Länge der Diagonale. Klammere dafür einen gemeinsamen Faktor der Seitenlängen aus.', 'Der Grundwert für den Prozentsatz ist die Länge der Diagonale.'],
        loesung: [
          ['Gemeinsamer Faktor:', `${a} = ${k} \\cdot ${p}, \\quad ${b} = ${k} \\cdot ${q}`],
          ['Diagonale in m:', `${k} \\cdot \\sqrt{${p}^2 + ${q}^2} = ${k} \\cdot ${c} = ${diagonale}`],
          ['Mehrweg in m:', `${a} + ${b} - ${diagonale} = ${mehr}`],
          ['Anteil an der Diagonale:', `\\tfrac{${mehr}}{${diagonale}} = \\tfrac{${prozent}}{100} = ${prozent}\\,\\%`],
        ],
      };
    },
    'chance-und-wahrscheinlichkeit': (r) => {
      const [a, b] = ziehe(r, (t) => [t.int(1, 9), t.int(1, 9)] as const, ([p, q]) => p !== q && ggt(p, q) === 1);
      const was = r.pick(a < b ? ['einen Sieg der Heimmannschaft', 'einen Gewinn beim Losen', 'einen trockenen Wandertag'] : ['einen Sieg der Heimmannschaft', 'einen trockenen Wandertag']);
      return {
        params: { a, b, was },
        text: `Die Chancen für ${was} stehen ${a} zu ${b}. Das heißt: Auf ${a === 1 ? 'einen günstigen Fall' : `${a} günstige Fälle`} ${b === 1 ? 'kommt ein ungünstiger' : `kommen ${b} ungünstige`}. Alle Fälle sind gleich wahrscheinlich. Gib die Wahrscheinlichkeit als Bruch an.`,
        antwort: bruchwert(a, a + b),
        tipps: ['Wie viele Fälle sind es insgesamt?', 'Im Nenner steht die Anzahl aller Fälle, nicht die der ungünstigen.'],
        loesung: [['Alle Fälle:', `${a} + ${b} = ${a + b}`], ['Wahrscheinlichkeit:', `P(E) = \\tfrac{${a}}{${a + b}}`]],
      };
    },
  },
  {
    'gewinn-ab-wann': (r) => {
      // Materialkosten und Gewinn je Stück passen zur Ware.
      const [wer, stueck, v0, v1, m0, m1] = r.pick([
        ['Eine Schülerfirma bedruckt Taschen.', 'Tasche', 2, 5, 2, 5], ['Eine Klasse verkauft selbst gebaute Vogelhäuser.', 'Vogelhaus', 5, 9, 4, 8], ['Eine Schülerfirma stellt Kerzen her.', 'Kerze', 1, 3, 2, 4],
      ] as const);
      const [v, m, f] = ziehe(r, (t) => [t.int(v0, v1), t.int(m0, m1), t.int(24, 180)] as const, ([, g, k]) => k % 2 === 0 && k / g >= 10);
      const p = v + m;
      const x = Math.floor(f / m) + 1;
      const [jeS, mehrzahl] = { Tasche: ['jede Tasche', 'Taschen'], Vogelhaus: ['jedes Vogelhaus', 'Vogelhäuser'], Kerze: ['jede Kerze', 'Kerzen'] }[stueck] as [string, string];
      const [K, E] = [summe([v, 'x'], [f, '']), `${p}x`];
      return {
        params: { v, p, f, stueck },
        text: `${wer} Einmalig entstehen Kosten von ${f} €, dazu ${v} € für ${jeS}. Verkauft wird für ${p} € je Stück. Wie viele ${mehrzahl} müssen mindestens verkauft werden, damit ein Gewinn entsteht?`,
        antwort: zahl(x),
        tipps: ['Stelle für die Kosten und für die Einnahmen je eine Geradengleichung auf.', 'Ein Gewinn entsteht erst, wenn die Einnahmen größer als die Kosten sind. Gleich viel reicht nicht.'],
        loesung: [
          ['Kosten in Euro:', `y = ${K}`],
          ['Einnahmen in Euro:', `y = ${E}`],
          ['Gewinn:', `${E} > ${K} \\;\\Rightarrow\\; x > ${f % m === 0 ? f / m : bruchTex(f, m)}`],
          `Es müssen mindestens ${x} ${mehrzahl} verkauft werden.`,
        ],
      };
    },
    'mindestens-einmal': (r) => {
      const [k, d, n] = ziehe(r, (t) => [t.int(1, 4), t.int(3, 10), t.int(2, 3)] as const, ([g, f, m]) => g < f && f - g > 1 && f ** m <= 216);
      const nein = (d - k) ** n;
      const alle = d ** n;
      const mal = n === 2 ? 'zweimal' : 'dreimal';
      return {
        params: { k, d, n },
        text: `Ein Glücksrad hat ${d} gleich große Felder, ${k === 1 ? 'eines davon ist ein Gewinnfeld' : `${k} davon sind Gewinnfelder`}. Es wird ${mal} gedreht. Mit welcher Wahrscheinlichkeit gewinnt man mindestens einmal? Gib einen Bruch an.`,
        antwort: bruchwert(alle - nein, alle),
        tipps: ['Was ist das Gegenereignis von „mindestens einmal gewinnen“?', ['Rechne über das Gegenereignis:', 'P(E) = 1 - P(\\overline{E})']],
        loesung: [
          ['Kein Gewinn bei einer Drehung:', `\\tfrac{${d - k}}{${d}}`],
          [`Kein Gewinn bei ${n} Drehungen:`, `\\left(\\tfrac{${d - k}}{${d}}\\right)^{${n}} = \\tfrac{${nein}}{${alle}}`],
          ['Mindestens ein Gewinn:', `1 - \\tfrac{${nein}}{${alle}} = \\tfrac{${alle - nein}}{${alle}}${ggt(alle - nein, alle) > 1 ? ` = ${bruchTex(alle - nein, alle)}` : ''}`],
        ],
      };
    },
  },
]);
