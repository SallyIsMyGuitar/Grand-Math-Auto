// Jahrgangsstufe 9, zentrische Streckung, Pythagoras, Trigonometrie und Kreis (GW9-06 bis GW9-19, EZ9-01, EZ9-03, EZ9-04).
import type { GeoSkizzeFigure } from '../../types';
import type { RandomSource } from '../../random';
import { punkt, skizze } from '../zwHelpers';
import { bruchTex, gekuerzt, bruchwert, cm, familie, ggt, kl, PKT, summe, TRIPEL, tripel, ungleichNull, waehleFormel, waehleText, zahl } from './bau';

const FAKTOREN = [[1, 2], [3, 2], [2, 1], [5, 2], [3, 1], [2, 3], [4, 3], [3, 4]] as const;
const btr = (s: string): string => `\\lvert\\overline{${s}}\\rvert`;

export const m09str01 = familie('M09-STR-01', 'RS-M9-LB2', 9, [
  {
    bildlaenge: (r) => {
      const [n, d] = r.pick(FAKTOREN);
      const [s, l] = [r.pick([1, -1]), d * r.int(2, 9)];
      return {
        params: { n, d, s, l },
        text: 'Die Strecke AB wird durch eine zentrische Streckung mit dem Faktor k abgebildet. Berechne die Länge der Bildstrecke in Zentimetern.',
        formel: `${btr('AB')} = ${cm(l)}, \\quad k = ${bruchTex(s * n, d)}`,
        antwort: zahl((l * n) / d),
        tipps: [['Für die Bildstrecke gilt:', `${btr("A'B'")} = \\lvert k \\rvert \\cdot ${btr('AB')}`], 'Längen sind immer positiv. Rechne mit dem Betrag von k.'],
        loesung: [['Einsetzen:', `${btr("A'B'")} = ${bruchTex(n, d)} \\cdot ${cm(l)} = ${cm((l * n) / d)}`]],
      };
    },
    eigenschaft: (r) => {
      const wahr = ['Bildstrecke und Urstrecke sind parallel.', 'Winkel behalten ihre Größe.', 'Geraden werden auf Geraden abgebildet.', 'Kreise werden auf Kreise abgebildet.', 'Das Verhältnis zweier Streckenlängen bleibt gleich.'];
      const falsch = ['Alle Strecken behalten ihre Länge.', 'Winkel werden mit dem Faktor k vergrößert.', 'Figur und Bildfigur sind immer kongruent.', 'Jeder Punkt der Figur ist ein Fixpunkt.', 'Der Umlaufsinn der Figur wird umgekehrt.'];
      const [i, k] = [r.int(0, 4), r.int(0, 4)];
      return {
        params: { i, k },
        text: 'Welche Eigenschaft hat jede zentrische Streckung?',
        antwort: waehleText(wahr[i]!, [0, 1, 2].map((q) => falsch[(k + q) % 5]!)),
        tipps: ['Stelle dir vor, eine Figur wird maßstäblich vergrößert oder verkleinert.', 'Die Form bleibt erhalten, die Größe im Allgemeinen nicht.'],
        loesung: ['Eine zentrische Streckung erhält die Form der Figur, aber im Allgemeinen nicht ihre Größe.', `Richtig ist: ${wahr[i]}`],
      };
    },
  },
  {
    streckungsfaktor: (r) => {
      const [n, d] = r.pick(FAKTOREN);
      const q = r.int(2, 6);
      return {
        params: { n, d, q },
        text: 'Eine Strecke wird mit einem positiven Faktor k zentrisch gestreckt. Bestimme k.',
        formel: `${btr('AB')} = ${cm(d * q)}, \\quad ${btr("A'B'")} = ${cm(n * q)}`,
        antwort: bruchwert(n, d),
        tipps: ['Der Faktor vergleicht die Bildstrecke mit der Urstrecke.', 'Teile die Länge der Bildstrecke durch die Länge der Urstrecke und kürze.'],
        loesung: [['Quotient:', `k = ${gekuerzt(n * q, d * q)}`]],
      };
    },
    'lage-des-bildes': (r) => {
      const [n, d] = r.pick(FAKTOREN);
      const s = r.pick([1, -1]);
      const seite = (v: number): string => (v > 0 ? 'auf derselben Seite von Z' : 'auf der anderen Seite von Z');
      const g = (b: boolean): string => (b ? 'vergrößert' : 'verkleinert');
      const T = (v: number, b: boolean): string => `Das Bild liegt ${seite(v)} und ist ${g(b)}.`;
      const gross = n > d;
      return {
        params: { n, d, s },
        text: 'Eine Figur wird vom Zentrum Z aus mit dem Faktor k gestreckt. Was gilt für das Bild?',
        formel: `k = ${bruchTex(s * n, d)}`,
        antwort: waehleText(T(s, gross), [T(-s, gross), T(s, !gross), T(-s, !gross)]),
        tipps: ['Das Vorzeichen von k bestimmt die Seite, der Betrag von k die Größe.', 'Ist der Betrag von k größer als 1, wird die Figur größer.'],
        loesung: [`k ist ${s > 0 ? 'positiv' : 'negativ'}: Das Bild liegt ${seite(s)}.`, `Der Betrag von k ist ${gross ? 'größer' : 'kleiner'} als 1: Das Bild ist ${g(gross)}.`],
      };
    },
  },
  {
    bildpunkt: (r) => {
      const [x, y] = [ungleichNull(r, 5), ungleichNull(r, 5)];
      const k = r.pick([2, 3, -2, -3, -1]);
      const [u, v] = [x === y ? x + (x === 5 ? -1 : 1) || 2 : x, y];
      return {
        params: { x: u, y: v, k },
        text: 'Der Punkt P wird vom Ursprung aus mit dem Faktor k zentrisch gestreckt. Welche Koordinaten hat der Bildpunkt?',
        formel: `${PKT('P', u, v)}, \\quad k = ${k}`,
        antwort: waehleFormel(PKT("P'", k * u, k * v), [PKT("P'", -k * u, -k * v), PKT("P'", k * u, v), PKT("P'", u + k, v + k), PKT("P'", k * v, k * u)].filter((f) => f !== PKT("P'", k * u, k * v))),
        tipps: ['Bei Zentrum im Ursprung werden beide Koordinaten gleich behandelt.', 'Multipliziere jede Koordinate mit k und achte auf die Vorzeichen.'],
        loesung: [['x-Koordinate:', `${k} \\cdot ${kl(u)} = ${k * u}`], ['y-Koordinate:', `${k} \\cdot ${kl(v)} = ${k * v}`], ['Bildpunkt:', PKT("P'", k * u, k * v)]],
      };
    },
    'abstand-urpunkt-bildpunkt': (r) => {
      const [l, k] = [r.int(2, 9), r.pick([-4, -3, -2, 2, 3, 4, 5])];
      const e = l * Math.abs(k - 1);
      return {
        params: { l, k },
        text: `Der Punkt P ist ${l} cm vom Zentrum Z entfernt. Er wird mit dem Faktor k auf P′ abgebildet. Wie weit sind P und P′ voneinander entfernt? Gib die Länge in Zentimetern an.`,
        formel: `k = ${k}`,
        antwort: zahl(e),
        tipps: ['Berechne zuerst den Abstand des Bildpunkts von Z.', k < 0 ? 'Bei negativem k liegt Z zwischen P und P′.' : 'Bei positivem k liegen P und P′ auf derselben Seite von Z.'],
        loesung: [['Abstand des Bildpunkts von Z:', `${Math.abs(k)} \\cdot ${cm(l)} = ${cm(l * Math.abs(k))}`], [k < 0 ? 'Beide Abstände addieren:' : 'Differenz der Abstände:', `${l * Math.abs(k)} ${k < 0 ? '+' : '-'} ${l} = ${e}`], `Die Punkte sind ${e} cm voneinander entfernt.`],
      };
    },
  },
]);

/** Zeichenfläche der Strahlensatz-Skizzen in Einheiten des Renderers (40 px): so flach, dass sie bei 820 px Bildhöhe ganz sichtbar sind. */
const STRAHL_BREITE = 8.3;
const STRAHL_HOEHE = 3.1;
type XY = readonly [number, number];
/** Maßstäblich auf die Zeichenfläche gebracht (ein Faktor für alle Punkte). */
function aufFlaeche(p: readonly XY[]): XY[] {
  const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
  const m = Math.min(STRAHL_BREITE / (Math.max(...xs) - Math.min(...xs)), STRAHL_HOEHE / (Math.max(...ys) - Math.min(...ys)));
  return p.map(([x, y]) => [m * x + 0, m * y + 0]);
}

/**
 * Maßstäbliche V- oder X-Figur mit Zentrum Z; `k` ist das (vorzeichenbehaftete) Verhältnis der Strahlabschnitte. Gegeben sind ZA und
 * entweder ZB oder die Parallele AB; ihre Längen stimmen im Bild mit den Angaben überein. Frei bleiben ein Winkel und die Drehung: Genommen
 * wird die Lage, in der die Punkte am weitesten auseinanderliegen.
 */
export function strahlenfigur(k: number, za: number, zweite: { readonly zb: number } | { readonly ab: number }): GeoSkizzeFigure {
  const grad = Math.PI / 180;
  let beste: readonly XY[] = [];
  let guete = -1;
  for (const winkel of [50, 60, 40, 70, 80, 90, 100, 110]) {
    // Dreieck ZAB: Winkel bei Z (ZB gegeben) oder bei A (AB gegeben).
    const zb = 'zb' in zweite ? zweite.zb : Math.sqrt(za * za + zweite.ab ** 2 - 2 * za * zweite.ab * Math.cos(winkel * grad));
    const beiZ = 'zb' in zweite ? winkel * grad : Math.acos((za * za + zb * zb - zweite.ab ** 2) / (2 * za * zb));
    for (const drehung of [0, 10, -10, 20, -20, 30, -30, -40, -50, -60]) {
      const [w1, w2] = [drehung * grad, drehung * grad + beiZ];
      const [A, B]: [XY, XY] = [[za * Math.cos(w1), za * Math.sin(w1)], [zb * Math.cos(w2), zb * Math.sin(w2)]];
      const p = aufFlaeche([[0, 0], A, B, [k * A[0], k * A[1]], [k * B[0], k * B[1]]]);
      const abstaende = p.flatMap((u, i) => p.slice(i + 1).map((v) => Math.hypot(u[0] - v[0], u[1] - v[1])));
      // Ab etwa 40 px Abstand ist die Skizze gut lesbar; dann zählt nur noch die gewohnte Lage (Reihenfolge oben).
      const g = Math.min(1, ...abstaende);
      if (g > guete + 1e-6) [beste, guete] = [p, g];
    }
  }
  return skizze({
    punkte: ['Z', 'A', 'B', 'C', 'D'].map((name, i) => punkt(name, ...beste[i]!)),
    linien: [
      { von: k > 0 ? 'Z' : 'C', bis: k > 0 ? 'C' : 'A', art: 'strecke', name: null, stil: 'normal' },
      { von: k > 0 ? 'Z' : 'D', bis: k > 0 ? 'D' : 'B', art: 'strecke', name: null, stil: 'normal' },
      { von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'markiert' },
      { von: 'C', bis: 'D', art: 'strecke', name: null, stil: 'markiert' },
    ],
  });
}
/** Maßstäbliche Peilfigur zur Flussbreite: ZC senkrecht zu den parallelen Messstrecken, denn nur dann ist ZA die Breite. */
function flussfigur(k: number, za: number, ab: number): GeoSkizzeFigure {
  const flach: XY[] = [[0, 0], [za, 0], [za, ab], [k * za, 0], [k * za, k * ab]];
  // Lange Messstrecken liegen waagrecht (Vierteldrehung), damit A und C weit genug auseinanderliegen.
  const [quer, hoch] = [aufFlaeche(flach), aufFlaeche(flach.map(([x, y]) => [y, -x]))];
  const abstand = (q: readonly XY[]): number => Math.min(Math.hypot(q[1]![0] - q[2]![0], q[1]![1] - q[2]![1]), Math.hypot(q[1]![0] - q[3]![0], q[1]![1] - q[3]![1]));
  const p = abstand(hoch) > abstand(quer) ? hoch : quer;
  return skizze({
    punkte: ['Z', 'A', 'B', 'C', 'D'].map((name, i) => punkt(name, ...p[i]!)),
    linien: [
      { von: 'Z', bis: 'C', art: 'strecke', name: null, stil: 'normal' },
      { von: 'Z', bis: 'D', art: 'strecke', name: null, stil: 'normal' },
      { von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'markiert' },
      { von: 'C', bis: 'D', art: 'strecke', name: null, stil: 'markiert' },
    ],
    winkel: [
      { scheitel: 'A', schenkel1: 'C', schenkel2: 'B', beschriftung: null, recht: true },
      { scheitel: 'C', schenkel1: 'D', schenkel2: 'Z', beschriftung: null, recht: true },
    ],
  });
}
const VERH = [[3, 2], [2, 1], [5, 2], [3, 1], [4, 3], [5, 3]] as const;
const PAR = 'AB ist parallel zu CD.';

export const m09str02 = familie('M09-STR-02', 'RS-M9-LB2', 9, [
  {
    'v-figur': (r) => {
      const [n, d] = r.pick(VERH);
      const [a, b] = [d * r.int(1, 4), d * r.int(1, 4)];
      return {
        params: { n, d, a, b },
        text: `${PAR} Berechne die Länge der Strecke ZD in Zentimetern.`,
        formel: `${btr('ZA')} = ${cm(a)}, \\quad ${btr('ZC')} = ${cm((a * n) / d)}, \\quad ${btr('ZB')} = ${cm(b)}`,
        figur: strahlenfigur(n / d, a, { zb: b }),
        antwort: zahl((b * n) / d),
        tipps: ['Vergleiche die Abschnitte auf den beiden Strahlen.', ['Erster Strahlensatz:', `\\frac{${btr('ZD')}}{${btr('ZB')}} = \\frac{${btr('ZC')}}{${btr('ZA')}}`]],
        loesung: [['Verhältnis:', `${gekuerzt((a * n) / d, a)}`], ['Strecke ZD:', `${bruchTex(n, d)} \\cdot ${cm(b)} = ${cm((b * n) / d)}`]],
      };
    },
    'x-figur': (r) => {
      const [n, d] = r.pick(VERH);
      const [a, b] = [d * r.int(1, 4), d * r.int(1, 4)];
      return {
        params: { n, d, a, b },
        text: `${PAR} Die Strecken AC und BD schneiden sich in Z. Berechne die Länge der Strecke CD in Zentimetern.`,
        formel: `${btr('ZA')} = ${cm(a)}, \\quad ${btr('ZC')} = ${cm((a * n) / d)}, \\quad ${btr('AB')} = ${cm(b)}`,
        figur: strahlenfigur(-n / d, a, { ab: b }),
        antwort: zahl((b * n) / d),
        tipps: ['Hier brauchst du den Strahlensatz mit den parallelen Strecken.', ['Zweiter Strahlensatz:', `\\frac{${btr('CD')}}{${btr('AB')}} = \\frac{${btr('ZC')}}{${btr('ZA')}}`]],
        loesung: [['Verhältnis:', `${gekuerzt((a * n) / d, a)}`], ['Strecke CD:', `${bruchTex(n, d)} \\cdot ${cm(b)} = ${cm((b * n) / d)}`]],
      };
    },
  },
  {
    'kurze-parallele': (r) => {
      const [n, d] = r.pick(VERH);
      const [a, b] = [d * r.int(1, 4), d * r.int(1, 4)];
      return {
        params: { n, d, a, b },
        text: `${PAR} Berechne die Länge der Strecke AB in Zentimetern.`,
        formel: `${btr('ZA')} = ${cm(a)}, \\quad ${btr('ZC')} = ${cm((a * n) / d)}, \\quad ${btr('CD')} = ${cm((b * n) / d)}`,
        figur: strahlenfigur(n / d, a, { ab: b }),
        antwort: zahl(b),
        tipps: ['Stelle eine Verhältnisgleichung mit der gesuchten Strecke im Zähler auf.', ['Zweiter Strahlensatz:', `\\frac{${btr('AB')}}{${btr('CD')}} = \\frac{${btr('ZA')}}{${btr('ZC')}}`]],
        loesung: [['Verhältnis:', `${gekuerzt(a, (a * n) / d)}`], ['Strecke AB:', `${bruchTex(d, n)} \\cdot ${cm((b * n) / d)} = ${cm(b)}`]],
      };
    },
    'abschnitt-zwischen-parallelen': (r) => {
      const [n, d] = r.pick(VERH);
      const [a, b] = [d * r.int(1, 4), d * r.int(2, 4)];
      const e = (b * (n - d)) / d;
      return {
        params: { n, d, a, b },
        text: `${PAR} Berechne die Länge der Strecke BD in Zentimetern.`,
        formel: `${btr('ZA')} = ${cm(a)}, \\quad ${btr('AC')} = ${cm((a * (n - d)) / d)}, \\quad ${btr('ZB')} = ${cm(b)}`,
        figur: strahlenfigur(n / d, a, { zb: b }),
        antwort: zahl(e),
        tipps: ['AC und BD sind die Abschnitte zwischen den Parallelen.', ['Auch für diese Abschnitte gilt:', `\\frac{${btr('BD')}}{${btr('ZB')}} = \\frac{${btr('AC')}}{${btr('ZA')}}`]],
        loesung: [['Verhältnis:', `${gekuerzt((a * (n - d)) / d, a)}`], ['Strecke BD:', `${bruchTex(n - d, d)} \\cdot ${cm(b)} = ${cm(e)}`]],
      };
    },
  },
  {
    schattenlaenge: (r) => {
      const [k, s] = [r.int(4, 12), r.int(2, 4)];
      // Türme und Kräne sind höher als 14 m.
      const was = r.pick(k >= 8 ? ['Baum', 'Turm', 'Mast', 'Kran'] : ['Baum', 'Mast']);
      return {
        params: { k, s, was },
        text: `Auf waagrechtem Boden wirft ein 2 m langer, senkrechter Stab einen ${s} m langen Schatten. Zur selben Zeit wirft ein senkrechter ${was} einen ${s * k} m langen Schatten. Wie hoch ist er? Gib die Höhe in Metern an.`,
        antwort: zahl(2 * k),
        tipps: ['Die Sonnenstrahlen sind parallel. Höhen und Schatten stehen im gleichen Verhältnis.', ['Verhältnisgleichung:', `\\frac{h}{2\\ \\text{m}} = \\frac{${s * k}\\ \\text{m}}{${s}\\ \\text{m}}`]],
        loesung: [['Verhältnis der Schatten:', `${s * k} : ${s} = ${k}`], ['Höhe:', `h = ${k} \\cdot 2\\ \\text{m} = ${2 * k}\\ \\text{m}`], `Der ${was} ist ${2 * k} m hoch.`],
      };
    },
    flussbreite: (r) => {
      const [n, d] = r.pick([[2, 1], [3, 2], [3, 1], [4, 3], [5, 3]] as const);
      // Der Fluss ist 10 m bis 40 m breit.
      const [q, u] = [r.int(Math.ceil(10 / d), Math.floor((d === 1 ? 25 : 40) / d)), r.int(4, 9)];
      // Peilung: Z am anderen Ufer; Breite x, dahinter Strecke e landeinwärts; Parallelen p (Ufer) und p·n/d.
      const x = d * q;
      const e = (n - d) * q;
      const p = d * u;
      return {
        params: { n, d, q, u },
        text: `Zur Vermessung eines Flusses wird vom Baum Z am anderen Ufer aus gepeilt. Die Peillinie ZC verläuft senkrecht zum Ufer. Am eigenen Ufer liegt die Messstrecke AB mit ${p} m, ${e} m weiter landeinwärts die parallele Messstrecke CD mit ${n * u} m. Wie breit ist der Fluss (Strecke ZA)? Gib die Breite in Metern an.`,
        figur: flussfigur(n / d, x, p),
        antwort: zahl(x),
        tipps: ['Nenne die Flussbreite x. Vom Baum bis C sind es dann x und die Strecke landeinwärts zusammen.', ['Zweiter Strahlensatz:', `\\frac{x + ${e}}{x} = \\frac{${n * u}}{${p}}`]],
        loesung: [['Über Kreuz multiplizieren:', `${p} \\cdot (x + ${e}) = ${n * u}x`], ['Ordnen:', `${p * e} = ${n * u - p}x`], ['Lösung:', `x = ${x}`], `Der Fluss ist ${x} m breit.`],
      };
    },
  },
]);

export const m09fla01 = familie('M09-FLA-01', 'RS-M9-LB2', 9, [
  {
    bildflaeche: (r) => {
      const [k, A] = [r.pick([2, 3, 4, 5, -2, -3]), r.int(2, 15)];
      return {
        params: { k, A },
        text: `Eine Figur mit dem Flächeninhalt ${A} cm² wird mit dem Faktor k zentrisch gestreckt. Berechne den Flächeninhalt der Bildfigur in Quadratzentimetern.`,
        formel: `k = ${k}`,
        antwort: zahl(k * k * A),
        tipps: ['Bei einer Streckung ändern sich Länge und Breite. Der Faktor wirkt also zweimal.', ['Für den Flächeninhalt gilt:', "A' = k^2 \\cdot A"]],
        loesung: [['Quadrat des Faktors:', `${kl(k)}^2 = ${k * k}`], ['Bildfläche:', `A' = ${k * k} \\cdot ${A} = ${k * k * A}`], `Die Bildfigur ist ${k * k * A} cm² groß.`],
      };
    },
  },
  {
    'verkleinerte-flaeche': (r) => {
      const [n, d] = r.pick([[1, 2], [1, 3], [2, 3], [3, 2], [3, 4], [5, 2], [1, 4]] as const);
      const A = d * d * r.int(1, 8);
      return {
        params: { n, d, A },
        text: `Eine Figur mit dem Flächeninhalt ${A} cm² wird mit dem Faktor k zentrisch gestreckt. Berechne den Flächeninhalt der Bildfigur in Quadratzentimetern.`,
        formel: `k = ${bruchTex(n, d)}`,
        antwort: zahl((A * n * n) / (d * d)),
        tipps: ['Quadriere zuerst den Faktor. Zähler und Nenner werden dabei beide quadriert.', ['Für den Flächeninhalt gilt:', "A' = k^2 \\cdot A"]],
        loesung: [['Quadrat des Faktors:', `k^2 = \\tfrac{${n * n}}{${d * d}}`], ['Bildfläche:', `A' = \\tfrac{${n * n}}{${d * d}} \\cdot ${A} = ${(A * n * n) / (d * d)}`]],
      };
    },
  },
  {
    'faktor-aus-flaechen': (r) => {
      const [n, d] = r.pick(FAKTOREN);
      const q = r.int(1, 6);
      return {
        params: { n, d, q },
        text: `Eine Figur mit ${d * d * q} cm² Flächeninhalt hat nach einer zentrischen Streckung den Flächeninhalt ${n * n * q} cm². Bestimme den positiven Streckungsfaktor k.`,
        antwort: bruchwert(n, d),
        tipps: ['Der Quotient der Flächeninhalte ist das Quadrat des Faktors.', 'Kürze den Quotienten und suche die Zahl, deren Quadrat er ist.'],
        loesung: [['Quotient der Flächen:', `k^2 = ${gekuerzt(n * n * q, d * d * q)}`], ['Faktor:', `k = ${bruchTex(n, d)}`]],
      };
    },
    'plan-und-wirklichkeit': (r) => {
      // Grundstücke von 300 m² bis 1500 m².
      const [m, A] = r.pick([[200, 25 * r.int(4, 14)], [500, r.int(12, 40)], [1000, r.int(3, 15)]] as const);
      const e = (A * m * m) / 10000;
      return {
        params: { m, A },
        text: `Auf einem Plan im Maßstab 1 : ${m} ist ein Grundstück ${A} cm² groß. Wie groß ist es in Wirklichkeit? Gib die Fläche in Quadratmetern an.`,
        antwort: zahl(e),
        tipps: ['Die Wirklichkeit entsteht aus dem Plan durch eine Streckung. Der Maßstab wirkt bei Flächen zweimal.', 'Überlege, wie viel Meter 1 cm auf dem Plan entspricht. Dann ist 1 cm² ein Quadrat mit dieser Seitenlänge.'],
        loesung: [['1 cm auf dem Plan entspricht', `${m}\\ \\text{cm} = ${m / 100}\\ \\text{m}`], ['1 cm² entspricht', `(${m / 100}\\ \\text{m})^2 = ${(m / 100) ** 2}\\ \\text{m}^2`], ['Grundstück:', `${A} \\cdot ${(m / 100) ** 2}\\ \\text{m}^2 = ${e}\\ \\text{m}^2`]],
      };
    },
  },
]);

/** Rechtwinkliges Dreieck ABC mit rechtem Winkel bei C, Katheten a (BC) und b (AC). */
function rechtwinklig(a: number, b: number, texte: readonly { von: string; bis: string; text: string }[]): GeoSkizzeFigure {
  return skizze({
    punkte: [punkt('A', b, 0), punkt('B', 0, a), punkt('C', 0, 0)],
    polygone: [{ punkte: ['A', 'B', 'C'], flaeche: true }],
    streckenText: texte,
  });
}
const SEITEN = { a: ['B', 'C'], b: ['A', 'C'], c: ['A', 'B'] } as const;

/** Katheten a, b mit a² + b² = k² · n (n ohne quadratischen Teiler): Die Hypotenuse ist k√n. */
const WURZELSEITEN = [[2, 4, 2, 5], [3, 6, 3, 5], [4, 8, 4, 5], [2, 6, 2, 10], [3, 9, 3, 10], [4, 6, 2, 13], [1, 7, 5, 2], [3, 3, 3, 2], [4, 4, 4, 2], [5, 5, 5, 2], [6, 6, 6, 2], [2, 3, 1, 13], [2, 5, 1, 29], [3, 5, 1, 34], [4, 5, 1, 41], [5, 6, 1, 61]] as const;

export const m09pyt01 = familie('M09-PYT-01', 'RS-M9-LB3', 9, [
  {
    hypotenuse: (r) => {
      const [a, b, c] = tripel(r);
      return {
        params: { a, b, c },
        text: 'Das Dreieck hat bei C einen rechten Winkel. Berechne die Länge der Seite AB in Zentimetern.',
        figur: rechtwinklig(a, b, [{ von: 'B', bis: 'C', text: `${a} cm` }, { von: 'A', bis: 'C', text: `${b} cm` }]),
        antwort: zahl(c),
        tipps: ['Die gesuchte Seite liegt dem rechten Winkel gegenüber.', ['Satz des Pythagoras:', 'a^2 + b^2 = c^2']],
        loesung: [['Einsetzen:', `c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}`], ['Wurzel ziehen:', `c = \\sqrt{${c * c}} = ${c}`], `Die Seite AB ist ${c} cm lang.`],
      };
    },
    'hypotenuse-benennen': (r) => {
      if (r.bool()) {
        // Die längste Seite ist die Hypotenuse; sie liegt nicht immer bei c.
        const [u, v, w] = tripel(r);
        const lage = r.int(0, 2);
        const l = lage === 0 ? [w, u, v] : lage === 1 ? [u, w, v] : [u, v, w];
        const n = (['a', 'b', 'c'] as const)[lage]!;
        return {
          params: { a: l[0], b: l[1], c: l[2] },
          text: 'In einem Dreieck ABC gibt es einen rechten Winkel. Welche Seite ist die Hypotenuse?',
          formel: `a = ${cm(l[0]!)}, \\quad b = ${cm(l[1]!)}, \\quad c = ${cm(l[2]!)}`,
          antwort: waehleText(`Seite ${n}`, ['a', 'b', 'c'].filter((x) => x !== n).map((x) => `Seite ${x}`)),
          tipps: ['Die Hypotenuse liegt dem rechten Winkel gegenüber.', 'Dem größten Winkel liegt immer die längste Seite gegenüber.'],
          loesung: ['Der rechte Winkel ist der größte Winkel im Dreieck. Ihm liegt die längste Seite gegenüber.', `Die Hypotenuse ist die Seite ${n}.`],
        };
      }
      const [p, q, s] = r.pick([['α', 'BC', 'A'], ['β', 'AC', 'B'], ['γ', 'AB', 'C']] as const);
      const kat = r.bool();
      const alle = ['BC', 'AC', 'AB'];
      const richtig = kat ? alle.filter((x) => x !== q).join(' und ') : q;
      const F = kat ? [[0, 1], [0, 2], [1, 2]].map(([i, k]) => `${alle[i!]} und ${alle[k!]}`) : alle;
      return {
        params: { s, kat },
        text: `In einem Dreieck ABC ist ${p} ein rechter Winkel. ${kat ? 'Welche Seiten sind die Katheten?' : 'Welche Seite ist die Hypotenuse?'}`,
        antwort: waehleText(richtig, F.filter((x) => x !== richtig)),
        tipps: [`Der rechte Winkel liegt beim Punkt ${s}.`, kat ? 'Die Katheten schließen den rechten Winkel ein.' : 'Die Hypotenuse liegt dem rechten Winkel gegenüber.'],
        loesung: [kat ? 'Die Katheten bilden die Schenkel des rechten Winkels.' : 'Die Hypotenuse liegt dem rechten Winkel gegenüber.', `Gesucht ist also: ${richtig}.`],
      };
    },
  },
  {
    kathete: (r) => {
      const [a, b, c] = tripel(r);
      return {
        params: { a, b, c },
        text: 'Das Dreieck hat bei C einen rechten Winkel. Berechne die Länge der Seite BC in Zentimetern.',
        figur: rechtwinklig(a, b, [{ von: 'A', bis: 'C', text: `${b} cm` }, { von: 'A', bis: 'B', text: `${c} cm` }]),
        antwort: zahl(a),
        tipps: ['Gesucht ist eine Kathete. Die Hypotenuse ist bekannt.', ['Stelle den Satz des Pythagoras um:', 'a^2 = c^2 - b^2']],
        loesung: [['Einsetzen:', `a^2 = ${c}^2 - ${b}^2 = ${c * c} - ${b * b} = ${a * a}`], ['Wurzel ziehen:', `a = \\sqrt{${a * a}} = ${a}`], `Die Seite BC ist ${a} cm lang.`],
      };
    },
    'hypotenuse-als-wurzel': (r) => {
      const [a, b, k, n] = r.pick(WURZELSEITEN);
      const c = (f: string): string => `c = ${f}\\ \\text{cm}`;
      const w = (q: number, m: number): string => `${q === 1 ? '' : q}\\sqrt{${m}}`;
      return {
        params: { a, b },
        text: 'Das Dreieck ABC hat bei C einen rechten Winkel. Welche Länge hat die Hypotenuse c?',
        formel: `a = ${cm(a)}, \\quad b = ${cm(b)}`,
        antwort: waehleFormel(c(w(k, n)), [c(String(a + b)), c(w(1, a + b)), c(w(k + 1, n))]),
        tipps: [['Satz des Pythagoras:', 'c^2 = a^2 + b^2'], 'Du darfst nicht aus jedem Summanden einzeln die Wurzel ziehen. Addiere zuerst die Quadrate.'],
        loesung: [['Einsetzen:', `c^2 = ${a}^2 + ${b}^2 = ${a * a + b * b}`], ['Wurzel ziehen:', k === 1 ? c(w(1, n)) : `c = \\sqrt{${k * k} \\cdot ${n}}\\ \\text{cm} = ${w(k, n)}\\ \\text{cm}`]],
      };
    },
    'rechtwinklig-pruefen': (r) => {
      const [a, b, c0] = r.pick(TRIPEL.slice(0, 8));
      // Die dritte Länge bleibt die längste Seite, auch wenn sie um 1 cm verkürzt ist.
      const c = r.bool() ? c0 : c0 + r.pick(c0 - 1 > Math.max(a, b) ? [-1, 1] : [1]);
      const [p, q] = [a * a + b * b, c * c];
      const T = ['Ja, das Dreieck ist rechtwinklig.', 'Nein, denn die Quadrate der kürzeren Seiten sind zusammen größer als das Quadrat der längsten Seite.', 'Nein, denn die Quadrate der kürzeren Seiten sind zusammen kleiner als das Quadrat der längsten Seite.'];
      const w = p === q ? 0 : p > q ? 1 : 2;
      return {
        params: { a, b, c },
        text: 'Ist ein Dreieck mit diesen Seitenlängen rechtwinklig?',
        formel: `${cm(a)}, \\quad ${cm(b)}, \\quad ${cm(c)}`,
        antwort: waehleText(T[w]!, T.filter((_t, i) => i !== w)),
        tipps: ['Verwende die Umkehrung des Satzes des Pythagoras.', 'Vergleiche die Summe der Quadrate der beiden kürzeren Seiten mit dem Quadrat der längsten Seite.'],
        loesung: [['Kürzere Seiten:', `${a}^2 + ${b}^2 = ${p}`], ['Längste Seite:', `${c}^2 = ${q}`], T[w]!],
      };
    },
  },
  {
    leiter: (r) => {
      // Sicher aufgestellt steht eine Leiter steil (etwa 70°); Bretter und Balken dürfen flacher lehnen. Längen in Dezimetern.
      const [was, [k, h, l]] = r.pick([
        ['eine Leiter', [7, 24, 25]], ['eine Leiter', [10, 24, 26]],
        ...([[5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [7, 24, 25]] as const).flatMap((t) => [['ein Balken', t], ['ein Brett', t]] as const),
      ] as const);
      const f = r.pick(['hoehe', 'abstand', 'laenge'] as const);
      const wert = { hoehe: h, abstand: k, laenge: l }[f];
      const text = {
        hoehe: `Die Länge beträgt ${l} dm, der Abstand am Boden zur Wand ${k} dm. In welcher Höhe liegt das obere Ende? Gib sie in Dezimetern an.`,
        abstand: `Die Länge beträgt ${l} dm, das obere Ende liegt ${h} dm hoch. In welchem Abstand zur Wand steht das untere Ende? Gib ihn in Dezimetern an.`,
        laenge: `Das obere Ende liegt ${h} dm hoch, der Abstand am Boden zur Wand beträgt ${k} dm. Wie lang ist ${was.replace(/^ein /, was.endsWith('Balken') ? 'der ' : 'das ').replace(/^eine /, 'die ')}? Gib die Länge in Dezimetern an.`,
      }[f];
      return {
        params: { k, h, l, f, was },
        text: `Auf waagrechtem Boden lehnt ${was} an einer senkrechten Wand. ${text}`,
        antwort: zahl(wert),
        tipps: ['Wand, Boden und schräge Strecke bilden ein rechtwinkliges Dreieck. Fertige eine Skizze an.', 'Die schräge Strecke ist die Hypotenuse.'],
        loesung: [f === 'laenge' ? ['Satz des Pythagoras:', `${k}^2 + ${h}^2 = ${l * l}`] : ['Satz des Pythagoras:', `${l}^2 - ${f === 'hoehe' ? k : h}^2 = ${wert * wert}`], ['Wurzel ziehen:', `\\sqrt{${wert * wert}} = ${wert}`], `Gesucht sind ${wert} dm.`],
      };
    },
    'raute-diagonalen': (r) => {
      const [g, h, s] = tripel(r);
      const u = r.bool();
      return {
        params: { g, h, s, u },
        text: `Eine Raute hat die Diagonalen ${2 * g} cm und ${2 * h} cm. Berechne ${u ? 'ihren Umfang' : 'ihre Seitenlänge'} in Zentimetern.`,
        antwort: zahl(u ? 4 * s : s),
        tipps: ['In einer Raute halbieren sich die Diagonalen und stehen senkrecht aufeinander.', 'Die halben Diagonalen sind Katheten, die Seite der Raute ist die Hypotenuse.'],
        loesung: [['Halbe Diagonalen:', `${cm(g)} \\text{ und } ${cm(h)}`], ['Satz des Pythagoras:', `${g}^2 + ${h}^2 = ${s * s}`], ['Seitenlänge:', `\\sqrt{${s * s}} = ${s}`], ...(u ? [['Umfang:', `4 \\cdot ${s} = ${4 * s}`] as const] : [])],
      };
    },
    'gleichschenkliges-dreieck': (r) => {
      const [g, h, s] = tripel(r);
      return {
        params: { g, h, s },
        text: `Ein gleichschenkliges Dreieck hat die Basis ${2 * g} cm und zwei Schenkel mit je ${s} cm. Berechne seinen Flächeninhalt in Quadratzentimetern.`,
        antwort: zahl(g * h),
        tipps: ['Die Höhe auf die Basis halbiert die Basis. So entsteht ein rechtwinkliges Dreieck.', 'Berechne zuerst die Höhe mit dem Satz des Pythagoras, dann den Flächeninhalt.'],
        loesung: [['Höhe:', `h = \\sqrt{${s}^2 - ${g}^2} = \\sqrt{${h * h}} = ${h}`], ['Flächeninhalt:', `A = \\tfrac{1}{2} \\cdot ${2 * g} \\cdot ${h} = ${g * h}`], `Der Flächeninhalt beträgt ${g * h} cm².`],
      };
    },
  },
]);

export const m09pyt02 = familie('M09-PYT-02', 'RS-M9-LB3', 9, [
  {
    ansatz: (r) => {
      const [k, hyp] = [r.int(2, 12), r.bool()];
      const f = r.pick([1, 2, 3]);
      const X = `${f === 1 ? 'x' : `${f}x`}`;
      const X2 = summe([f * f, 'x^2']);
      return {
        params: { k, hyp, f },
        text: hyp
          ? `In einem rechtwinkligen Dreieck sind die Katheten ${f === 1 ? 'x' : `${f}x`} cm und ${k} cm lang (x > 0). Welcher Term gibt das Quadrat der Hypotenuse an?`
          : `In einem rechtwinkligen Dreieck ist die Hypotenuse ${k + 8} cm lang, eine Kathete ${f === 1 ? 'x' : `${f}x`} cm (0 < ${X} < ${k + 8}). Welcher Term gibt das Quadrat der anderen Kathete an?`,
        antwort: hyp
          ? waehleFormel(`${X2} + ${k * k}`, [`(${X} + ${k})^2`, `${X2} - ${k * k}`, `${X2} + ${2 * k === k * k ? 2 * k + 1 : 2 * k}`])
          : waehleFormel(`${(k + 8) ** 2} - ${X2}`, [`(${k + 8} - ${X})^2`, `${(k + 8) ** 2} + ${X2}`, `${X2} - ${(k + 8) ** 2}`]),
        tipps: ['Schreibe zuerst den Satz des Pythagoras auf.', hyp ? 'Quadriere jede Kathete einzeln und addiere dann.' : 'Subtrahiere vom Quadrat der Hypotenuse das Quadrat der bekannten Kathete.'],
        loesung: [['Satz des Pythagoras:', hyp ? `c^2 = (${X})^2 + ${k}^2` : `b^2 = ${k + 8}^2 - (${X})^2`], ['Zusammengefasst:', hyp ? `${X2} + ${k * k}` : `${(k + 8) ** 2} - ${X2}`]],
      };
    },
  },
  {
    'term-auswerten': (r) => {
      const [a, b, c] = tripel(r);
      const s = r.int(1, Math.min(4, a - 1));
      return {
        params: { a, b, c, s },
        text: `Für die Länge einer Strecke gilt der angegebene Term. Berechne die Länge in Zentimetern für x = ${a - s}.`,
        formel: `d(x) = \\sqrt{(x + ${s})^2 + ${b * b}}\\ \\text{cm}`,
        antwort: zahl(c),
        tipps: ['Setze die Zahl für x ein und berechne zuerst die Klammer.', 'Quadriere, addiere und ziehe erst zum Schluss die Wurzel.'],
        loesung: [['Einsetzen:', `\\sqrt{${a}^2 + ${b * b}} = \\sqrt{${c * c}}`], ['Ergebnis:', `d = ${cm(c)}`]],
      };
    },
    'diagonale-im-quadrat': (r) => {
      const f = r.int(1, 15);
      const X = summe([f, 'x']);
      return {
        params: { f },
        text: 'Ein Quadrat hat die angegebene Seitenlänge a. Welcher Term gibt die Länge seiner Diagonalen an?',
        formel: `a = ${X}\\ \\text{cm} \\quad (x > 0)`,
        antwort: waehleFormel(`${X} \\cdot \\sqrt{2}`, [summe([2 * f, 'x']), `${X} \\cdot 2^2`, `\\sqrt{${summe([2 * f, 'x'])}}`]),
        tipps: ['Die Diagonale ist die Hypotenuse eines rechtwinkligen Dreiecks mit zwei gleich langen Katheten.', 'Addiere die beiden Quadrate und ziehe teilweise die Wurzel.'],
        loesung: [['Satz des Pythagoras:', `d^2 = ${summe([f * f, 'x^2'])} + ${summe([f * f, 'x^2'])} = ${summe([2 * f * f, 'x^2'])}`], ['Wurzel ziehen:', `d = ${X} \\cdot \\sqrt{2}`]],
      };
    },
  },
  {
    'kuerzeste-strecke': (r) => {
      const [m, d, wo] = [r.int(1, 9), r.int(2, 12), r.bool()];
      return {
        params: { m, d, wo },
        text: `Die Länge einer Strecke hängt von x ab. ${wo ? 'Für welchen Wert von x ist die Strecke am kürzesten?' : 'Wie lang ist die kürzeste Strecke? Gib die Länge in Zentimetern an.'}`,
        formel: `d(x) = \\sqrt{(x - ${m})^2 + ${d * d}}\\ \\text{cm}`,
        antwort: zahl(wo ? m : d),
        tipps: ['Die Wurzel ist am kleinsten, wenn der Term unter der Wurzel am kleinsten ist.', 'Das Quadrat der Klammer kann nicht kleiner als 0 werden.'],
        loesung: [['Die Klammer ist 0 für', `x = ${m}`], ['Kürzeste Strecke:', `d = \\sqrt{${d * d}}\\ \\text{cm} = ${cm(d)}`]],
      };
    },
    'kathete-gesucht': (r) => {
      const [a, b, c] = tripel(r);
      const s = c - b;
      return {
        params: { a, b, c },
        text: `In einem rechtwinkligen Dreieck ist eine Kathete ${a} cm lang. Die Hypotenuse ist ${s} cm länger als die andere Kathete x. Berechne x in Zentimetern.`,
        antwort: zahl(b),
        tipps: [['Stelle eine Gleichung mit dem Satz des Pythagoras auf:', `x^2 + ${a}^2 = (x + ${s})^2`], 'Löse die Klammer mit einer binomischen Formel auf. Dann fällt x² weg.'],
        loesung: [['Klammer auflösen:', `x^2 + ${a * a} = ${summe([1, 'x^2'], [2 * s, 'x'], [s * s, ''])}`], ['Ordnen:', `${2 * s}x = ${a * a - s * s}`], ['Lösung:', `x = ${b}`], `Die Kathete ist ${b} cm lang.`],
      };
    },
  },
]);

/** Kanten und Raumdiagonale; die Vielfachen bleiben bei einer Raumdiagonale bis 20 cm (Quadratzahlen bis 400, NW-E3). */
const RAUM = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15], [2, 4, 4, 6], [4, 6, 12, 14], [3, 6, 6, 9]] as const;

export const m09rau01 = familie('M09-RAU-01', 'RS-M9-LB3', 9, [
  {
    flaechendiagonale: (r) => {
      const [a, b, c] = tripel(r);
      const h = r.int(3, 12);
      return {
        params: { a, b, h },
        text: `Ein Quader ist ${a} cm lang, ${b} cm breit und ${h} cm hoch. Berechne die Länge der Diagonalen seiner Grundfläche in Zentimetern.`,
        antwort: zahl(c),
        tipps: ['Die Diagonale teilt das Rechteck der Grundfläche in zwei rechtwinklige Dreiecke.', 'Die Höhe des Quaders brauchst du nicht.'],
        loesung: [['Satz des Pythagoras:', `d^2 = ${a}^2 + ${b}^2 = ${c * c}`], ['Wurzel ziehen:', `d = ${cm(c)}`]],
      };
    },
  },
  {
    raumdiagonale: (r) => {
      const [a, b, c, d] = r.pick(RAUM);
      const k = r.int(1, Math.min(3, Math.floor(20 / d)));
      return {
        params: { a: a * k, b: b * k, c: c * k },
        text: `Ein Quader hat die Kantenlängen ${a * k} cm, ${b * k} cm und ${c * k} cm. Berechne die Länge seiner Raumdiagonalen in Zentimetern.`,
        antwort: zahl(d * k),
        tipps: ['Die Raumdiagonale ist die Hypotenuse eines Dreiecks aus Flächendiagonale und Höhe.', ['Zusammengefasst gilt:', 'd^2 = a^2 + b^2 + c^2']],
        loesung: [['Quadrate addieren:', `d^2 = ${(a * k) ** 2} + ${(b * k) ** 2} + ${(c * k) ** 2} = ${(d * k) ** 2}`], ['Wurzel ziehen:', `d = ${cm(d * k)}`]],
      };
    },
  },
  {
    'pyramide-seitenhoehe': (r) => {
      const [m, h, s] = tripel(r);
      const f = r.bool();
      return {
        params: { m, h, s, f },
        text: `Eine Pyramide mit quadratischer Grundfläche (Seitenlänge ${2 * m} cm) hat ${f ? `die Höhe ${h} cm. Berechne die Höhe einer Seitenfläche` : `Seitenflächen mit der Höhe ${s} cm. Berechne die Höhe der Pyramide`} in Zentimetern. Die Spitze liegt senkrecht über dem Mittelpunkt der Grundfläche.`,
        antwort: zahl(f ? s : h),
        tipps: ['Suche ein rechtwinkliges Dreieck aus Pyramidenhöhe, halber Grundkante und Höhe der Seitenfläche.', 'Die Höhe der Seitenfläche ist in diesem Dreieck die Hypotenuse.'],
        loesung: [['Halbe Grundkante:', cm(m)], ['Satz des Pythagoras:', f ? `${h}^2 + ${m}^2 = ${s * s}` : `${s}^2 - ${m}^2 = ${h * h}`], ['Wurzel ziehen:', cm(f ? s : h)]],
      };
    },
    'kante-aus-raumdiagonale': (r) => {
      const [a, b, c, d] = r.pick(RAUM);
      const k = r.int(1, Math.min(2, Math.floor(20 / d)));
      return {
        params: { a: a * k, b: b * k, d: d * k },
        text: `Ein Quader ist ${a * k} cm lang und ${b * k} cm breit. Seine Raumdiagonale ist ${d * k} cm lang. Berechne seine Höhe in Zentimetern.`,
        antwort: zahl(c * k),
        tipps: [['Für die Raumdiagonale gilt:', 'd^2 = a^2 + b^2 + c^2'], 'Ziehe die Quadrate der beiden bekannten Kanten vom Quadrat der Raumdiagonalen ab.'],
        loesung: [['Umstellen:', `c^2 = ${(d * k) ** 2} - ${(a * k) ** 2} - ${(b * k) ** 2} = ${(c * k) ** 2}`], ['Wurzel ziehen:', `c = ${cm(c * k)}`]],
      };
    },
  },
]);

const VEKTOR = (n: string, x: number, y: number): string => `\\overrightarrow{${n}} = \\begin{pmatrix} ${x} \\\\ ${y} \\end{pmatrix}`;
function vorz(r: RandomSource): [number, number, number] {
  const [a, b, c] = tripel(r);
  return [a * r.pick([1, -1]), b * r.pick([1, -1]), c];
}

export const m09vek01 = familie('M09-VEK-01', 'RS-M9-LB3', 9, [
  {
    'betrag-eines-vektors': (r) => {
      const [x, y, c] = vorz(r);
      return {
        params: { x, y },
        text: 'Berechne den Betrag des Vektors.',
        formel: VEKTOR('AB', x, y),
        antwort: zahl(c),
        tipps: ['Die Koordinaten des Vektors sind die Kathetenlängen eines rechtwinkligen Dreiecks.', ['Betrag:', '\\lvert \\overrightarrow{AB} \\rvert = \\sqrt{x^2 + y^2}']],
        loesung: [['Einsetzen:', `\\sqrt{${kl(x)}^2 + ${kl(y)}^2} = \\sqrt{${c * c}}`], ['Betrag:', String(c)]],
      };
    },
  },
  {
    streckenlaenge: (r) => {
      const [x, y, c] = vorz(r);
      const [p, q] = [ungleichNull(r, 5), ungleichNull(r, 5)];
      return {
        params: { x, y, p, q },
        text: 'Berechne die Länge der Strecke AB in Längeneinheiten.',
        formel: `${PKT('A', p, q)}, \\quad ${PKT('B', p + x, q + y)}`,
        antwort: zahl(c),
        tipps: ['Berechne zuerst die Koordinaten des Vektors: Spitze minus Fuß.', 'Quadriere beide Koordinaten, addiere und ziehe die Wurzel.'],
        loesung: [['Vektor:', VEKTOR('AB', x, y)], ['Länge:', `\\sqrt{${kl(x)}^2 + ${kl(y)}^2} = \\sqrt{${c * c}} = ${c}`]],
      };
    },
    parallelenschar: (r) => {
      const [m, t] = [ungleichNull(r, 5), r.int(1, 9)];
      const f = (a: number, b: number | 't'): string => `y = ${b === 't' ? `${summe([a, 'x'])} + t` : summe([a, 'x'], [b, ''])}`;
      return {
        params: { m, t },
        text: 'Welche Gerade gehört zur Parallelenschar?',
        formel: f(m, 't'),
        antwort: waehleFormel(f(m, -t), [f(-m, t), f(m + 1 || 2, t), f(t === m ? t + 2 : t, m)]),
        tipps: ['In einer Parallelenschar haben alle Geraden dieselbe Steigung.', 'Der y-Achsenabschnitt darf beliebig sein.'],
        loesung: [['Gemeinsame Steigung:', `m = ${m}`], ['Diese Steigung hat:', f(m, -t)]],
      };
    },
  },
  {
    'gerade-der-schar': (r) => {
      const [m, x, t] = [ungleichNull(r, 5), ungleichNull(r, 6), ungleichNull(r, 9)];
      return {
        params: { m, x, t },
        text: 'Eine Gerade der Parallelenschar verläuft durch den Punkt P. Berechne ihren y-Achsenabschnitt t.',
        formel: `y = ${summe([m, 'x'])} + t, \\quad ${PKT('P', x, m * x + t)}`,
        antwort: zahl(t),
        tipps: ['Setze die Koordinaten von P in die Gleichung ein.', 'Löse die Gleichung nach t auf.'],
        loesung: [['Einsetzen:', `${m * x + t} = ${m} \\cdot ${kl(x)} + t`], ['Lösung:', `t = ${m * x + t} - ${kl(m * x)} = ${t}`]],
      };
    },
    'umfang-im-koordinatensystem': (r) => {
      const [a, b, c] = tripel(r);
      const [p, q] = [r.int(-4, 3), r.int(-4, 3)];
      return {
        params: { a, b, p, q },
        text: 'Berechne den Umfang des Dreiecks ABC in Längeneinheiten.',
        formel: `${PKT('A', p, q)}, \\quad ${PKT('B', p + a, q)}, \\quad ${PKT('C', p + a, q + b)}`,
        antwort: zahl(a + b + c),
        tipps: ['Zwei Seiten liegen parallel zu den Achsen. Ihre Längen kannst du direkt ablesen.', 'Berechne die dritte Seite mit dem Satz des Pythagoras.'],
        loesung: [['Seiten parallel zu den Achsen:', `${btr('AB')} = ${a}, \\quad ${btr('BC')} = ${b}`], ['Dritte Seite:', `${btr('AC')} = \\sqrt{${a}^2 + ${b}^2} = ${c}`], ['Umfang:', `${a} + ${b} + ${c} = ${a + b + c}`]],
      };
    },
  },
]);

const TRIG = {
  sin: { a: ['a', 'c'], b: ['b', 'c'] },
  cos: { a: ['b', 'c'], b: ['a', 'c'] },
  tan: { a: ['a', 'b'], b: ['b', 'a'] },
} as const;
const WORT = { sin: 'Gegenkathete geteilt durch Hypotenuse', cos: 'Ankathete geteilt durch Hypotenuse', tan: 'Gegenkathete geteilt durch Ankathete' } as const;

export const m09tri01 = familie('M09-TRI-01', 'RS-M9-LB3', 9, [
  {
    'verhaeltnis-benennen': (r) => {
      const f = r.pick(['sin', 'cos', 'tan'] as const);
      const w = r.pick(['a', 'b'] as const);
      const W = w === 'a' ? '\\alpha' : '\\beta';
      const F = (x: string, y: string): string => `\\frac{${x}}{${y}}`;
      const [x, y] = TRIG[f][w];
      if (r.bool()) {
        const [a, b, c] = tripel(r);
        const S = { a, b, c };
        const B = (p: 'a' | 'b' | 'c', q: 'a' | 'b' | 'c'): string => F(String(S[p]), String(S[q]));
        const wahl = B(x, y);
        return {
          params: { f, w, a, b },
          text: 'Das Dreieck ABC hat bei C einen rechten Winkel. Welches Seitenverhältnis ist richtig?',
          formel: `\\${f} ${W} = \\;?`,
          figur: rechtwinklig(a, b, [{ von: 'B', bis: 'C', text: `${a} cm` }, { von: 'A', bis: 'C', text: `${b} cm` }, { von: 'A', bis: 'B', text: `${c} cm` }]),
          antwort: waehleFormel(wahl, [B('a', 'c'), B('b', 'c'), B('a', 'b'), B('b', 'a')].filter((q) => q !== wahl)),
          tipps: ['Die Gegenkathete liegt dem Winkel gegenüber, die Ankathete liegt am Winkel an.', `Merke: ${f} ist ${WORT[f]}.`],
          loesung: [`${f}: ${WORT[f]}.`, ['Ergebnis:', `\\${f} ${W} = ${wahl}`]],
        };
      }
      const richtig = F(x, y);
      return {
        params: { f, w },
        text: 'Das Dreieck ABC hat bei C einen rechten Winkel. Welches Seitenverhältnis ist richtig?',
        formel: `\\${f} ${W} = \\;?`,
        figur: rechtwinklig(3, 4, [{ von: SEITEN.a[0], bis: SEITEN.a[1], text: 'a' }, { von: SEITEN.b[0], bis: SEITEN.b[1], text: 'b' }, { von: SEITEN.c[0], bis: SEITEN.c[1], text: 'c' }]),
        antwort: waehleFormel(richtig, [F('a', 'c'), F('b', 'c'), F('a', 'b'), F('b', 'a')].filter((q) => q !== richtig)),
        tipps: ['Die Gegenkathete liegt dem Winkel gegenüber, die Ankathete liegt am Winkel an.', `Merke: ${f} ist ${WORT[f]}.`],
        loesung: [`${f}: ${WORT[f]}.`, ['Ergebnis:', `\\${f} ${W} = ${richtig}`]],
      };
    },
    'funktion-waehlen': (r) => {
      const [a, b, c] = tripel(r);
      const f = r.pick(['sin', 'cos', 'tan'] as const);
      const S = { a, b, c };
      const [x, y] = TRIG[f].a;
      const F = (g: string, p: number, q: number): string => `\\${g} \\alpha = \\frac{${p}}{${q}}`;
      const SEITE = { a: 'die Gegenkathete', b: 'die Ankathete', c: 'die Hypotenuse' } as const;
      return {
        params: { a, b, f },
        text: 'Das Dreieck ABC hat bei C einen rechten Winkel. Zwei Seiten sind bekannt. Mit welcher Gleichung kannst du den Winkel α berechnen?',
        formel: `${x} = ${cm(S[x])}, \\quad ${y} = ${cm(S[y])}`,
        antwort: waehleFormel(F(f, S[x], S[y]), [...(['sin', 'cos', 'tan'] as const).filter((g) => g !== f).map((g) => F(g, S[x], S[y])), F(f, S[y], S[x])]),
        tipps: ['Die Seite a liegt α gegenüber, b liegt an α an und c ist die Hypotenuse.', 'Welche beiden Seiten sind bekannt? Wähle das Verhältnis, in dem genau diese vorkommen.'],
        loesung: [`Bezogen auf α ist ${x} ${SEITE[x]} und ${y} ${SEITE[y]}.`, `${f}: ${WORT[f]}.`, ['Ansatz:', F(f, S[x], S[y])]],
      };
    },
  },
  {
    'verhaeltnis-berechnen': (r) => {
      const [a, b, c] = tripel(r);
      const f = r.pick(['sin', 'cos', 'tan'] as const);
      const S = { a, b, c };
      const [x, y] = TRIG[f].a;
      return {
        params: { a, b, f },
        text: `Das Dreieck ABC hat bei C einen rechten Winkel. Berechne ${f} α als Bruch.`,
        formel: `a = ${cm(a)}, \\quad b = ${cm(b)}, \\quad c = ${cm(c)}`,
        antwort: bruchwert(S[x], S[y]),
        tipps: ['Die Seite a liegt α gegenüber, b liegt an α an und c ist die Hypotenuse.', `Merke: ${f} ist ${WORT[f]}.`],
        loesung: [['Einsetzen:', `\\${f} \\alpha = \\tfrac{${S[x]}}{${S[y]}}${ggt(S[x], S[y]) > 1 ? ` = ${bruchTex(S[x], S[y])}` : ''}`]],
      };
    },
    'seite-aus-sinus': (r) => {
      const f = r.pick(['sin', 'cos', 'tan'] as const);
      const p = r.pick([2, 3, 4, 6, 7, 8]);
      const h = 10 * r.int(1, 9);
      const [ges, geg] = { sin: ['a', 'c'], cos: ['b', 'c'], tan: ['a', 'b'] }[f] as [string, string];
      return {
        params: { f, p, h },
        text: `Das Dreieck ABC hat bei C einen rechten Winkel. Berechne die Länge der Seite ${ges} in Zentimetern.`,
        formel: `\\${f} \\alpha = 0{,}${p}, \\quad ${geg} = ${cm(h)}`,
        antwort: zahl((p * h) / 10),
        tipps: [`Merke: ${f} ist ${WORT[f]}.`, `Stelle die Gleichung nach ${ges} um.`],
        loesung: [['Verhältnis:', `\\${f} \\alpha = \\tfrac{${ges}}{${geg}}`], ['Umstellen:', `${ges} = 0{,}${p} \\cdot ${cm(h)} = ${cm((p * h) / 10)}`]],
      };
    },
  },
  {
    'anderes-verhaeltnis': (r) => {
      const [a, b, c] = tripel(r);
      const g = ggt(a, c);
      const [x, y, h] = [a / g, b / g, c / g];
      const f = r.pick(['cos', 'tan'] as const);
      return {
        params: { x, y, h, f },
        text: `In einem rechtwinkligen Dreieck ist sin α bekannt. Berechne ${f} α als Bruch.`,
        formel: `\\sin \\alpha = \\tfrac{${x}}{${h}}`,
        antwort: f === 'cos' ? bruchwert(y, h) : bruchwert(x, y),
        tipps: ['Wähle ein passendes Dreieck: Zähler und Nenner geben Gegenkathete und Hypotenuse an.', 'Berechne die Ankathete mit dem Satz des Pythagoras.'],
        loesung: [['Ankathete:', `\\sqrt{${h}^2 - ${x}^2} = \\sqrt{${y * y}} = ${y}`], ['Verhältnis:', f === 'cos' ? `\\cos \\alpha = \\tfrac{${y}}{${h}}` : `\\tan \\alpha = \\tfrac{${x}}{${y}}`]],
      };
    },
    'winkel-gesucht': (r) => {
      const q = r.int(2, 15);
      const f = r.pick(['sin', 'cos', 'tan'] as const);
      const [x, y, p, w] = ({ sin: ['a', 'c', 2 * q, 30], cos: ['b', 'c', 2 * q, 60], tan: ['a', 'b', q, 45] } as const)[f];
      return {
        params: { q, f },
        text: 'Das Dreieck ABC hat bei C einen rechten Winkel. Berechne den Winkel α in Grad. Nutze: sin 30° = 0,5, cos 60° = 0,5 und tan 45° = 1.',
        formel: `${x} = ${cm(q)}, \\quad ${y} = ${cm(p)}`,
        antwort: zahl(w),
        tipps: ['Bestimme, welche der beiden Seiten Gegenkathete, Ankathete oder Hypotenuse von α ist.', 'Berechne den Quotienten der beiden Seiten und vergleiche mit den angegebenen Werten.'],
        loesung: [['Verhältnis:', `\\${f} \\alpha = \\tfrac{${q}}{${p}} = ${f === 'tan' ? '1' : '0{,}5'}`], ['Winkel:', `\\alpha = ${w}^\\circ`]],
      };
    },
    steigungswinkel: (r) => {
      // Rolltreppen steigen meist unter 30° an; Längen passend zur Anlage.
      const [was, von, bis] = r.pick([['Eine Rolltreppe', 4, 20], ['Eine Seilbahn', 100, 400], ['Ein Förderband', 5, 40]] as const);
      const l = 2 * r.int(von, bis);
      const hoch = r.bool();
      return {
        params: { l, hoch, was },
        text: hoch ? `${was} steigt gleichmäßig unter 30° an und ist ${l} m lang. Welcher Höhenunterschied wird überwunden? Gib ihn in Metern an.` : `${was} steigt gleichmäßig unter 30° an und überwindet ${l / 2} m Höhenunterschied. Wie lang ist die Strecke? Gib die Länge in Metern an.`,
        formel: '\\sin 30^\\circ = 0{,}5',
        antwort: zahl(hoch ? l / 2 : l),
        tipps: ['Strecke, Höhenunterschied und Waagrechte bilden ein rechtwinkliges Dreieck.', 'Der Höhenunterschied ist die Gegenkathete, die Strecke die Hypotenuse.'],
        loesung: [['Sinus:', `\\sin 30^\\circ = \\tfrac{${hoch ? 'h' : l / 2}}{${hoch ? l : 's'}}`], ['Umstellen:', hoch ? `h = 0{,}5 \\cdot ${l} = ${l / 2}` : `s = ${l / 2} : 0{,}5 = ${l}`], `Das Ergebnis ist ${hoch ? l / 2 : l} m.`],
      };
    },
  },
]);

/** Fachbegriff, Beschreibung und Begriffe, auf die die Beschreibung ebenfalls zutreffen könnte (nie als falsche Antwort). */
const KREISTEILE: readonly (readonly [begriff: string, beschreibung: string, ohne?: string])[] = [
  ['Sehne', 'Die Strecke zwischen zwei Punkten der Kreislinie', 'Durchmesser'],
  ['Kreisbogen', 'Der Teil der Kreislinie zwischen zwei Punkten'],
  ['Kreissektor', 'Die Fläche zwischen zwei Radien und dem zugehörigen Bogen'],
  ['Kreissegment', 'Die Fläche zwischen einer Sehne und dem zugehörigen Bogen'],
  ['Durchmesser', 'Die längste Strecke zwischen zwei Punkten der Kreislinie', 'Sehne'],
  ['Radius', 'Die Strecke vom Mittelpunkt zu einem Punkt der Kreislinie'],
  ['Mittelpunkt', 'Der Punkt, der von allen Punkten der Kreislinie gleich weit entfernt ist'],
  ['Mittelpunktswinkel', 'Der Winkel, den zwei Radien einschließen'],
  ['Kreislinie', 'Alle Punkte, die vom Mittelpunkt genau den Abstand r haben'],
  ['Tangente', 'Eine Gerade, die mit der Kreislinie genau einen Punkt gemeinsam hat'],
  ['Sekante', 'Eine Gerade, die die Kreislinie in zwei Punkten schneidet'],
  ['Passante', 'Eine Gerade, die mit der Kreislinie keinen Punkt gemeinsam hat'],
  ['Kreisring', 'Die Fläche zwischen zwei verschieden großen Kreisen mit demselben Mittelpunkt'],
];
const PI = (k: number | string): string => `${k === 1 ? '' : k}\\pi`;

export const m09kre01 = familie('M09-KRE-01', 'RS-M9-LB4', 9, [
  {
    kreisteil: (r) => {
      const i = r.int(0, KREISTEILE.length - 1);
      const [begriff, beschreibung, ohne] = KREISTEILE[i]!;
      const rest = KREISTEILE.map((k) => k[0]).filter((n) => n !== begriff && n !== ohne);
      const s = r.int(0, rest.length - 1);
      return {
        params: { i },
        text: `${beschreibung}: Wie heißt der Fachbegriff dafür?`,
        antwort: waehleText(begriff, [...rest.slice(s), ...rest.slice(0, s)]),
        tipps: ['Überlege zuerst: Geht es um einen Punkt, eine Strecke, eine Gerade, eine gekrümmte Linie, einen Winkel oder eine Fläche?', 'Zeichne einen Kreis und markiere, was beschrieben ist.'],
        loesung: [`Der Fachbegriff heißt ${begriff}.`],
      };
    },
    'umfang-mit-pi': (r) => {
      const [q, dm] = [r.int(2, 40), r.bool()];
      return {
        params: { q, dm },
        text: `Ein Kreis hat ${dm ? 'den Durchmesser' : 'den Radius'} ${q} cm. Welche Zahl gehört in das Kästchen?`,
        formel: `u = \\square \\cdot \\pi\\ \\text{cm}`,
        antwort: zahl(dm ? q : 2 * q),
        tipps: ['Achte darauf, ob der Radius oder der Durchmesser gegeben ist.', ['Umfang:', 'u = 2 \\cdot r \\cdot \\pi = d \\cdot \\pi']],
        loesung: [['Einsetzen:', dm ? `u = ${q} \\cdot \\pi\\ \\text{cm}` : `u = 2 \\cdot ${q} \\cdot \\pi\\ \\text{cm} = ${2 * q} \\cdot \\pi\\ \\text{cm}`]],
      };
    },
  },
  {
    'flaeche-mit-pi': (r) => {
      const [q, dm] = [r.int(2, 12), r.bool()];
      return {
        params: { q, dm },
        text: `Ein Kreis hat ${dm ? `den Durchmesser ${2 * q}` : `den Radius ${q}`} cm. Welche Zahl gehört in das Kästchen?`,
        formel: 'A = \\square \\cdot \\pi\\ \\text{cm}^2',
        antwort: zahl(q * q),
        tipps: ['Für den Flächeninhalt brauchst du den Radius.', ['Flächeninhalt:', 'A = r^2 \\cdot \\pi']],
        loesung: [...(dm ? [['Radius:', `r = ${2 * q} : 2 = ${q}`] as const] : []), ['Einsetzen:', `A = ${q}^2 \\cdot \\pi = ${q * q} \\cdot \\pi`]],
      };
    },
    'naeherung-mit-22-siebteln': (r) => {
      const k = r.int(1, 15);
      const u = r.bool();
      const q = 7 * (u ? k : r.int(1, 5));
      return {
        params: { q, u },
        text: `Ein Kreis hat den Radius ${q} cm. Berechne näherungsweise ${u ? 'den Umfang in Zentimetern' : 'den Flächeninhalt in Quadratzentimetern'}.`,
        formel: '\\pi \\approx \\tfrac{22}{7}',
        antwort: zahl(u ? 44 * (q / 7) : 22 * (q / 7) * q),
        tipps: [['Formel:', u ? 'u = 2 \\cdot r \\cdot \\pi' : 'A = r^2 \\cdot \\pi'], 'Kürze mit 7, bevor du multiplizierst.'],
        loesung: [['Einsetzen:', u ? `u \\approx 2 \\cdot ${q} \\cdot \\tfrac{22}{7} = 2 \\cdot ${q / 7} \\cdot 22 = ${44 * (q / 7)}` : `A \\approx ${q}^2 \\cdot \\tfrac{22}{7} = ${q} \\cdot ${q / 7} \\cdot 22 = ${22 * (q / 7) * q}`], `Das sind etwa ${u ? `${44 * (q / 7)} cm` : `${22 * (q / 7) * q} cm²`}.`],
      };
    },
  },
  {
    'radius-gesucht': (r) => {
      const q = r.int(2, 20);
      return {
        params: { q },
        text: 'Berechne den Radius des Kreises in Zentimetern.',
        formel: `A = ${PI(q * q)}\\ \\text{cm}^2`,
        antwort: zahl(q),
        tipps: [['Formel:', 'A = r^2 \\cdot \\pi'], 'Dividiere durch π und ziehe die Wurzel.'],
        loesung: [['Durch π dividieren:', `r^2 = ${q * q}`], ['Radius:', `r = ${cm(q)}`]],
      };
    },
    'flaeche-aus-umfang': (r) => {
      const q = r.int(2, 20);
      return {
        params: { q },
        text: 'Von einem Kreis ist nur der Umfang bekannt. Welche Zahl gehört beim Flächeninhalt in das Kästchen?',
        formel: `u = ${PI(2 * q)}\\ \\text{cm}, \\quad A = \\square \\cdot \\pi\\ \\text{cm}^2`,
        antwort: zahl(q * q),
        tipps: ['Berechne zuerst den Radius aus dem Umfang.', ['Formeln:', 'u = 2 \\cdot r \\cdot \\pi, \\quad A = r^2 \\cdot \\pi']],
        loesung: [['Radius:', `r = ${2 * q} : 2 = ${q}`], ['Flächeninhalt:', `A = ${q}^2 \\cdot \\pi = ${PI(q * q)}`]],
      };
    },
    kreisring: (r) => {
      const i = r.int(1, 6);
      const a = i + r.int(1, 3);
      return {
        params: { a, i },
        text: `Ein Brunnen mit dem Radius ${i} m ist von einem ringförmigen Weg umgeben. Der äußere Rand des Weges hat vom Mittelpunkt den Abstand ${a} m. Welche Zahl gehört beim Flächeninhalt des Weges in das Kästchen?`,
        formel: 'A = \\square \\cdot \\pi\\ \\text{m}^2',
        antwort: zahl(a * a - i * i),
        tipps: ['Der Weg ist ein Kreisring: großer Kreis ohne kleinen Kreis.', 'Berechne beide Flächeninhalte mit π und subtrahiere sie. Die Radien darfst du nicht vorher subtrahieren.'],
        loesung: [['Großer Kreis:', `${a}^2 \\cdot \\pi = ${PI(a * a)}`], ['Kleiner Kreis:', `${i}^2 \\cdot \\pi = ${PI(i * i)}`], ['Kreisring:', `${PI(a * a)} - ${PI(i * i)} = ${PI(a * a - i * i)}`]],
      };
    },
  },
]);

const TEILE = [[30, 1, 12], [36, 1, 10], [40, 1, 9], [45, 1, 8], [60, 1, 6], [72, 1, 5], [90, 1, 4], [120, 1, 3], [135, 3, 8], [150, 5, 12], [180, 1, 2], [240, 2, 3], [270, 3, 4]] as const;
/** Weitere Winkel, wenn nur der Anteil gefragt ist. */
const ANTEILE = [...TEILE, [15, 1, 24], [18, 1, 20], [20, 1, 18], [24, 1, 15], [54, 3, 20], [80, 2, 9], [100, 5, 18], [108, 3, 10], [144, 2, 5], [160, 4, 9], [210, 7, 12], [216, 3, 5], [225, 5, 8], [288, 4, 5], [300, 5, 6], [315, 7, 8]] as const;
/** Kreissektor; mit Sehne [AB], wenn es um das Kreissegment geht. */
const sektorBild = (w: number, sehne = false): GeoSkizzeFigure =>
  skizze({
    punkte: [punkt('M', 0, 0), punkt('A', 4, 0), punkt('B', 4 * Math.cos((w * Math.PI) / 180), 4 * Math.sin((w * Math.PI) / 180))],
    linien: [{ von: 'M', bis: 'A', art: 'strecke', name: 'r', stil: 'normal' }, { von: 'M', bis: 'B', art: 'strecke', name: null, stil: 'normal' }, ...(sehne ? [{ von: 'A', bis: 'B', art: 'strecke', name: null, stil: 'normal' } as const] : [])],
    kreise: [{ mittelpunkt: 'M', radius: 4, flaeche: false }],
    boegen: [{ mittelpunkt: 'M', radius: 4, vonGrad: 0, bisGrad: w, art: 'sektor' }],
  });

export const m09kre02 = familie('M09-KRE-02', 'RS-M9-LB4', 9, [
  {
    'anteil-am-kreis': (r) => {
      const [w, n, d] = r.pick(ANTEILE);
      return {
        params: { w },
        text: `Ein Kreissektor hat den Mittelpunktswinkel ${w}°. Welcher Bruchteil des ganzen Kreises ist das?`,
        figur: sektorBild(w),
        antwort: bruchwert(n, d),
        tipps: ['Der ganze Kreis hat 360°.', 'Teile den Mittelpunktswinkel durch 360° und kürze.'],
        loesung: [['Anteil:', `\\tfrac{${w}}{360} = \\tfrac{${n}}{${d}}`]],
      };
    },
    'winkel-aus-teilen': (r) => {
      const d = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]);
      const k = r.int(1, 4);
      const w = (360 / d) * k;
      return {
        params: { d, k },
        text: `Ein Kreis ist in ${d} gleich große Sektoren eingeteilt. ${k === 1 ? 'Wie groß ist der Mittelpunktswinkel eines Sektors in Grad?' : `Wie groß ist der Mittelpunktswinkel von ${k} benachbarten Sektoren zusammen in Grad?`}`,
        antwort: zahl(w),
        tipps: ['Der ganze Kreis hat 360°.', k === 1 ? `Teile 360° durch ${d}.` : 'Berechne zuerst den Winkel eines Sektors.'],
        loesung: [['Ein Sektor:', `360^\\circ : ${d} = ${360 / d}^\\circ`], ...(k === 1 ? [] : [[`${k} Sektoren:`, `${k} \\cdot ${360 / d}^\\circ = ${w}^\\circ`] as [string, string]])],
      };
    },
  },
  {
    'bogen-mit-pi': (r) => {
      const [w, n, d] = r.pick(TEILE);
      const q = (d % 2 === 0 ? d / 2 : d) * r.int(1, 4);
      const e = (2 * q * n) / d;
      return {
        params: { w, q },
        text: `Ein Kreissektor hat den Radius ${q} cm und den Mittelpunktswinkel ${w}°. Welche Zahl gehört bei der Länge des Kreisbogens in das Kästchen?`,
        formel: 'b = \\square \\cdot \\pi\\ \\text{cm}',
        antwort: zahl(e),
        tipps: ['Der Bogen ist ein Teil des Umfangs.', ['Bogenlänge:', 'b = \\frac{\\varphi}{360^\\circ} \\cdot 2 \\cdot r \\cdot \\pi']],
        loesung: [['Anteil:', `\\tfrac{${w}}{360} = \\tfrac{${n}}{${d}}`], ['Bogen:', `b = \\tfrac{${n}}{${d}} \\cdot 2 \\cdot ${q} \\cdot \\pi = ${PI(e)}`]],
      };
    },
    'sektorflaeche-mit-pi': (r) => {
      const [w, n, d] = r.pick(TEILE.filter((t) => t[2] <= 9));
      const q0 = { 9: 3, 8: 4, 6: 6, 5: 5, 4: 2, 3: 3, 2: 2 }[d as 9 | 8 | 6 | 5 | 4 | 3 | 2];
      const q = q0 * r.int(1, 3);
      const e = (q * q * n) / d;
      return {
        params: { w, q },
        text: `Ein Kreissektor hat den Radius ${q} cm und den Mittelpunktswinkel ${w}°. Welche Zahl gehört bei seinem Flächeninhalt in das Kästchen?`,
        formel: 'A = \\square \\cdot \\pi\\ \\text{cm}^2',
        antwort: zahl(e),
        tipps: ['Der Sektor ist ein Teil der Kreisfläche.', ['Flächeninhalt:', 'A = \\frac{\\varphi}{360^\\circ} \\cdot r^2 \\cdot \\pi']],
        loesung: [['Anteil:', `\\tfrac{${w}}{360} = \\tfrac{${n}}{${d}}`], ['Sektor:', `A = \\tfrac{${n}}{${d}} \\cdot ${q}^2 \\cdot \\pi = ${PI(e)}`]],
      };
    },
  },
  {
    'winkel-gesucht': (r) => {
      const [w, n, d] = r.pick(TEILE);
      const q = (d % 2 === 0 ? d / 2 : d) * r.int(1, 4);
      const e = (2 * q * n) / d;
      return {
        params: { w, q },
        text: `Ein Kreisbogen gehört zu einem Kreis mit dem Radius ${q} cm. Berechne den Mittelpunktswinkel in Grad.`,
        formel: `b = ${PI(e)}\\ \\text{cm}`,
        antwort: zahl(w),
        tipps: ['Vergleiche die Bogenlänge mit dem ganzen Umfang.', 'Der Bogen hat am Umfang denselben Anteil wie der Winkel an 360°.'],
        loesung: [['Umfang:', `u = ${PI(2 * q)}\\ \\text{cm}`], ['Anteil:', gekuerzt(e, 2 * q)], ['Winkel:', `\\tfrac{${n}}{${d}} \\cdot 360^\\circ = ${w}^\\circ`]],
      };
    },
    segment: (r) => {
      const q = 2 * r.int(1, 15);
      const [s, t] = [(q * q) / 4, (q * q) / 2];
      const F = (a: string, b: string): string => `(${a} ${b})\\ \\text{cm}^2`;
      return {
        params: { q },
        text: `In einem Kreis mit dem Radius ${q} cm schließen zwei Radien einen Winkel von 90° ein. Welcher Term gibt den Flächeninhalt des Kreissegments zwischen der Sehne [AB] und dem kürzeren Bogen an?`,
        figur: sektorBild(90, true),
        antwort: waehleFormel(F(PI(s), `- ${t}`), [F(PI(s), `+ ${t}`), F(PI(q * q), `- ${t}`), F(PI(s), `- ${q * q}`)]),
        tipps: ['Das Segment entsteht aus dem Sektor, wenn du das Dreieck wegnimmst.', 'Das Dreieck ist rechtwinklig. Die beiden Radien sind seine Katheten.'],
        loesung: [['Sektor:', `\\tfrac{1}{4} \\cdot ${q}^2 \\cdot \\pi = ${PI(s)}`], ['Dreieck:', `\\tfrac{1}{2} \\cdot ${q} \\cdot ${q} = ${t}`], ['Segment:', F(PI(s), `- ${t}`)]],
      };
    },
    'zusammengesetzte-figur': (r) => {
      // Maße wie auf Sportplätzen: Geraden 60 m bis 100 m, Halbkreise 20 m bis 36 m Radius.
      const [q, l] = [r.int(20, 36), r.int(12, 20) * 5];
      const u = r.bool();
      return {
        params: { q, l, u },
        text: `Eine Laufbahn besteht aus zwei ${l} m langen Geraden und zwei Halbkreisen mit dem Radius ${q} m. ${u ? 'Welche Zahl gehört bei der Länge einer Runde' : 'Welche Zahl gehört beim Flächeninhalt der eingeschlossenen Fläche'} in das Kästchen?`,
        formel: u ? `u = (${2 * l} + \\square \\cdot \\pi)\\ \\text{m}` : `A = (\\square + ${PI(q * q)})\\ \\text{m}^2`,
        antwort: zahl(u ? 2 * q : 2 * q * l),
        tipps: ['Die beiden Halbkreise ergeben zusammen einen ganzen Kreis.', u ? 'Addiere die beiden Geraden und den Umfang des Kreises.' : 'Zwischen den Halbkreisen liegt ein Rechteck. Seine Breite ist der Durchmesser.'],
        loesung: [u ? ['Beide Halbkreise:', `2 \\cdot ${q} \\cdot \\pi = ${PI(2 * q)}`] : ['Rechteck:', `${l} \\cdot ${2 * q} = ${2 * q * l}`], ['Zusammen:', u ? `u = (${2 * l} + ${PI(2 * q)})\\ \\text{m}` : `A = (${2 * q * l} + ${PI(q * q)})\\ \\text{m}^2`]],
      };
    },
  },
]);
