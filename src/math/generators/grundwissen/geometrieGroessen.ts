// GK-5 Frau Kubik und Frau Maß (Jgst. 5 und 6): Körper und Schrägbilder, Zeit- und Hohlmaße, gemischte Flächenangaben,
// Schätzen, Raumeinheiten, Volumen und Oberfläche, Trapez und zerlegbare Vielecke. Fachlich abgenommen (GK-F1, CR-F1).
import type { RandomSource } from '../../random';
import type { GeoSkizzeFigure, KoerperArt } from '../../types';
import { schraegbildFigur } from '../geoFiguren';
import type { Entwurf } from './bau';
import { bruch, dr, dt, dx, familie, gr, kommazahl, punkt, schaetzung, skizze, waehle, waehleBild, waehleFormel, waehleText, zahl, ziehe } from './bau';

/** Text-Tausender mit Leerzeichen ab fünf Stellen übernimmt `tausender.ts`; hier stehen die Zahlen ohne Trennung. */
const HALB = '\\tfrac{1}{2}';

// ---------------------------------------------------------------------------
// M05-GW-08 Körper und Schrägbilder (GW5-30, GW5-35)
// ---------------------------------------------------------------------------

const KOERPER: Record<KoerperArt, { name: string; steckbrief: string; zaehlbrief: string; ding: readonly string[] }> = {
  wuerfel: { name: 'Würfel', steckbrief: 'Alle Begrenzungsflächen sind gleich große Quadrate.', zaehlbrief: 'Der Körper hat 8 Ecken und 12 Kanten. Alle Kanten sind gleich lang.', ding: ['ein Spielwürfel', 'ein Zauberwürfel'] },
  quader: { name: 'Quader', steckbrief: 'Alle Begrenzungsflächen sind Rechtecke. Gegenüberliegende Flächen sind gleich groß, benachbarte sind verschieden groß.', zaehlbrief: 'Der Körper hat 8 Ecken und 12 Kanten. Alle 6 Flächen sind Rechtecke, aber nicht alle Kanten sind gleich lang.', ding: ['ein Ziegelstein', 'ein Schuhkarton'] },
  prisma: { name: 'Prisma', steckbrief: 'Grundfläche und Deckfläche sind gleich große Dreiecke, die parallel zueinander liegen. Die Seitenflächen sind Rechtecke.', zaehlbrief: 'Der Körper hat 6 Ecken, 9 Kanten und 5 Flächen. Zwei Flächen sind Dreiecke, drei sind Rechtecke.', ding: ['ein Zelt mit dreieckigem Eingang', 'eine dreieckige Schokoladenschachtel'] },
  pyramide: { name: 'Pyramide', steckbrief: 'Die Grundfläche ist ein Viereck. Alle Seitenflächen sind Dreiecke, die sich in einer Spitze treffen.', zaehlbrief: 'Der Körper hat 5 Ecken, 8 Kanten und 5 Flächen. Vier der Flächen sind Dreiecke.', ding: ['ein ägyptisches Königsgrab', 'ein spitzes Turmdach mit quadratischer Grundfläche'] },
  zylinder: { name: 'Zylinder', steckbrief: 'Grundfläche und Deckfläche sind gleich große Kreise. Dazwischen liegt eine gekrümmte Fläche.', zaehlbrief: 'Der Körper hat keine Ecke und keine Spitze. Er wird von zwei ebenen Flächen und einer gekrümmten Fläche begrenzt.', ding: ['eine Konservendose', 'ein Trinkglas mit senkrechten Wänden'] },
  kegel: { name: 'Kegel', steckbrief: 'Die Grundfläche ist ein Kreis. Die gekrümmte Seitenfläche läuft in einer Spitze zusammen.', zaehlbrief: 'Der Körper hat genau eine Spitze. Er wird von einer ebenen und einer gekrümmten Fläche begrenzt.', ding: ['eine Schultüte', 'eine Eiswaffel ohne Eis'] },
  kugel: { name: 'Kugel', steckbrief: 'Der Körper hat keine Ecken und keine Kanten, sondern nur eine überall gekrümmte Fläche.', zaehlbrief: 'Der Körper sieht von allen Seiten wie ein Kreis aus.', ding: ['ein Tennisball', 'eine Murmel'] },
};
const ARTEN = Object.keys(KOERPER) as KoerperArt[];
/** Ein Würfel ist auch ein Quader, Würfel und Quader sind auch Prismen: solche Paare stehen nie gemeinsam zur Wahl. */
const VERWANDT: readonly KoerperArt[] = ['wuerfel', 'quader', 'prisma'];
const andere = (r: RandomSource, a: KoerperArt, k = 3): KoerperArt[] => waehle(r, ARTEN.filter((x) => x !== a && !(VERWANDT.includes(a) && VERWANDT.includes(x))), k).filter((x, i, l) => !(VERWANDT.includes(x) && l.slice(0, i).some((q) => VERWANDT.includes(q))));
const ZAHLEN = [
  ['wuerfel', 8, 12, 6], ['quader', 8, 12, 6], ['prisma', 6, 9, 5], ['pyramide', 5, 8, 5],
] as const;

/**
 * Schrägbild auf Karopapier: Vorderfläche a × c Kästchen, Kanten nach hinten `laenge` Kästchenlängen lang unter `winkel` Grad.
 * Wie in den Grundlegenden Inhalten 5 (S. 12) wird die Länge selbst halbiert (dort mit dem Zirkel abgetragen), nicht die Anzahl
 * der Kästchendiagonalen. Die hinteren Eckpunkte liegen deshalb nicht auf Gitterpunkten.
 */
function karobild(a: number, c: number, laenge: number, winkel = 45): GeoSkizzeFigure {
  const [tx, ty] = [laenge * Math.cos((winkel * Math.PI) / 180), laenge * Math.sin((winkel * Math.PI) / 180)];
  const p = [punkt('A', 0, 0, false), punkt('B', a, 0, false), punkt('C', a, c, false), punkt('D', 0, c, false)];
  const h = p.map((q) => punkt(`${q.name}2`, q.x + tx, q.y + ty, false));
  const s = (von: string, bis: string, verdeckt = false) => ({ von, bis, art: 'strecke' as const, name: null, stil: verdeckt ? ('hilfslinie' as const) : ('normal' as const) });
  return skizze({
    raster: true,
    punkte: [...p, ...h],
    linien: [s('A', 'B'), s('B', 'C'), s('C', 'D'), s('D', 'A'), s('B', 'B2'), s('C', 'C2'), s('D', 'D2'), s('B2', 'C2'), s('C2', 'D2'), s('A', 'A2', true), s('A2', 'B2', true), s('A2', 'D2', true)],
  });
}

/** Winkel der fehlerhaften Kanten nach hinten: deutlich neben der Kästchendiagonalen (45°), bei gleicher Länge. */
const SCHIEF = 20;

export const M05_GW_08 = familie('M05-GW-08', 'RS-M5-LB3', 5, [
  {
    'koerper-benennen': (r) => {
      const a = r.pick(ARTEN);
      const kk = KOERPER[a];
      return {
        params: { koerper: a },
        text: 'Wie heißt dieser Körper? Wähle aus.',
        figur: { kind: 'koerper', koerper: a },
        antwort: waehleText(kk.name, andere(r, a, 4).map((x) => KOERPER[x].name)),
        tipps: ['Welche Form haben die Begrenzungsflächen? Gibt es gekrümmte Flächen?', 'Achte darauf, ob der Körper eine Spitze hat und ob es zwei zueinander parallele, gleich große Flächen gibt.'],
        loesung: [kk.steckbrief, `Der Körper ist ${a === 'pyramide' || a === 'kugel' ? 'eine' : 'ein'} ${kk.name}.`],
      };
    },
    'gegenstand-zuordnen': (r) => {
      const a = r.pick(ARTEN);
      const kk = KOERPER[a];
      const ding = r.pick(kk.ding);
      return {
        params: { koerper: a, ding },
        text: `Welche Abbildung zeigt die Form, die ${ding} hat? Wähle aus.`,
        antwort: waehleBild({ kind: 'koerper', koerper: a }, andere(r, a, 4).slice(0, 3).map((x) => ({ kind: 'koerper', koerper: x }))),
        tipps: ['Stelle dir den Gegenstand vor: Hat er Kanten, eine Spitze oder gekrümmte Flächen?', 'Vergleiche die Grundfläche des Gegenstands mit den Abbildungen.'],
        loesung: [kk.steckbrief, `Die gesuchte Form heißt ${kk.name}.`],
      };
    },
  },
  {
    'ecken-kanten-flaechen': (r) => {
      const [a, e, k, f] = r.pick(ZAHLEN);
      const w = r.pick([['Ecken', e], ['Kanten', k], ['Flächen', f]] as const);
      return {
        params: { koerper: a, gesucht: w[0] },
        text: `Wie viele ${w[0]} hat dieser Körper?`,
        figur: { kind: 'koerper', koerper: a },
        antwort: zahl(w[1]),
        tipps: ['Zähle auch die verdeckten Teile mit. Verdeckte Kanten sind gestrichelt.', w[0] === 'Flächen' ? 'Zähle zuerst die Grundfläche, dann alle Seitenflächen und zuletzt die Deckfläche, falls es eine gibt.' : `Zähle zuerst die ${w[0]} der Grundfläche.`],
        loesung: [`Der Körper ist ${a === 'pyramide' ? 'eine' : 'ein'} ${KOERPER[a].name}.`, `Er hat ${e} Ecken, ${k} Kanten und ${f} Flächen.`.replace(/^Er/, a === 'pyramide' ? 'Sie' : 'Er')],
      };
    },
    steckbrief: (r) => {
      const a = r.pick(ARTEN);
      const fassung = r.pick(['steckbrief', 'zaehlbrief'] as const);
      return {
        params: { koerper: a, fassung },
        text: `${KOERPER[a][fassung]} Welcher Körper ist beschrieben? Wähle aus.`,
        antwort: waehleText(KOERPER[a].name, andere(r, a, 4).map((x) => KOERPER[x].name)),
        tipps: ['Stelle dir den Körper vor und beginne mit der Grundfläche.', 'Prüfe bei jedem genannten Körper, ob alle Angaben zu ihm passen.'],
        loesung: [`Alle Angaben passen nur zu diesem Körper: ${KOERPER[a].name}.`],
      };
    },
    'tiefe-im-schraegbild': (r) => {
      const [a, c] = [r.int(3, 9), r.int(2, 6)];
      const t = r.int(1, 5) * 2;
      return {
        params: { a, t, c },
        text: `Ein Quader ist ${a} Kästchen breit, ${c} Kästchen hoch und ${t} Kästchen tief. Du zeichnest sein Schrägbild. Wie viele Kästchenlängen lang zeichnest du die Kanten, die nach hinten verlaufen?`,
        antwort: zahl(t / 2),
        tipps: ['Welche der drei Angaben gehört zu den Kanten, die nach hinten verlaufen?', 'Die nach hinten verlaufenden Kanten liegen auf Kästchendiagonalen und werden auf die Hälfte verkürzt gezeichnet.'],
        loesung: [[`Nach hinten verläuft die Tiefe. Sie wird auf die Hälfte verkürzt:`, `${t} : 2 = ${t / 2}`], `Die Kanten nach hinten werden ${t / 2} ${t === 2 ? 'Kästchenlänge' : 'Kästchenlängen'} lang gezeichnet.`],
      };
    },
  },
  {
    'schraegbild-auswaehlen': (r) => {
      const [a, c] = ziehe(r, (q) => [q.int(3, 6), q.int(2, 5)] as const, ([x, y]) => x !== y);
      const t = r.pick([4, 6]);
      const wuerfel = r.int(0, 3) === 0;
      const [A, C, T] = wuerfel ? [4, 4, 4] : [a, c, t];
      const h = T / 2;
      return {
        params: { a: A, c: C, t: T },
        text: `${wuerfel ? `Ein Würfel hat die Kantenlänge ${A} Kästchen.` : `Ein Quader ist ${A} Kästchen breit, ${C} Kästchen hoch und ${T} Kästchen tief.`} Welche Abbildung ist sein richtiges Schrägbild? Wähle aus.`,
        antwort: waehleBild(karobild(A, C, h), [karobild(A, C, T), karobild(A, C, h, SCHIEF), karobild(A, C + (C > 3 ? -1 : 1), h)]),
        tipps: ['Prüfe zuerst die Vorderfläche. Breite und Höhe werden in wahrer Länge gezeichnet.', 'Die nach hinten verlaufenden Kanten liegen auf Kästchendiagonalen und sind auf die Hälfte verkürzt.'],
        loesung: [`Die Vorderfläche ist ${A} Kästchen breit und ${C} Kästchen hoch.`, [`Die Kanten nach hinten verlaufen auf Kästchendiagonalen. Ihre Länge in Kästchenlängen ist:`, `${T} : 2 = ${h}`], 'Nur eine Abbildung erfüllt alle Bedingungen.'],
      };
    },
    'fehler-im-schraegbild': (r) => {
      const [a, c] = ziehe(r, (q) => [q.int(3, 6), q.int(2, 5)] as const, ([x, y]) => x !== y);
      const t = r.pick([4, 6]);
      const F = [
        ['Die Kanten nach hinten sind nicht auf die Hälfte verkürzt.', karobild(a, c, t)],
        ['Die Kanten nach hinten verlaufen nicht auf Kästchendiagonalen.', karobild(a, c, t / 2, SCHIEF)],
        ['Die Höhe der Vorderfläche stimmt nicht.', karobild(a, c + (c > 3 ? -1 : 1), t / 2)],
        ['Das Schrägbild ist richtig gezeichnet.', karobild(a, c, t / 2)],
      ] as const;
      const i = r.int(0, 3);
      return {
        params: { a, c, t, fall: i },
        text: `Ein Quader ist ${a} Kästchen breit, ${c} Kästchen hoch und ${t} Kästchen tief. Beurteile das Schrägbild. Welche Aussage stimmt? Wähle aus.`,
        figur: F[i]![1],
        antwort: waehleText(F[i]![0], F.filter((_, j) => j !== i).map((x) => x[0])),
        tipps: ['Zähle die Kästchen an der Vorderfläche und vergleiche mit den Angaben.', 'Untersuche dann eine Kante nach hinten: Verläuft sie auf Kästchendiagonalen? Ist sie halb so lang wie die Tiefe? Vergleiche dazu mit einer Kante der Vorderfläche.'],
        loesung: [`Richtig wäre: Vorderfläche ${a} mal ${c} Kästchen, Kanten nach hinten auf Kästchendiagonalen und ${t / 2} Kästchenlängen lang.`, F[i]![0]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-09 Jahr und Tag, Dezi- und Zentiliter (GW5-38, GW5-41, Frau Maß)
// ---------------------------------------------------------------------------

const HOHL = [['ℓ', 'dℓ', 10], ['ℓ', 'cℓ', 100], ['dℓ', 'cℓ', 10], ['dℓ', 'mℓ', 100], ['cℓ', 'mℓ', 10]] as const;
const umrechnen = (von: string, nach: string, k: number, n: number, kleiner: boolean, regel: string): Entwurf => {
  // kleiner: von der größeren in die kleinere Einheit
  const [a, b] = kleiner ? [n, n * k] : [n * k, n];
  const [u, v] = kleiner ? [von, nach] : [nach, von];
  return {
    params: { wert: a, von: u, nach: v },
    text: `Wandle um. Gib das Ergebnis in ${v} an.`,
    formel: gr(a, u),
    antwort: zahl(b),
    tipps: [[regel, `${gr(1, von)} = ${gr(k, nach)}`], kleiner ? 'In der kleineren Einheit wird die Maßzahl größer.' : 'In der größeren Einheit wird die Maßzahl kleiner.'],
    loesung: [['Umwandlungszahl:', `${gr(1, von)} = ${gr(k, nach)}`], [kleiner ? 'Multiplizieren:' : 'Dividieren:', `${a} ${kleiner ? '\\cdot' : ':'} ${k} = ${b}`], ['Also:', `${gr(a, u)} = ${gr(b, v)}`]],
  };
};
const REGEL_JAHR = 'Rechne mit einem gewöhnlichen Jahr, nicht mit einem Schaltjahr:';

export const M05_GW_09 = familie('M05-GW-09', 'RS-M5-LB4', 5, [
  {
    'jahre-und-tage': (r) => {
      const e = umrechnen('a', 'd', 365, r.int(2, 10), r.int(0, 2) > 0, REGEL_JAHR);
      return { ...e, text: `${e.text} Schaltjahre bleiben unberücksichtigt.` };
    },
    'dezi-und-zentiliter': (r) => {
      const [a, b, k] = r.pick(HOHL);
      return umrechnen(a, b, k, r.int(2, 30), r.bool(), 'Diese Umrechnung hilft dir:');
    },
  },
  {
    'jahre-tage-gemischt': (r) => {
      const [j, t] = [r.int(1, 6), r.int(5, 200)];
      return {
        params: { j, t, ziel: 'd' },
        text: 'Wandle in Tage um. Schaltjahre bleiben unberücksichtigt.',
        formel: `${gr(j, 'a')}\\ ${gr(t, 'd')}`,
        antwort: zahl(365 * j + t),
        tipps: ['Wandle zuerst nur die Jahre in Tage um.', [REGEL_JAHR, `${gr(1, 'a')} = ${gr(365, 'd')}`]],
        loesung: [['Jahre in Tage umwandeln:', `${j} \\cdot 365 = ${365 * j}`], ['Tage addieren:', `${gr(365 * j, 'd')} + ${gr(t, 'd')} = ${gr(365 * j + t, 'd')}`]],
      };
    },
    'hohlmasse-gemischt': (r) => {
      const [a, b, k, ziel, kz] = r.pick([['ℓ', 'dℓ', 100, 'cℓ', 10], ['ℓ', 'cℓ', 1000, 'mℓ', 10], ['dℓ', 'cℓ', 100, 'mℓ', 10], ['hℓ', 'ℓ', 1000, 'dℓ', 10]] as const);
      const [n, m] = [r.int(1, 9), r.int(1, 9)];
      const e = n * k + m * kz;
      return {
        params: { n, m, a, b, ziel },
        text: `Wandle um. Gib das Ergebnis in ${ziel} an.`,
        formel: `${gr(n, a)}\\ ${gr(m, b)}`,
        antwort: zahl(e),
        tipps: ['Wandle beide Angaben einzeln in die gesuchte Einheit um.', ['Diese Umrechnungen helfen dir:', `${gr(1, a)} = ${gr(k, ziel)}, \\quad ${gr(1, b)} = ${gr(kz, ziel)}`]],
        loesung: [['Einzeln umwandeln:', `${gr(n, a)} = ${gr(n * k, ziel)}, \\quad ${gr(m, b)} = ${gr(m * kz, ziel)}`], ['Addieren:', `${gr(n * k, ziel)} + ${gr(m * kz, ziel)} = ${gr(e, ziel)}`]],
      };
    },
    'dezimal-hohlmasse': (r) => {
      const [a, b, k] = r.pick(HOHL);
      const m = ziehe(r, (q) => q.int(11, 99), (x) => x % 10 !== 0);
      return {
        params: { m, von: a, nach: b },
        text: `Wandle um. Gib das Ergebnis in ${b} an.`,
        formel: gr(dx(m, 1), a),
        antwort: zahl((m * k) / 10),
        tipps: ['Überlege, wie viele kleinere Einheiten in eine größere passen.', ['Diese Umrechnung hilft dir:', `${gr(1, a)} = ${gr(k, b)}`]],
        loesung: [['Mit der Umwandlungszahl multiplizieren:', `${dx(m, 1)} \\cdot ${k} = ${(m * k) / 10}`], ['Also:', `${gr(dx(m, 1), a)} = ${gr((m * k) / 10, b)}`]],
      };
    },
  },
  {
    'becher-fuellen': (r) => {
      const [cl, was] = r.pick([[20, 'Becher'], [25, 'Gläser'], [50, 'Flaschen'], [10, 'Tassen'], [75, 'Flaschen']] as const);
      const n = r.int(4, 40);
      const [w, u] = (n * cl) % 100 === 0 ? [dt((n * cl) / 100, 0), 'ℓ'] : (n * cl) % 10 === 0 ? [String((n * cl) / 10), 'dℓ'] : [dt(n * cl, 2), 'ℓ'];
      return {
        params: { cl, n, einheit: null },
        text: `${w} ${u} Saft werden abgefüllt. In ${was === 'Becher' ? 'jeden Becher' : was === 'Gläser' ? 'jedes Glas' : was === 'Tassen' ? 'jede Tasse' : 'jede Flasche'} passen ${cl} cℓ. Wie viele ${was} werden voll?`,
        antwort: zahl(n),
        tipps: ['Wandle beide Angaben zuerst in dieselbe Einheit um.', ['Diese Umrechnungen helfen dir:', `${gr(1, 'ℓ')} = ${gr(100, 'cℓ')}, \\quad ${gr(1, 'dℓ')} = ${gr(10, 'cℓ')}`]],
        loesung: [['In Zentiliter umwandeln:', `${gr(w.replace(',', '{,}'), u)} = ${gr(n * cl, 'cℓ')}`], ['Dividieren:', `${n * cl} : ${cl} = ${n}`], `Es werden ${n} ${was} voll.`],
      };
    },
    'tage-in-jahre-und-tage': (r) => {
      const [j, t] = [r.int(1, 8), r.int(10, 340)];
      return {
        params: { tage: 365 * j + t, ziel: 'd' },
        text: `Schreibe ${365 * j + t} Tage als volle Jahre und Tage. Wie viele Tage bleiben neben den vollen Jahren übrig? Schaltjahre bleiben unberücksichtigt.`,
        antwort: zahl(t),
        tipps: ['Wie viele volle Jahre stecken in der Angabe?', 'Subtrahiere die Tage der vollen Jahre von der ganzen Anzahl.'],
        loesung: [['Tage der vollen Jahre:', `${j} \\cdot ${gr(365, 'd')} = ${gr(365 * j, 'd')}`], ['Rest:', `${gr(365 * j + t, 'd')} - ${gr(365 * j, 'd')} = ${gr(t, 'd')}`], ['Also:', `${gr(365 * j + t, 'd')} = ${gr(j, 'a')}\\ ${gr(t, 'd')}`]],
      };
    },
    'hohlmasse-ordnen': (r) => {
      const m = r.int(2, 9);
      const werte = waehle(r, [[m * 1000, `${m} ℓ`], [m * 100, `${m} dℓ`], [m * 10, `${m} cℓ`], [m, `${m} mℓ`], [m * 100 + 50, `${m * 10 + 5} cℓ`], [m * 1000 - 100, `${m * 10 - 1} dℓ`], [m * 10 + 5, `${m * 10 + 5} mℓ`]] as [number, string][], 4);
      const s = [...werte].sort((x, y) => y[0] - x[0]);
      return {
        params: { werte: werte.map((w) => w[1]) },
        text: 'Welche Angabe ist die größte? Wähle aus.',
        antwort: waehleText(s[0]![1], s.slice(1).map((w) => w[1])),
        tipps: ['Vergleichen kannst du nur Angaben in derselben Einheit.', 'Wandle alle Angaben in Milliliter um.'],
        loesung: [['In Milliliter, der Größe nach:', s.map((w) => gr(w[0], 'mℓ')).join(' > ')], `Am größten ist ${s[0]![1]}.`],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-10 Schätzen (EZ-01, Frau Maß): jeder Wert im angegebenen plausiblen Bereich ist richtig
// ---------------------------------------------------------------------------

const SCHAETZ_FRAGE = 'Schätze. Jeder sinnvolle Wert zählt als richtig.';
const DINGE = [
  ['Wie hoch ist eine Zimmertür?', 'cm', 200, 180, 230, 'Vergleiche mit der Größe eines Erwachsenen.'],
  ['Wie lang ist ein neuer Bleistift?', 'cm', 18, 14, 21, 'Vergleiche mit deiner Handspanne.'],
  ['Wie viel wiegt eine volle 1-Liter-Packung Milch?', 'g', 1000, 900, 1150, 'Ein Liter Wasser wiegt ein Kilogramm.'],
  ['Wie viel Wasser passt in einen Putzeimer?', 'ℓ', 10, 6, 15, 'Stelle dir vor, wie viele Literflaschen du in den Eimer leeren kannst.'],
  ['Wie schwer ist ein Apfel?', 'g', 180, 80, 300, 'Eine Tafel Schokolade wiegt 100 g.'],
  ['Wie lang ist ein Auto?', 'm', 4, 3, 6, 'Ein großer Schritt ist etwa 1 m lang.'],
  ['Wie hoch ist ein Stockwerk in einem Wohnhaus?', 'm', 3, 2, 4, 'Vergleiche mit der Höhe einer Zimmertür.'],
  ['Wie breit ist ein Fingernagel am Daumen?', 'mm', 15, 9, 22, 'Auf dem Lineal sind 10 mm genau 1 cm.'],
  ['Wie lange brauchst du zu Fuß für einen Kilometer?', 'min', 13, 8, 20, 'Zu Fuß schafft man in einer Stunde ungefähr 4 bis 5 Kilometer.'],
  ['Wie viel Wasser passt in ein Trinkglas?', 'mℓ', 200, 100, 500, 'Eine kleine Getränkeflasche fasst 500 mℓ.'],
  ['Wie lang ist ein Klassenzimmer?', 'm', 9, 6, 13, 'Überlege, wie viele große Schritte du von vorn nach hinten gehst.'],
  ['Wie viel wiegt ein Fahrrad?', 'kg', 14, 7, 25, 'Vergleiche mit einem Kasten Wasser. Er wiegt ungefähr 17 kg.'],
  ['Wie hoch ist ein Esstisch?', 'cm', 75, 65, 85, 'Vergleiche mit deiner Körpergröße. Der Tisch reicht dir ungefähr bis zur Hüfte.'],
  ['Wie lang ist ein Fußballfeld für Erwachsene?', 'm', 105, 90, 120, 'Vergleiche mit einer 100-m-Laufstrecke.'],
  ['Wie viel Wasser passt in eine gewöhnliche Badewanne?', 'ℓ', 150, 100, 250, 'Überlege, wie viele Putzeimer mit je 10 ℓ du in die Wanne leeren könntest.'],
  ['Wie viel wiegt ein Hühnerei?', 'g', 60, 40, 80, 'Eine Tafel Schokolade wiegt 100 g.'],
  ['Wie dick ist eine 1-Euro-Münze?', 'mm', 2, 1, 3, 'Auf dem Lineal sind 10 mm genau 1 cm.'],
  ['Wie lange dauert es, die Zähne gründlich zu putzen?', 'min', 3, 2, 5, 'Denke an die Länge eines Liedes. Es dauert ungefähr 3 bis 4 Minuten.'],
  ['Wie breit ist ein Schulheft im Format DIN A4?', 'cm', 21, 18, 24, 'Vergleiche mit einem Lineal, das 30 cm lang ist.'],
  ['Wie hoch ist ein Basketballkorb?', 'cm', 305, 260, 350, 'Vergleiche mit der Höhe einer Zimmertür. Sie ist ungefähr 2 m hoch.'],
] as const;
const bereich = (min: number, max: number, u: string): [string, string] => ['Als richtig gilt jeder Wert in diesem Bereich:', `${gr(min, u)} \\;\\text{ bis }\\; ${gr(max, u)}`];

export const M05_GW_10 = familie('M05-GW-10', 'RS-M5-LB4', 5, [
  {
    'groesse-schaetzen': (r) => {
      const [frage, u, wert, min, max, tipp] = r.pick(DINGE);
      return {
        params: { frage, ziel: u },
        text: `${SCHAETZ_FRAGE} ${frage} Gib den Wert in ${u} an.`,
        antwort: schaetzung(wert, min, max, null),
        tipps: ['Suche etwas zum Vergleichen, dessen Größe du kennst.', tipp],
        loesung: [`Ein typischer Wert ist ${wert} ${u}.`, bereich(min, max, u)],
      };
    },
  },
  {
    'mit-vergleichsgroesse': (r) => {
      const n = r.int(3, 9);
      const [text, u, je, minJe, maxJe, tipp] = r.pick([
        [`Wie hoch ist ein Wohnhaus mit ${n} Stockwerken (ohne Dach)?`, 'm', 3, 2, 4, 'Ein Stockwerk ist ungefähr 3 m hoch.'],
        [`Wie lang ist eine Reihe aus ${n} Autos, die ganz dicht hintereinander stehen?`, 'm', 4, 3, 6, 'Ein Auto ist ungefähr 4 bis 5 m lang.'],
        [`Wie schwer sind ${n} volle 1-Liter-Packungen Milch zusammen?`, 'g', 1000, 900, 1150, 'Ein Liter Milch wiegt ungefähr 1 kg.'],
        [`Wie hoch ist ein Turm aus ${n} Wasserkästen?`, 'cm', 33, 25, 40, 'Eine Wasserflasche ist ungefähr 30 cm hoch. Der Kasten ist ähnlich hoch.'],
        [`Wie viele Minuten brauchst du zu Fuß für ${n} Kilometer?`, 'min', 13, 8, 20, 'Für einen Kilometer braucht man zu Fuß ungefähr 12 bis 15 Minuten.'],
      ] as const);
      return {
        params: { n, text, ziel: u },
        text: `${SCHAETZ_FRAGE} ${text} Gib den Wert in ${u} an.`,
        antwort: schaetzung(je * n, minJe * n, maxJe * n, null),
        tipps: ['Schätze zuerst den Wert für ein einziges Stück oder einen einzigen Abschnitt.', tipp],
        loesung: [['Mögliche Rechnung:', `${n} \\cdot ${gr(je, u)} = ${gr(je * n, u)}`], bereich(minJe * n, maxJe * n, u)],
      };
    },
  },
  {
    'anzahl-schaetzen': (r) => {
      const n = r.int(2, 9);
      // Der angenommene Bereich folgt aus den Annahmen im zweiten Hinweis (QM-E2): 6 km Stau bei 5 bis 10 m je Auto sind 600 bis 1200 Autos.
      const [text, u, zaehlt, wert, min, max, tipp, rechnung] = r.pick([
        [`Auf einer Straße mit einer Spur stehen die Autos ${n} km lang im Stau. Wie viele Autos sind es ungefähr?`, null, 'Autos', n * 125, n * 100, n * 200, 'Jedes Auto braucht mit Abstand ungefähr 5 bis 10 m.', `${n * 1000} : 8 = ${n * 125}`],
        [`Wie viele Schritte machst du, wenn du ${n} km gehst?`, null, 'Schritte', n * 1500, n * 1250, n * 2000, 'Ein Schritt ist ungefähr 50 bis 80 cm lang. Für 2 m brauchst du also ungefähr 3 Schritte.', `${n * 1000} : 2 \\cdot 3 = ${n * 1500}`],
        [`Wie viele Atemzüge machst du in ${n} Stunden, wenn du ruhig sitzt?`, null, 'Atemzüge', n * 960, n * 600, n * 1500, 'In Ruhe atmet man in einer Minute ungefähr 10 bis 25 Mal.', `${n} \\cdot 60 \\cdot 16 = ${n * 960}`],
        [`Eine Klasse mit 20 Jugendlichen trinkt an einem Schultag Wasser. Wie viel Liter sind es ungefähr an ${n} Schultagen?`, 'ℓ', null, n * 20, n * 10, n * 30, 'Eine Person trinkt am Vormittag ungefähr einen halben bis eineinhalb Liter.', `${n} \\cdot 20 \\cdot 1 = ${n * 20}`],
      ] as const);
      return {
        params: { n, text, einheit: u },
        text: `${SCHAETZ_FRAGE} ${text}`,
        antwort: schaetzung(wert, min, max, zaehlt),
        tipps: ['Zerlege die Frage: Welche Größe kennst du, welche musst du schätzen?', tipp],
        loesung: [['Mögliche Rechnung mit geschätzten Werten:', rechnung], u === null ? `Als richtig gilt jede ganze Zahl von ${min} bis ${max}.` : bereich(min, max, u)],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M05-GW-13 Gemischte Flächenangaben (GW5-43, Frau Kubik)
// ---------------------------------------------------------------------------

const FL = ['mm²', 'cm²', 'dm²', 'm²', 'a', 'ha', 'km²'] as const;
const flaecheGemischt = (n: number, m: number, i: number, j: number, k: number): Entwurf => {
  // n in Einheit i, m in Einheit j, Ergebnis in Einheit k (i > j ≥ k)
  const [f1, f2] = [100 ** (i - k), 100 ** (j - k)];
  const [a, b, z] = [FL[i]!, FL[j]!, FL[k]!];
  const e = n * f1 + m * f2;
  return {
    params: { n, m, a, b, ziel: z },
    text: `Wandle um. Gib das Ergebnis in ${z} an.`,
    formel: `${gr(n, a)}\\ ${gr(m, b)}`,
    antwort: zahl(e),
    tipps: ['Wandle jede Angabe einzeln in die gesuchte Einheit um.', ['Benachbarte Flächeneinheiten haben die Umwandlungszahl 100:', FL.slice(k, i + 1).map((u) => `\\text{${u.replace('²', '')}}${u.endsWith('²') ? '^{2}' : ''}`).reverse().join(' \\;\\to\\; ')]],
    loesung: [['Einzeln umwandeln:', `${gr(n, a)} = ${gr(n * f1, z)}${j === k ? '' : `, \\quad ${gr(m, b)} = ${gr(m * f2, z)}`}`], ['Addieren:', `${gr(n * f1, z)} + ${gr(m * f2, z)} = ${gr(e, z)}`]],
  };
};

export const M05_GW_13 = familie('M05-GW-13', 'RS-M5-LB5', 5, [
  {
    'benachbarte-einheiten': (r) => {
      const i = r.int(1, 6);
      return flaecheGemischt(r.int(2, 30), r.int(1, 99), i, i - 1, i - 1);
    },
  },
  {
    'einheit-uebersprungen': (r) => {
      const i = r.int(2, 6);
      return flaecheGemischt(r.int(2, 12), r.int(1, 99), i, i - 2, i - 2);
    },
    'in-kleinere-einheit': (r) => {
      const i = r.int(2, 6);
      return flaecheGemischt(r.int(2, 12), r.int(1, 99), i, i - 1, i - 2);
    },
  },
  {
    'in-dezimalzahl': (r) => {
      const i = r.int(1, 6);
      const [n, m] = [r.int(1, 40), ziehe(r, (q) => q.int(1, 99), (x) => x % 10 !== 0)];
      const [a, b] = [FL[i]!, FL[i - 1]!];
      return {
        params: { n, m, a, b, ziel: a },
        text: `Schreibe als Dezimalzahl in ${a}.`,
        formel: `${gr(n, a)}\\ ${gr(m, b)}`,
        antwort: kommazahl(dr(n * 100 + m, 2)),
        tipps: ['Die ganze Zahl vor dem Komma kannst du sofort angeben.', ['Beachte die Umwandlungszahl:', `${gr(1, a)} = ${gr(100, b)}`]],
        loesung: [['Kleinere Einheit umwandeln:', `${gr(m, b)} = ${gr(dx(m, 2), a)}`], ['Zusammenfassen:', `${gr(n, a)}\\ ${gr(m, b)} = ${gr(dx(n * 100 + m, 2), a)}`]],
      };
    },
    'gemischt-addieren': (r) => {
      const i = r.int(2, 6);
      const [a, b] = [FL[i]!, FL[i - 1]!];
      const [n1, m1, n2, m2] = [r.int(1, 9), r.int(41, 99), r.int(1, 9), r.int(41, 99)];
      const e = (n1 + n2) * 100 + m1 + m2;
      return {
        params: { n1, m1, n2, m2, ziel: b },
        text: `Berechne die Summe. Gib das Ergebnis in ${b} an.`,
        formel: `${gr(n1, a)}\\ ${gr(m1, b)} + ${gr(n2, a)}\\ ${gr(m2, b)}`,
        antwort: zahl(e),
        tipps: ['Wandle beide Summanden zuerst in die gesuchte Einheit um.', ['Beachte die Umwandlungszahl:', `${gr(1, a)} = ${gr(100, b)}`]],
        loesung: [['Umwandeln:', `${gr(n1, a)}\\ ${gr(m1, b)} = ${gr(n1 * 100 + m1, b)}, \\quad ${gr(n2, a)}\\ ${gr(m2, b)} = ${gr(n2 * 100 + m2, b)}`], ['Addieren:', `${gr(n1 * 100 + m1, b)} + ${gr(n2 * 100 + m2, b)} = ${gr(e, b)}`]],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-12 Raumeinheiten und Hohlmaße (GW6-32, GW6-33)
// ---------------------------------------------------------------------------

const RAUM = ['mm³', 'cm³', 'dm³', 'm³'] as const;
const PAARE = [['ℓ', 'dm³', 1], ['mℓ', 'cm³', 1], ['ℓ', 'cm³', 1000], ['dm³', 'mℓ', 1000], ['m³', 'ℓ', 1000], ['hℓ', 'dm³', 100], ['dℓ', 'cm³', 100]] as const;
const TIPP_1000 = 'Benachbarte Raumeinheiten haben die Umwandlungszahl 1000.';

export const M06_GW_12 = familie('M06-GW-12', 'RS-M6-LB4', 6, [
  {
    'raumeinheiten-einfach': (r) => {
      const i = r.int(1, 3);
      return umrechnen(RAUM[i]!, RAUM[i - 1]!, 1000, r.int(2, 90), r.bool(), TIPP_1000);
    },
    'liter-und-raummass': (r) => {
      const [a, b, k] = r.pick(PAARE.slice(0, 3));
      const n = r.int(2, 60);
      if (k !== 1) return umrechnen(a, b, k, n, true, 'Diese Umrechnung hilft dir:');
      const [u, v] = r.bool() ? [a, b] : [b, a];
      return {
        params: { wert: n, von: u, nach: v },
        text: `Wandle um. Gib das Ergebnis in ${v} an.`,
        formel: gr(n, u),
        antwort: zahl(n),
        tipps: ['Welcher Würfel fasst genau diese Einheit des Hohlmaßes?', 'Ein Würfel mit der Kantenlänge 1 dm fasst genau 1 ℓ. Ein Würfel mit der Kantenlänge 1 cm fasst genau 1 mℓ.'],
        loesung: [['Es gilt:', `${gr(1, a)} = ${gr(1, b)}`], ['Also:', `${gr(n, u)} = ${gr(n, v)}`]],
      };
    },
  },
  {
    'mehrstufig': (r) => {
      const i = r.int(2, 3);
      const n = r.int(2, 9);
      const [a, b] = [RAUM[i]!, RAUM[i - 2]!];
      return {
        params: { n, von: a, nach: b },
        text: `Wandle um. Gib das Ergebnis in ${b} an.`,
        formel: gr(n, a),
        antwort: zahl(n * 1_000_000),
        tipps: [TIPP_1000, `Wandle zuerst in ${RAUM[i - 1]!} um und dann in ${b}.`],
        loesung: [['Schritt für Schritt umwandeln:', `${gr(n, a)} = ${gr(n * 1000, RAUM[i - 1]!)} = ${gr(n * 1_000_000, b)}`]],
      };
    },
    'dezimal-umwandeln': (r) => {
      const i = r.int(1, 3);
      const m = ziehe(r, (q) => q.int(11, 9999), (x) => x % 10 !== 0);
      const [a, b] = [RAUM[i]!, RAUM[i - 1]!];
      const klein = r.bool();
      return {
        params: { m, von: klein ? a : b, nach: klein ? b : a },
        text: `Wandle um. Gib das Ergebnis in ${klein ? b : a} an.`,
        formel: klein ? gr(dx(m, 3), a) : gr(m, b),
        antwort: klein ? zahl(m) : kommazahl(dr(m, 3)),
        tipps: [TIPP_1000, 'Beim Multiplizieren oder Dividieren mit 1000 verschiebt sich das Komma um drei Stellen.'],
        loesung: [[klein ? 'Mit 1000 multiplizieren:' : 'Durch 1000 dividieren:', klein ? `${gr(dx(m, 3), a)} = ${gr(m, b)}` : `${gr(m, b)} = ${gr(dx(m, 3), a)}`]],
      };
    },
    'hohlmass-mit-umrechnung': (r) => {
      const [a, b, k] = r.pick(PAARE.slice(3));
      return umrechnen(a, b, k, r.int(2, 40), r.int(0, 2) > 0, 'Diese Umrechnung hilft dir:');
    },
  },
  {
    'gemischte-raumangabe': (r) => {
      const i = r.int(1, 3);
      const [n, m] = [r.int(2, 30), r.int(1, 999)];
      const [a, b] = [RAUM[i]!, RAUM[i - 1]!];
      return {
        params: { n, m, von: a, ziel: b },
        text: `Wandle um. Gib das Ergebnis in ${b} an.`,
        formel: `${gr(n, a)}\\ ${gr(m, b)}`,
        antwort: zahl(n * 1000 + m),
        tipps: ['Wandle zuerst nur die größere Einheit um.', TIPP_1000],
        loesung: [['Größere Einheit umwandeln:', `${gr(n, a)} = ${gr(n * 1000, b)}`], ['Addieren:', `${gr(n * 1000, b)} + ${gr(m, b)} = ${gr(n * 1000 + m, b)}`]],
      };
    },
    'kubikkilometer': (r) => {
      const n = r.int(2, 9);
      // Umwandlung über zwei oder drei Stufen: je Stufe drei Nullen.
      const [a, b, kante, stufen] = r.pick([['km³', 'm³', '1 km', 3], ['m³', 'mm³', '1 m', 3], ['m³', 'cm³', '1 m', 2], ['dm³', 'mm³', '1 dm', 2]] as const);
      const laenge = stufen === 3 ? 1000 : 100;
      const eb = b.replace('³', '');
      const t = (nullen: number): string => `${gr(n, a)} = ${n}${'0'.repeat(nullen)}\\ \\text{${eb}}^{3}`;
      const eins = `1${'000'.repeat(stufen)}`;
      return {
        params: { n, von: a, ziel: b },
        text: 'Welche Umrechnung ist richtig? Wähle aus.',
        antwort: waehleFormel(t(3 * stufen), stufen === 3 ? [t(3), t(6), t(5)] : [t(2), t(3), t(4)]),
        tipps: [`Stelle dir einen Würfel mit der Kantenlänge ${kante} vor. Wie viele ${{ m: 'Meter', cm: 'Zentimeter', mm: 'Millimeter' }[eb]} ist jede Kante lang?`, ['Das Volumen dieses Würfels ist:', `${gr(laenge, eb)} \\cdot ${gr(laenge, eb)} \\cdot ${gr(laenge, eb)}`]],
        loesung: [[`Kantenlänge ${kante} = ${laenge} ${eb}, also:`, `${gr(1, a)} = ${laenge} \\cdot ${laenge} \\cdot ${laenge}\\ \\text{${eb}}^{3} = ${eins}\\ \\text{${eb}}^{3}`], ['Damit:', t(3 * stufen)]],
      };
    },
    'gefaess-fuellen': (r) => {
      const [name, l] = r.pick([['Ein Aquarium', r.int(4, 24) * 10], ['Eine Regentonne', r.int(20, 50) * 10], ['Ein Kanister', r.int(5, 30)]] as const);
      const min = ziehe(r, (q) => q.int(2, 40), (x) => l % x === 0 && l / x <= 60);
      return {
        params: { l, min, einheit: 'min' },
        text: `${name} hat ein Volumen von ${l * 1000} cm³. In jeder Minute fließen gleichmäßig ${l / min} ℓ hinein. Nach wie vielen Minuten ist das Gefäß voll?`,
        antwort: zahl(min),
        tipps: ['Wandle das Volumen zuerst in Liter um.', ['Es gilt:', `${gr(1, 'ℓ')} = ${gr(1, 'dm³')} = ${gr(1000, 'cm³')}`]],
        loesung: [['In Liter umwandeln:', `${gr(l * 1000, 'cm³')} = ${gr(l, 'dm³')} = ${gr(l, 'ℓ')}`], ['Dividieren:', `${l} : ${l / min} = ${min}`], `Nach ${min} Minuten ist das Gefäß voll.`],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-13 Volumen und Oberfläche (GW6-34, GW6-35)
// ---------------------------------------------------------------------------

const ang = (v: number, u = 'cm') => ({ v: bruch(v, 1), u });
const quaderbild = (a: number, b: number, c: number, u = 'cm') => schraegbildFigur(ang(a, u), ang(b, u), ang(c, u));

/** Stufenkörper aus zwei Quadern gleicher Tiefe t: unten a × h1, darauf (links) b × h2. */
function stufe(a: number, b: number, h1: number, h2: number, t: number): GeoSkizzeFigure {
  const k = 9 / Math.max(a + t * 0.36, h1 + h2 + t * 0.36);
  const d = t * 0.36 * k;
  const E: readonly (readonly [string, number, number])[] = [['P1', 0, 0], ['P2', a, 0], ['P3', a, h1], ['P4', b, h1], ['P5', b, h1 + h2], ['P6', 0, h1 + h2]];
  const v = E.map(([n, x, y]) => punkt(n, x * k, y * k, false));
  const h = E.map(([n, x, y]) => punkt(`${n}h`, x * k + d, y * k + d, false));
  const s = (von: string, bis: string, verdeckt = false) => ({ von, bis, art: 'strecke' as const, name: null, stil: verdeckt ? ('hilfslinie' as const) : ('normal' as const) });
  return skizze({
    // Der unsichtbare Punkt R schafft rechts Platz für die Beschriftung der Höhe.
    punkte: [...v, ...h, punkt('R', a * k + d + 1.8, 0, false)],
    linien: [
      ...E.map(([n], i) => s(n, E[(i + 1) % 6]![0])),
      ...['P2', 'P3', 'P4', 'P5', 'P6'].map((n) => s(n, `${n}h`)),
      s('P2h', 'P3h'), s('P3h', 'P4h'), s('P4h', 'P5h'), s('P5h', 'P6h'),
      s('P1', 'P1h', true), s('P1h', 'P2h', true), s('P1h', 'P6h', true),
    ],
    streckenText: [
      { von: 'P1', bis: 'P2', text: `${a} cm` },
      { von: 'P2h', bis: 'P3h', text: `${h1} cm` },
      { von: 'P4h', bis: 'P5h', text: `${h2} cm` },
      { von: 'P5h', bis: 'P6h', text: `${b} cm` },
      { von: 'P2', bis: 'P2h', text: `${t} cm` },
    ],
  });
}
const stufenMasse = (r: RandomSource) => ziehe(r, (q) => ({ a: q.int(5, 10), b: q.int(2, 6), h1: q.int(2, 5), h2: q.int(2, 5), t: q.int(3, 6) }), (x) => x.a - x.b >= 2 && x.h2 * 1.0 >= x.t * 0.36 + 0.6);

export const M06_GW_13 = familie('M06-GW-13', 'RS-M6-LB4', 6, [
  {
    'volumen-quader': (r) => {
      const [a, b, c] = ziehe(r, (q) => [q.int(3, 12), q.int(2, 10), q.int(2, 10)] as const, ([x, y, w]) => new Set([x, y, w]).size === 3);
      return {
        params: { a, b, c, ziel: 'cm³' },
        text: 'Berechne das Volumen des Quaders. Gib das Ergebnis in cm³ an.',
        figur: quaderbild(a, b, c),
        antwort: zahl(a * b * c),
        tipps: ['Wie viele Würfel mit der Kantenlänge 1 cm passen in den Quader?', ['Für das Volumen eines Quaders gilt:', 'V = a \\cdot b \\cdot c']],
        loesung: [['Einsetzen:', `V = ${gr(a, 'cm')} \\cdot ${gr(b, 'cm')} \\cdot ${gr(c, 'cm')} = ${gr(a * b * c, 'cm³')}`]],
      };
    },
    'volumen-wuerfel': (r) => {
      const a = r.int(2, 12);
      const u = r.pick(['cm', 'dm', 'm'] as const);
      return {
        params: { a, ziel: `${u}³` },
        text: `Berechne das Volumen des Würfels. Gib das Ergebnis in ${u}³ an.`,
        figur: schraegbildFigur(ang(a, u), null, null),
        antwort: zahl(a ** 3),
        tipps: ['Bei einem Würfel sind alle Kanten gleich lang.', ['Für das Volumen eines Würfels gilt:', 'V = a \\cdot a \\cdot a = a^{3}']],
        loesung: [['Einsetzen:', `V = ${a} \\cdot ${a} \\cdot ${a}${gr('', `${u}³`)} = ${gr(a ** 3, `${u}³`)}`]],
      };
    },
  },
  {
    'kante-aus-volumen': (r) => {
      const [a, b, c] = [r.int(3, 12), r.int(2, 10), r.int(2, 15)];
      return {
        params: { a, b, v: a * b * c, ziel: 'cm' },
        text: `Ein Quader hat das Volumen ${a * b * c} cm³. Er ist ${a} cm lang und ${b} cm breit. Berechne seine Höhe in cm.`,
        antwort: zahl(c),
        tipps: ['Berechne zuerst den Flächeninhalt der Grundfläche.', 'Welche Zahl muss man mit dem Flächeninhalt der Grundfläche multiplizieren, um das Volumen zu erhalten?'],
        loesung: [['Grundfläche:', `${gr(a, 'cm')} \\cdot ${gr(b, 'cm')} = ${gr(a * b, 'cm²')}`], ['Höhe:', `c = ${a * b * c} : ${a * b} = ${c}`], `Der Quader ist ${c} cm hoch.`],
      };
    },
    'verschiedene-einheiten': (r) => {
      const [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(2, 9)];
      return {
        params: { a, b, c, ziel: 'dm³' },
        text: `Ein Quader ist ${a} dm lang, ${b * 10} cm breit und ${c * 10} cm hoch. Berechne sein Volumen in dm³.`,
        antwort: zahl(a * b * c),
        tipps: ['Vor dem Multiplizieren müssen alle Längen dieselbe Einheit haben.', ['Wandle in Dezimeter um. Es gilt:', `${gr(10, 'cm')} = ${gr(1, 'dm')}`]],
        loesung: [['In Dezimeter umwandeln:', `${gr(b * 10, 'cm')} = ${gr(b, 'dm')}, \\quad ${gr(c * 10, 'cm')} = ${gr(c, 'dm')}`], ['Volumen:', `V = ${gr(a, 'dm')} \\cdot ${gr(b, 'dm')} \\cdot ${gr(c, 'dm')} = ${gr(a * b * c, 'dm³')}`]],
      };
    },
    'aquarium-in-liter': (r) => {
      const [a, b, c] = [r.int(4, 12), r.int(2, 6), r.int(2, 6)];
      return {
        params: { a, b, c, ziel: 'ℓ' },
        text: `Ein Aquarium ist innen ${a * 10} cm lang, ${b * 10} cm breit und ${c * 10} cm hoch. Wie viel Liter Wasser passen hinein?`,
        antwort: zahl(a * b * c),
        tipps: ['Wandle die Längen in Dezimeter um.', ['Es gilt:', `${gr(1, 'dm³')} = ${gr(1, 'ℓ')}`]],
        loesung: [['Volumen in Kubikdezimetern:', `V = ${gr(a, 'dm')} \\cdot ${gr(b, 'dm')} \\cdot ${gr(c, 'dm')} = ${gr(a * b * c, 'dm³')}`], ['In Liter:', `${gr(a * b * c, 'dm³')} = ${gr(a * b * c, 'ℓ')}`], `Es passen ${a * b * c} ℓ Wasser hinein.`],
      };
    },
  },
  {
    'volumen-zusammengesetzt': (r) => {
      const { a, b, h1, h2, t } = stufenMasse(r);
      const [v1, v2] = [a * t * h1, b * t * h2];
      return {
        params: { a, b, h1, h2, t, ziel: 'cm³' },
        text: 'Der Körper besteht aus zwei Quadern, die aufeinander stehen. Berechne sein Volumen in cm³.',
        figur: stufe(a, b, h1, h2, t),
        antwort: zahl(v1 + v2),
        tipps: ['Zerlege den Körper in einen unteren und einen oberen Quader.', 'Lies für jeden Quader Länge, Breite und Höhe ab. Beide Quader sind gleich tief.'],
        loesung: [['Unterer Quader:', `V_1 = ${a} \\cdot ${t} \\cdot ${h1}${gr('', 'cm³')} = ${gr(v1, 'cm³')}`], ['Oberer Quader:', `V_2 = ${b} \\cdot ${t} \\cdot ${h2}${gr('', 'cm³')} = ${gr(v2, 'cm³')}`], ['Addieren:', `V = ${gr(v1, 'cm³')} + ${gr(v2, 'cm³')} = ${gr(v1 + v2, 'cm³')}`]],
      };
    },
    'oberflaeche-zusammengesetzt': (r) => {
      const { a, b, h1, h2, t } = stufenMasse(r);
      const vorn = a * h1 + b * h2;
      const seite = t * (h1 + h2);
      const oben = a * t;
      return {
        params: { a, b, h1, h2, t, ziel: 'cm²' },
        text: 'Der Körper besteht aus zwei Quadern, die aufeinander stehen. Berechne den Oberflächeninhalt des ganzen Körpers in cm².',
        figur: stufe(a, b, h1, h2, t),
        antwort: zahl(2 * (vorn + seite + oben)),
        tipps: ['Die Fläche, an der sich die Quader berühren, gehört nicht zur Oberfläche.', 'Schaue den Körper von vorn, von der Seite und von oben an. Von hinten, von der anderen Seite und von unten sieht man jeweils gleich viel.'],
        loesung: [['Von vorn:', `${a} \\cdot ${h1} + ${b} \\cdot ${h2} = ${vorn}`], ['Von der Seite:', `${t} \\cdot (${h1} + ${h2}) = ${seite}`], ['Von oben:', `${a} \\cdot ${t} = ${oben}`], ['Jede Ansicht zählt doppelt:', `O = 2 \\cdot (${vorn} + ${seite} + ${oben})${gr('', 'cm²')} = ${gr(2 * (vorn + seite + oben), 'cm²')}`]],
      };
    },
    'wasserstand': (r) => {
      const [a, b, h] = [r.int(3, 8), r.int(2, 5), r.int(1, 5)];
      return {
        params: { a, b, liter: a * b * h, ziel: 'cm' },
        text: `In ein leeres Aquarium mit rechteckiger Grundfläche (${a * 10} cm lang, ${b * 10} cm breit) werden ${a * b * h} ℓ Wasser gefüllt. Wie hoch steht das Wasser in cm?`,
        antwort: zahl(h * 10),
        tipps: ['Wandle die Längen in Dezimeter und die Liter in Kubikdezimeter um.', 'Dividiere das Volumen durch den Flächeninhalt der Grundfläche. Denke am Ende an die gesuchte Einheit.'],
        loesung: [['Grundfläche:', `${gr(a, 'dm')} \\cdot ${gr(b, 'dm')} = ${gr(a * b, 'dm²')}`], ['Höhe:', `${a * b * h} : ${a * b} = ${h}`], ['In Zentimeter umwandeln:', `${gr(h, 'dm')} = ${gr(h * 10, 'cm')}`], `Das Wasser steht ${h * 10} cm hoch.`],
      };
    },
  },
]);

// ---------------------------------------------------------------------------
// M06-GW-14 Mittellinie des Trapezes, Vielecke selbst zerlegen (GW6-29, EZ-06)
// ---------------------------------------------------------------------------

function trapezbild(a: number, c: number, h: number, texte: { a?: string; c?: string; h?: string; m?: string }): GeoSkizzeFigure {
  const k = 7 / Math.max(a, h);
  const v = (a - c) * 0.35;
  const P = (n: string, x: number, y: number, s = true) => punkt(n, x * k, y * k, s);
  return skizze({
    punkte: [P('A', 0, 0), P('B', a, 0), P('C', v + c, h), P('D', v, h), P('M', v / 2, h / 2, false), P('N', (a + v + c) / 2, h / 2, false), P('F', v, 0, false), P('H', v, h / 2, false)],
    polygone: [{ punkte: ['A', 'B', 'C', 'D'], flaeche: true }],
    linien: [
      ...(texte.m === undefined ? [] : [{ von: 'M', bis: 'N', art: 'strecke' as const, name: null, stil: 'markiert' as const }]),
      ...(texte.h === undefined ? [] : [{ von: 'F', bis: 'D', art: 'strecke' as const, name: null, stil: 'hilfslinie' as const }]),
    ],
    winkel: texte.h === undefined ? [] : [{ scheitel: 'F', schenkel1: 'B', schenkel2: 'D', beschriftung: null, recht: true }],
    streckenText: [
      ...(texte.a === undefined ? [] : [{ von: 'A', bis: 'B', text: texte.a }]),
      ...(texte.c === undefined ? [] : [{ von: 'C', bis: 'D', text: texte.c }]),
      ...(texte.m === undefined ? [] : [{ von: 'M', bis: 'N', text: texte.m }]),
      ...(texte.h === undefined ? [] : [{ von: 'F', bis: 'H', text: texte.h }]),
    ],
  });
}

/** Rechteck w × h, von dem an den Ecken rechtwinklige Dreiecke (p × q) abgeschnitten sind; Ecken: ul, ur, or, ol. */
function eckenschnitt(w: number, h: number, ab: readonly (readonly [number, number] | null)[]): GeoSkizzeFigure {
  const [ul, ur, or, ol] = ab;
  const p: [number, number][] = [
    ...((ul ? [[0, ul[1]], [ul[0], 0]] : [[0, 0]]) as [number, number][]),
    ...((ur ? [[w - ur[0], 0], [w, ur[1]]] : [[w, 0]]) as [number, number][]),
    ...((or ? [[w, h - or[1]], [w - or[0], h]] : [[w, h]]) as [number, number][]),
    ...((ol ? [[ol[0], h], [0, h - ol[1]]] : [[0, h]]) as [number, number][]),
  ].filter(([x, y], i, l) => i === 0 || l[i - 1]![0] !== x || l[i - 1]![1] !== y) as [number, number][];
  const rein = p.filter(([x, y], i) => i === 0 || !(x === p[0]![0] && y === p[0]![1]));
  const punkte = rein.map(([x, y], i) => punkt('ABCDEFGH'[i]!, x, y));
  return skizze({ raster: true, punkte, polygone: [{ punkte: punkte.map((q) => q.name), flaeche: true }] });
}
const vieleck = (r: RandomSource, n: 2 | 3): Entwurf => {
  const { w, h, ab } = ziehe(
    r,
    (q) => {
      const [b, hh] = [q.int(5, 9), q.int(4, 7)];
      const ecken = waehle(q, [0, 1, 2, 3], n);
      return { w: b, h: hh, ab: [0, 1, 2, 3].map((i) => (ecken.includes(i) ? ([q.int(1, b - 1), q.int(1, hh - 1)] as const) : null)) };
    },
    // Die abgeschnittenen Dreiecke berühren sich höchstens in einem Punkt; keine zwei Schnitte überlappen.
    (x) => (x.ab[0]?.[0] ?? 0) + (x.ab[1]?.[0] ?? 0) <= x.w - 1 && (x.ab[2]?.[0] ?? 0) + (x.ab[3]?.[0] ?? 0) <= x.w - 1 && (x.ab[0]?.[1] ?? 0) + (x.ab[3]?.[1] ?? 0) <= x.h - 1 && (x.ab[1]?.[1] ?? 0) + (x.ab[2]?.[1] ?? 0) <= x.h - 1,
  );
  const drei = ab.filter((x) => x !== null);
  const doppelt = drei.reduce((s, [p, q]) => s + p * q, 0);
  const e = 2 * w * h - doppelt;
  return {
    params: { w, h, ab: ab.map((x) => (x ? `${x[0]}x${x[1]}` : '-')), ziel: 'cm²' },
    text: 'Ein Kästchen ist 1 cm lang und 1 cm breit. Berechne den Flächeninhalt der Figur in cm². Überlege selbst, wie du die Figur zerlegst oder ergänzt.',
    figur: eckenschnitt(w, h, ab),
    antwort: kommazahl(bruch(e, 2)),
    tipps: ['Zerlege die Figur in Rechtecke, Dreiecke oder Trapeze. Oder ergänze sie zu einem Rechteck.', 'Zeichne in Gedanken das kleinste Rechteck um die Figur. Welche rechtwinkligen Dreiecke gehören dann nicht zur Figur?'],
    loesung: [['Umschließendes Rechteck:', `${w} \\cdot ${h}${gr('', 'cm²')} = ${gr(w * h, 'cm²')}`], ['Dreiecke, die nicht zur Figur gehören:', drei.map(([p, q]) => `${HALB} \\cdot ${p} \\cdot ${q}`).join(' + ') + ` = ${dx(doppelt * 5, 1)}`], ['Subtrahieren:', `A = ${gr(w * h, 'cm²')} - ${gr(dx(doppelt * 5, 1), 'cm²')} = ${gr(dx(e * 5, 1), 'cm²')}`], 'Wenn du die Figur anders zerlegst, erhältst du denselben Flächeninhalt.'],
  };
};

export const M06_GW_14 = familie('M06-GW-14', 'RS-M6-LB3', 6, [
  {
    'mittellinie-berechnen': (r) => {
      const [a, c, h] = ziehe(r, (q) => [q.int(5, 14), q.int(2, 11), q.int(3, 7)] as const, ([x, y]) => x - y >= 2);
      return {
        params: { a, c, ziel: 'cm' },
        text: 'Berechne die Länge m der Mittellinie des Trapezes in cm.',
        figur: trapezbild(a, c, h, { a: `a = ${a} cm`, c: `c = ${c} cm`, m: 'm' }),
        antwort: kommazahl(bruch(a + c, 2)),
        tipps: ['Die Mittellinie ist länger als die kürzere und kürzer als die längere der beiden parallelen Seiten.', ['Für die Mittellinie gilt:', `m = ${HALB} \\cdot (a + c)`]],
        loesung: [['Einsetzen:', `m = ${HALB} \\cdot (${gr(a, 'cm')} + ${gr(c, 'cm')}) = ${HALB} \\cdot ${gr(a + c, 'cm')} = ${gr(dx((a + c) * 5, 1), 'cm')}`]],
      };
    },
  },
  {
    'flaeche-mit-mittellinie': (r) => {
      const [m, h] = [r.int(4, 14), r.int(3, 12)];
      return {
        params: { m, h, ziel: 'cm²' },
        text: 'Berechne den Flächeninhalt des Trapezes in cm².',
        figur: trapezbild(m * 1.3, m * 0.7, Math.min(h, m), { m: `m = ${m} cm`, h: `h = ${h} cm` }),
        antwort: zahl(m * h),
        tipps: ['Ein Trapez hat denselben Flächeninhalt wie ein Rechteck mit derselben Höhe, das so lang ist wie die Mittellinie.', ['Es gilt:', `A = ${HALB} \\cdot (a + c) \\cdot h = m \\cdot h`]],
        loesung: [['Einsetzen:', `A = ${gr(m, 'cm')} \\cdot ${gr(h, 'cm')} = ${gr(m * h, 'cm²')}`]],
      };
    },
    'vieleck-mit-zwei-dreiecken': (r) => vieleck(r, 2),
  },
  {
    'seite-aus-mittellinie': (r) => {
      const [a, c] = ziehe(r, (q) => [q.int(6, 20), q.int(2, 14)] as const, ([x, y]) => x - y >= 2);
      const suchA = r.bool();
      const m = (a + c) * 5;
      const [g, s] = suchA ? [c, a] : [a, c];
      return {
        params: { a, c, suchA, ziel: 'cm' },
        text: `In einem Trapez sind die Seiten a und c parallel. Die Mittellinie m ist ${dt(m, 1)} cm lang, die Seite ${suchA ? 'c' : 'a'} ist ${g} cm lang. Berechne die Länge der Seite ${suchA ? 'a' : 'c'} in cm.`,
        antwort: zahl(s),
        tipps: [['Für die Mittellinie gilt:', `m = ${HALB} \\cdot (a + c)`], 'Bestimme zuerst, wie lang beide parallelen Seiten zusammen sind.'],
        loesung: [['Beide parallelen Seiten zusammen:', `2 \\cdot ${gr(dx(m, 1), 'cm')} = ${gr(a + c, 'cm')}`], ['Gesuchte Seite:', `${suchA ? 'a' : 'c'} = ${gr(a + c, 'cm')} - ${gr(g, 'cm')} = ${gr(s, 'cm')}`]],
      };
    },
    'vieleck-mit-drei-dreiecken': (r) => vieleck(r, 3),
  },
]);

export const koerperGeneratoren = [M05_GW_08, M05_GW_13, M06_GW_12, M06_GW_13, M06_GW_14];
export const massGeneratoren = [M05_GW_09, M05_GW_10];
