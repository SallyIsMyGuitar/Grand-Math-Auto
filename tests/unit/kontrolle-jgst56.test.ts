// Unabhängige mathematische Kontrolle der Familien der Jahrgangsstufen 5 und 6.
// Jede Regel rechnet das Ergebnis aus dem Text, der Formel oder der Abbildung neu aus, nie aus der Musterantwort oder den Parametern.
import { K, NUR, TERM, VERTRETER, abstand, abstandGerade, achsenZahl, anordnungen, anteile, belegung, bis, blaetter, br, dSumme, diff, durch, einheit, elementAussage, erfuellt, fehlerzeile, felder, flaeche, fragefeld, ganz, genannt, glatt, gleich, gleicheMenge, gleicherPunkt, gleichwertig, groessenAus, istPrim, jedes, klar, kleiner, konstruktion, kontrolliere, lage, lageAussage, linie, loeseLinear, luecken, mal, menge, minus, nah, num, opt, optTerm, ordne, paar, paareAus, pkt, plus, polyFlaeche, polyUmfang, pruefe, rechenzeilen, runde, schritte, seiten, skizzenWinkel, sortiert, spiegle, strichWert, summeVon, uhren, urteil, versuch, viereckArten, viereckName, wText, wert, winkelMit, wortZahl, xWert, zahlenAus, zeileOpt } from './kontrolle-werkzeug';
import type { W, P, Ergebnis, Regel, Regeln, Ausnahmen } from './kontrolle-werkzeug';
import { validateTaskAnswer } from '../../src/math/validation';
import type { TaskFigure } from '../../src/math/types';

const DIAG2: Regel = (k) => { const [a, b] = genannt(k); return minus(a!, b!); };
const DIAG1: Regel = (k) => { const g = genannt(k); if (g.length !== 1) throw new Error('nicht genau eine Kategorie genannt'); return g[0]!; };
const TAFEL: Regel = (k) => fragefeld(k.tabelle.zeilen);
const FLAECHE: Regel = polyFlaeche;
const UMFANG: Regel = polyUmfang;
const ANZAHL: Regel = (k) => mal(k.z[0]!, anteile(k)[0]!);
const BAUM: Regel = (k) => { const f = k.t.figure; if (f?.kind !== 'baumdiagramm') throw new Error('kein Baum'); return br(blaetter(f.aeste)); };
const winkelart = (g: number): string => (nah(g, 0) ? 'Nullwinkel' : g < 90 - 1e-6 ? 'spitzer Winkel' : nah(g, 90) ? 'rechter Winkel' : g < 180 - 1e-6 ? 'stumpfer Winkel' : nah(g, 180) ? 'gestreckter Winkel' : g < 360 - 1e-3 ? 'überstumpfer Winkel' : 'Vollwinkel');
/** Gesuchter Winkel: der im Text zuletzt genannte griechische Buchstabe, in der maßstäblichen Skizze gemessen. */
const GEMESSEN: Regel = (k) => winkelMit(k, k.m(/(?:Berechne|Bestimme)[^.]*?([α-ωφ])\.? ?/)[0]!);
const dreieck = (k: K): [P, P, P] => [pkt(k.skizze, 'A'), pkt(k.skizze, 'B'), pkt(k.skizze, 'C')];
const dreieckText = (o: string, [a, b, c]: [P, P, P]): boolean => {
  const s = [abstand(a, b), abstand(b, c), abstand(c, a)].sort((x, y) => x - y) as [number, number, number];
  const g = s[0] ** 2 + s[1] ** 2 - s[2] ** 2;
  const gleichseitig = nah(s[0], s[2]);
  const gleichschenklig = nah(s[0], s[1]) || nah(s[1], s[2]);
  const art = nah(s[0] ** 2 + s[1] ** 2, s[2] ** 2) ? 'recht' : g > 0 ? 'spitz' : 'stumpf';
  if (/gleichseitig\.$/.test(o) && !/nicht/.test(o)) return gleichseitig;
  if (/keine zwei/.test(o)) return !gleichschenklig;
  if (/aber nicht gleichseitig/.test(o)) return gleichschenklig && !gleichseitig;
  if (/rechtwinklig, aber nicht gleichschenklig/.test(o)) return art === 'recht' && !gleichschenklig;
  const m = /gleichschenklig und (\w+?)winklig/.exec(o) ?? /^(\w+?)winkliges/.exec(o);
  if (!m) throw new Error(o);
  return art === m[1] && (!/gleichschenklig/.test(o) || (gleichschenklig && !gleichseitig));
};
const KOERPER: Record<string, { e: number; k: number; f: number }> = {
  wuerfel: { e: 8, k: 12, f: 6 }, quader: { e: 8, k: 12, f: 6 }, prisma: { e: 6, k: 9, f: 5 }, pyramide: { e: 5, k: 8, f: 5 }, zylinder: { e: 0, k: 2, f: 3 }, kegel: { e: 1, k: 1, f: 2 }, kugel: { e: 0, k: 0, f: 1 },
};
const koerperDerFigur = (f: TaskFigure | null | undefined): string => { if (f?.kind !== 'koerper') throw new Error('kein Körper'); return f.koerper; };
const KNAME: Record<string, string> = { Würfel: 'wuerfel', Quader: 'quader', Prisma: 'prisma', Pyramide: 'pyramide', Zylinder: 'zylinder', Kegel: 'kegel', Kugel: 'kugel' };
const GEGENSTAND: [RegExp, string][] = [[/Schuhkarton|Ziegelstein/, 'quader'], [/würfel/, 'wuerfel'], [/ball|Murmel/, 'kugel'], [/Trinkglas|Konservendose/, 'zylinder'], [/Zelt mit dreieckigem|dreieckige Schokoladen/, 'prisma'], [/Turmdach|Königsgrab/, 'pyramide'], [/Eiswaffel|Schultüte/, 'kegel']];
const STECKBRIEF: [RegExp, string][] = [
  [/sind Rechtecke\. Gegenüberliegende|sind Rechtecke, aber nicht alle Kanten sind gleich lang/, 'Quader'], [/gleich große Quadrate|Alle Kanten sind gleich lang/, 'Würfel'], [/keine Ecken und keine Kanten|von allen Seiten wie ein Kreis/, 'Kugel'],
  [/Kreis\. Die gekrümmte|genau eine Spitze\. Er wird von einer ebenen und einer gekrümmten/, 'Kegel'], [/Viereck\. Alle Seitenflächen sind Dreiecke|Vier der Flächen sind Dreiecke/, 'Pyramide'], [/gleich große Dreiecke|Zwei Flächen sind Dreiecke, drei sind Rechtecke/, 'Prisma'], [/gleich große Kreise|keine Spitze\. Er wird von zwei ebenen Flächen und einer gekrümmten/, 'Zylinder'],
];
/** Körper zum Steckbrief; genannte Anzahlen von Ecken, Kanten und Flächen müssen zum Körper passen. */
const steckbrief = (k: K): string => {
  const t = STECKBRIEF.filter(([re]) => re.test(k.p)).map(([, n]) => n);
  if (t.length !== 1) throw new Error(`Steckbrief: ${t.join(', ') || 'unbekannt'}`);
  const soll = KOERPER[KNAME[t[0]!]!]!;
  for (const [, n, was] of k.p.matchAll(/(\d+) (Ecken|Kanten|Flächen)/g)) if (Number(n) !== (was === 'Ecken' ? soll.e : was === 'Kanten' ? soll.k : soll.f)) throw new Error(`${t[0]} hat nicht ${n} ${was}`);
  return t[0]!;
};
/** Schrägbild: Vorderfläche wahr, Tiefenkanten auf Kästchendiagonalen und halb so lang (n Kästchen → n/2 Diagonalen). */
const schraegbild = (f: TaskFigure | null | undefined, [b, h, t]: number[]): { hoehe: boolean; richtung: boolean; laenge: boolean } => {
  if (f?.kind !== 'geo-skizze') throw new Error('keine Skizze');
  const v = diff(pkt(f, 'B'), pkt(f, 'B2'));
  const lang = Math.hypot(...v);
  if (!nah(abstand(pkt(f, 'A'), pkt(f, 'B')), b!)) throw new Error('Breite stimmt nicht');
  return { hoehe: nah(abstand(pkt(f, 'B'), pkt(f, 'C')), h!), richtung: nah(v[0], v[1]) && v[0] > 0, laenge: nah(lang, (t! / 2)) || nah(v[0], t! / 2) };
};
const masse = (k: K): number[] => (k.n.length === 1 ? [k.n[0]!, k.n[0]!, k.n[0]!] : k.n);
const STUFE: Record<string, number> = { Zehner: 1, Hunderter: 2, Tausender: 3, Zehntausender: 4, Hunderttausender: 5, Millionen: 6 };
const stufe = (k: K): number => STUFE[k.m(/auf (\p{Lu}\p{Ll}+)/u)[0]!]!;
const kaestchen = (k: K, x: number): W => wert(k.f.replace(/\\,/g, '').replace(/\s*\\square\s*/, String(x)));
const teilerZiffern = (k: K): number[] => bis(0, 9).filter((x) => [...k.p.matchAll(/durch (\d+)/g)].every((m) => Number((kaestchen(k, x) as { n: bigint }).n) % Number(m[1]) === 0));
const teilerAussage = (o: string): boolean => { const m = /(\d+)\s*\\(n?)mid\s*(\d+)/.exec(o)!; return (Number(m[3]) % Number(m[1]) === 0) !== (m[2] === 'n'); };
const LUECKE = (k: K): W => { const [l, r] = seiten(k.f.replace(/\\square/g, 'x')); return loesePerProbe(l, r); };
/** Sucht die ganze Zahl, die in das Kästchen passt (unabhängig von jeder Umkehrrechnung). */
const loesePerProbe = (l: string, r: string): W => {
  const treffer = bis(-3000, 3000).filter((x) => { try { return gleich(wert(l, { x }), wert(r, { x })); } catch { return false; } });
  if (treffer.length !== 1) throw new Error(`Lösungen: ${treffer.join(', ')}`);
  return br(treffer[0]!);
};
/** Felder „(a − □) · b“, „… − □“, „= □“ aus dem Term der Aufgabe. */
const DISTRIBUTIV: Regel = (k) => {
  const e = k.t.eingabe;
  if (e?.art !== 'felder') throw new Error('keine Felder');
  const ziel = wert(k.f);
  const [z1, z2] = e.zeilen.map((z) => z.map((x) => ('formel' in x ? x.formel : 'text' in x ? x.text : '@')).join(' ').replace(/^\s*=/, ''));
  const f = (z: string): W => loeseLinear(`${z.replace('@', 'x')}=${wText(ziel)}`) as W;
  return [f(z1!), f(z2!), ziel];
};
const SCHAETZ: [RegExp, number][] = [[/Fingernagel/, 14], [/Schulheft/, 21], [/1-Euro-Münze/, 2.33], [/Basketballkorb/, 305], [/Esstisch/, 75], [/Stockwerk in/, 2.8], [/Zimmertür/, 200], [/Wie lang ist ein Auto/, 4.5], [/Fußballfeld/, 105], [/Klassenzimmer/, 9], [/Bleistift/, 17.5], [/einen Kilometer/, 12], [/Zähne/, 3], [/Apfel/, 180], [/Trinkglas/, 200], [/Badewanne/, 150], [/Putzeimer/, 10], [/Fahrrad/, 15], [/Hühnerei/, 60], [/eine volle 1-Liter/, 1060]];
const lageKreis = (k: K): string => {
  const s = k.skizze;
  const bogen = s.boegen.find((b) => b.art === 'sektor');
  if (bogen) return 'Kreissektor';
  if (s.kreise[0]?.flaeche) return 'Kreisfläche';
  const l = s.linien.find((x) => x.stil === 'markiert')!;
  const [m, a, b] = [pkt(s, s.kreise[0]!.mittelpunkt), pkt(s, l.von), pkt(s, l.bis)];
  if (nah(abstand(a, b), 2 * s.kreise[0]!.radius) && nah(abstand(m, a), abstand(m, b))) return 'Durchmesser';
  if (nah(abstand(a, b), s.kreise[0]!.radius) && (nah(abstand(m, a), 0) || nah(abstand(m, b), 0))) return 'Radius';
  throw new Error('markierte Strecke ist weder Radius noch Durchmesser');
};
const groesseVon = (s: string): W => groessenAus(s)[0]!;
const extrem = (max: boolean): Regel => opt((o, k) => k.t.choices!.every((c) => (max ? !kleiner(groesseVon(o), groesseVon(c.text)) : !kleiner(groesseVon(c.text), groesseVon(o)))));
const viertePunkt: Regel = (k) => {
  const fehlt = k.m(/Eckpunkte?s? ([ABCD])/)[0]!;
  const i = 'ABCD'.indexOf(fehlt);
  const [v, g, n] = [1, 2, 3].map((d) => pkt(k.skizze, 'ABCD'[(i + d) % 4]!)) as [P, P, P];
  const q: P = [v[0] + n[0] - g[0], v[1] + n[1] - g[1]];
  const alle = 'ABCD'.split('').map((c) => (c === fehlt ? q : pkt(k.skizze, c)));
  if (nah(flaeche(alle), 0, 1e-6)) throw new Error('entartetes Viereck');
  if (/Rechteck/.test(k.p) && !viereckArten(alle).has('Rechteck')) throw new Error('kein Rechteck');
  return k.t.eingabe?.art === 'gitter' ? { menge: [q] } : br(/x-Koordinate/.test(k.p) ? q[0] : q[1]);
};
const balkenWerte = (f: TaskFigure | null | undefined): Record<string, number> => { if (f?.kind !== 'diagramm') throw new Error('kein Diagramm'); return Object.fromEntries(f.kategorien.map((c, i) => [c, f.werte[i]!])); };
const ZIFFERN = (st: number): Regel => (k) => br(new Set(anordnungen(k.p.split(/sollen/)[0]!.match(/\d/g)!, st).filter((x) => x[0] !== '0').map((x) => x.join(''))).size);

const REGELN5: Regeln = {
  'M05-INT-01': { standard: TERM, kette: TERM, 'sachkontext-temperatur': 'a+b', 'sachkontext-zahlengerade': 'a+b', 'sachkontext-kontostand': 'a+b', 'sachkontext-hoehe': 'a+b' },
  'M05-INT-02': { division: TERM, multiplikation: TERM, kette: TERM, 'sachkontext-gleichmaessige-aenderung': 'b/a', 'sachkontext-gesamt-aenderung': 'a*b' },
  'M05-INT-03': { 'punkt-vor-strich': TERM, 'klammer-division': TERM, 'klammer-produkt-minus': TERM, 'klammern-produkt': TERM, 'sachkontext-quiz': 'c+a*d-b*e', 'sachkontext-konto': 'a+b*c-d*e' },
  'M05-GRO-01': {
    'masszahl-einheit': opt((o, k) => gleich(groesseVon(o), k.g[0]!)), 'einheit-waehlen': NUR, 'plausibel-laenge': NUR, 'plausibel-masse': NUR, 'plausibel-hohlmass': NUR, 'plausibel-geld': NUR, 'plausibel-zeit': NUR,
    groesste: extrem(true), kleinste: extrem(false),
  },
  'M05-GRO-02': { 'umrechnung-kleinere-einheit': 'A/U', 'umrechnung-groessere-einheit': 'A/U', kommaschreibweise: 'A/U', alltagsbruch: (k) => durch(wert(k.f.split('=')[0]!), k.u), sachkontext: '(A+B)/U', 'gemischte-einheiten': '(A+B)/U' },
  'M05-GRO-03': {
    teilung: (k) => durch(wert(k.f.split('=')[0]!), k.u), summe: '(A+B)/U', differenz: '(A-B)/U', vielfaches: (k) => durch(wert(k.f.split('=')[0]!), k.u),
    sachaufgabe: (k) => k.r(/abgezogen|abgeschnitten|ohne Verpackung|entnommen|Rest|bleibt|übrig|danach noch/.test(k.p) ? '(A-B)/U' : '(A+B)/U'),
    'verschiedene-einheiten': (k) => durch(wert(k.f.split('=')[0]!), k.u),
    tabelle: (k) => durch(summeVon(k.tabelle.zeilen.map((z) => mal(zahlenAus(z[1]!)[0]!, groesseVon(z[2]!)))), k.u), mehrschrittig: '(a*A+B)/U',
  },
  'M05-GRO-04': {
    'wirkliche-laenge': 'A*c/U', zeichnungslaenge: 'A/c/U', karte: 'A*b/U', modell: 'A*b/U', 'massstab-bestimmen': 'B/A', vergroesserung: 'A/a/U', 'massstab-vergroesserung': 'B/A', 'karte-mehrschrittig': '(A+B)*b/U',
  },
  'M05-GRO-05': {
    ...Object.fromEntries(['vervielfachen', 'teilen', 'dreisatz-geld', 'dreisatz-hohlmass', 'dreisatz-zeit', 'dreisatz-laenge', 'dreisatz-masse'].map((v) => [v, 'A/a*c/U'])),
    'dreisatz-tabelle': (k) => { const je = k.tabelle.zeilen.map((z) => durch(groesseVon(z[1]!), zahlenAus(z[0]!)[0]!)); if (!je.every((x) => gleich(x, je[0]!))) throw new Error('Tabelle nicht proportional'); return durch(mal(je[0]!, k.z[0]!), k.u); },
    'dreisatz-einheiten': 'B/A*C/U',
  },
  'M05-GEO-01': {
    'rechteck-umfang': ['2*(A+B)/U', UMFANG], 'quadrat-umfang': ['4*A/U', UMFANG],
    'vieleck-umfang': [(k) => k.r(/Trapez/.test(k.p) ? '(A+B+2*C)/U' : /Parallelogramm/.test(k.p) ? '2*(A+B)/U' : '(A+B+C)/U'), UMFANG],
    'rechteck-seite-gesucht': '(A/2-B)/U', 'quadrat-seite-gesucht': 'A/4/U', 'l-form-umfang': UMFANG, 'l-form-zerlegt': UMFANG, 'zaun-einheiten': ['2*(A+B)/U', UMFANG],
  },
  'M05-GEO-02': {
    'quadrat-flaeche': ['A*A/U', FLAECHE], 'rechteck-flaeche': ['A*B/U', FLAECHE], 'sachaufgabe-flaeche': ['A*B/U', FLAECHE], 'rechteck-seite-gesucht': 'A/B/U',
    'seite-vervielfacht': (k) => mal(k.r('A*B/U'), br(wortZahl(k.m(/wird (?:ver)?(\S+?)t,/)[0]!))), 'umrechnung-flaeche': ['A*B/U', FLAECHE], 'einheiten-gemischt': ['A*B/U', FLAECHE],
    'sachaufgabe-fliesen': (k) => { const [a, b, c] = k.g as [W, W, W]; if (!ganz(durch(a, c)) || !ganz(durch(b, c))) throw new Error('Fliesen passen nicht lückenlos'); return k.r('A/C*B/C'); },
  },
  'M05-GEO-03': { 'einheiten-einfach': 'A/U', 'mehrstufig-einheiten': 'A/U', 'quadrate-zaehlen': FLAECHE, 'l-form': FLAECHE, ergaenzung: FLAECHE, aussparung: FLAECHE, 'sachaufgabe-grundstueck': FLAECHE },
  'M05-DAT-01': {
    unterschied: DIAG2, ablesen: DIAG1, zwischenwert: DIAG1, 'zusammen-vergleich': (k) => { const [a, b, c] = genannt(k); return minus(plus(a!, b!), c!); }, summe: dSumme,
    spannweite: (k) => br(Math.max(...k.diagramm.werte) - Math.min(...k.diagramm.werte)),
  },
  'M05-DAT-02': {
    'anteil-ablesen': (k) => anteile(k)[0]!, anzahl: ANZAHL, 'anzahl-feiner': ANZAHL, 'anteil-zusammen': (k) => summeVon(anteile(k)),
    'unterschied-anzahl': (k) => { const [a, b] = anteile(k); return mal(k.z[0]!, minus(a!, b!)); }, 'gesamt-aus-teil': (k) => durch(k.z[0]!, anteile(k)[0]!),
  },
  'M05-DAT-03': {
    'hoechster-wert': opt((o, k) => { const d = k.diagramm; return d.werte[d.kategorien.indexOf(o)] === Math.max(...d.werte); }),
    ablesen: DIAG1, zwischenwert: DIAG1,
    zunahme: (k) => { const [a, b] = genannt(k); return /mehr .* als um/.test(k.p) ? minus(a!, b!) : minus(b!, a!); }, abnahme: (k) => { const [a, b] = genannt(k); return /weniger/.test(k.p) ? minus(b!, a!) : minus(a!, b!); },
    'groesster-anstieg': opt((o, k) => { const { kategorien: c, werte } = k.diagramm; const [v, b] = /von (.+) bis (.+)/.exec(o)!.slice(1).map((x) => c.indexOf(x.replace('Woche ', ''))) as [number, number]; const st = werte.slice(1).map((x, i) => x - werte[i]!); if (b !== v + 1) throw new Error('nicht aufeinanderfolgend'); return st[v] === Math.max(...st); }),
  },
  'M05-DAT-04': {
    'ein-feld': TAFEL, 'zwei-schritte': TAFEL,
    'aus-text': (k) => { // Die Tafel nur aus dem Text aufbauen.
      const { spalten, zeilen } = k.tabelle;
      const angaben = k.m(/Bekannt ist: (.+?)\. Trage/)[0]!.split('; ').map((x) => zahlenAus(x.slice(x.lastIndexOf(':')))[0]!);
      const felder = zeilen.flatMap((r) => r.slice(1)).filter((x) => /^\d+$/.test(x)).map(Number).sort((a, b) => a - b);
      if (spalten.length !== 4 || felder.join() !== angaben.map(num).sort((a, b) => a - b).join()) throw new Error('Angaben im Text und in der Tafel verschieden');
      return br(fragefeld(zeilen));
    },
  },
  'M05-KOM-01': {
    'zaehlprinzip-zwei': 'a*b', 'zaehlprinzip-drei': 'a*b*c', 'baum-zaehlen': BAUM, 'baum-ohne-wiederholung': [BAUM, (k) => br(anordnungen(k.p.split(' kandidieren')[0]!.split(/, | und /), 2).length)],
    'baum-ergaenzen': opt((o, k) => { const f = k.t.figure; if (f?.kind !== 'baumdiagramm') throw new Error('kein Baum'); const voll = f.aeste.find((a) => !a.kinder.some((x) => x.text === '?'))!.kinder.map((x) => x.text); const luecke = f.aeste.find((a) => a.kinder.some((x) => x.text === '?'))!.kinder.map((x) => x.text); return voll.includes(o) && !luecke.includes(o); }),
    'ziffern-zwei': ZIFFERN(2), 'ziffern-drei': ZIFFERN(3), // Erste Zahl: Kinder; danach stehen die Plätze 1, 2 (und 3) einzeln im Text.
    plaetze: (k) => { const [n, ...plaetze] = k.n as [number, ...number[]]; if (plaetze.length < 2 || !plaetze.every((x, i) => x === i + 1)) throw new Error('Plätze'); return br(anordnungen(bis(1, n), plaetze.length).length); },
  },
  'M05-FIG-01': {
    zugehoerigkeit: opt(elementAussage), 'gerade-und-strecke': opt(elementAussage), 'art-erkennen': opt((o, k) => o.toLowerCase() === k.skizze.linien[0]!.art),
    'anzahl-wahr': (k) => br(k.f.split('\\qquad').filter((x) => elementAussage(x, k)).length),
  },
  'M05-FIG-02': {
    'lage-wort': opt((o, k) => { const l = lage(k, 'g', 'h'); return /weder/.test(o) ? l === 'keins' : l === (/parallel/.test(o) ? 'parallel' : 'senkrecht'); }),
    schreibweise: opt(lageAussage), 'schreibweise-verneinung': opt(lageAussage),
    abstand: (k) => glatt(abstandGerade(pkt(k.skizze, 'P'), linie(k, 'g'))), 'abstand-parallelen': (k) => { if (lage(k, 'g', 'h') !== 'parallel') throw new Error('nicht parallel'); return glatt(abstandGerade(linie(k, 'h')[0], linie(k, 'g'))); },
    'punkt-mit-abstand': opt((o, k) => nah(abstandGerade(pkt(k.skizze, o), linie(k, 'g')), k.n[0]!)),
  },
  'M05-FIG-03': {
    radius: 'a/2', durchmesser: '2*a', sachaufgabe: (k) => k.r(/einen Durchmesser von/.test(k.p) ? 'a/2' : '2*a'), begriff: opt((o, k) => o === lageKreis(k)),
    mittelpunktabstand: (k) => k.r(/den Durchmesser/.test(k.p) ? 'A/2/U+B/U' : '(A+B)/U'), reihe: (k) => k.r(/den Radius/.test(k.p) ? '2*a*b' : 'a*b'),
  },
  'M05-FIG-04': {
    'dreieck-winkel': opt((o, k) => dreieckText(o, dreieck(k))), 'dreieck-seiten': opt((o, k) => dreieckText(o, dreieck(k))), 'dreieck-seiten-und-winkel': opt((o, k) => dreieckText(o, dreieck(k))),
    'viereck-erkennen': opt((o, k) => o === viereckName('ABCD'.split('').map((c) => pkt(k.skizze, c)))),
    'viereck-eigenschaft': opt((o, k) => { const art = k.m(/für jede[ss]? (.+?) gilt/)[0]!.replace('gleichschenklige Trapez', 'gleichschenkliges Trapez'); if (!viereckArten('ABCD'.split('').map((c) => pkt(k.skizze, c))).has(art)) throw new Error('Skizze zeigt eine andere Art'); return jedes(art, o); }),
  },
  'M05-WIN-01': {
    'winkelart-bild': opt((o, k) => o === winkelart((() => { const g = skizzenWinkel(k, k.skizze.winkel[0]!); return nah(g, 0) ? 360 : g; })())),
    scheitel: opt((o, k) => o === `Punkt ${k.skizze.winkel[0]!.scheitel}`), 'winkelart-groesse': opt((o, k) => o === winkelart(k.n[0]!)), 'passende-groesse': opt((o, k) => winkelart(num(zahlenAus(o)[0]!)) === `${k.m(/kann ein (\S+) Winkel/)[0]!} Winkel`),
    bezeichnung: opt((o, k) => { const q = k.skizze.winkel[0]!; return o.endsWith(` ${q.schenkel1}${q.scheitel}${q.schenkel2}`) && skizzenWinkel(k, q) < 180; }),
    'bezeichnung-ueberstumpf': opt((o, k) => { const q = k.skizze.winkel[0]!; return o.endsWith(` ${q.schenkel1}${q.scheitel}${q.schenkel2}`) && skizzenWinkel(k, q) > 180; }),
  },
  'M05-WIN-02': {
    nebenwinkel: GEMESSEN, scheitelwinkel: GEMESSEN, 'drei-geraden': GEMESSEN, 'drei-geraden-scheitel': GEMESSEN,
    'bedingung-summe': (k) => k.r(/(?:Berechne) [αγ]\./.test(k.p) ? 'a/2' : '180-a/2'), 'bedingung-unterschied': (k) => k.r(/Berechne [βδ]\./.test(k.p) ? '90+a/2' : '90-a/2'),
    'bedingung-vielfaches': (k) => { const f = wortZahl(k.m(/ist (\S+) so groß/)[0]!); return br(/Berechne [βδ]\./.test(k.p) ? 180 * f : 180, f + 1); },
  },
  'M05-KOS-01': {
    'punkt-waehlen': opt((o, k) => { const q = pkt(k.skizze, o); const [x, y] = paareAus(k.p)[0]!; return nah(q[0], num(x)) && nah(q[1], num(y)); }),
    'koordinate-ablesen': (k) => br(pkt(k.skizze, 'P')[/die x-/.test(k.p) ? 0 : 1]), 'koordinaten-waehlen': opt((o, k) => { const q = pkt(k.skizze, 'Q'); const [x, y] = paar(o); return nah(q[0], num(x)) && nah(q[1], num(y)); }),
    quadrant: opt((o, k) => { const [x, y] = paar(k.f).map(num) as [number, number]; return o === `im ${x > 0 ? (y > 0 ? 'I' : 'IV') : y > 0 ? 'II' : 'III'}. Quadranten` && x !== 0 && y !== 0; }),
    verschieben: (k) => { const [x, y] = paar(k.f); const n = zahlenAus(k.p)[0]!; return /rechts/.test(k.p) ? plus(x, n) : /links/.test(k.p) ? minus(x, n) : /nach oben/.test(k.p) ? plus(y, n) : minus(y, n); },
    'rechteck-ergaenzen': viertePunkt,
  },
  'M05-GW-01': {
    fachbegriff: opt((o, k) => { const op = /\+/.test(k.f) ? 0 : /-/.test(k.f) ? 1 : /\\cdot/.test(k.f) ? 2 : 3; const zahl = /Zahl (\d+)/.exec(k.p)?.[1]; if (!zahl) return o === ['Summe', 'Differenz', 'Produkt', 'Quotient'][op]; const erst = k.f.trim().startsWith(zahl); return o === (erst ? ['1. Summand', 'Minuend', '1. Faktor', 'Dividend'] : ['2. Summand', 'Subtrahend', '2. Faktor', 'Divisor'])[op] || o === [erst ? 'Summand' : 'Summand', '', 'Faktor', ''][op]; }),
    zugehoerigkeit: opt((o) => { const m = /(-?\d+)\s*\\(in|notin)\s*\\mathbb\{([NZ])\}(_0)?/.exec(o)!; const x = Number(m[1]); const drin = m[3] === 'Z' || x > 0 || (x === 0 && !!m[4]); return drin === (m[2] === 'in'); }),
    'term-aus-worten': (k) => k.r(/^Addiere/.test(k.p) ? 'a+b*c' : /^Dividiere die Differenz/.test(k.p) ? '(a-b)/c' : 'fehlt'),
    vergleichszeichen: opt((o, k) => { const [l, r] = k.f.replace(/\\;/g, '').split('\\square').map((x) => wert(x)) as [W, W]; return o === (gleich(l, r) ? '=' : kleiner(l, r) ? '<' : '>'); }),
    'worte-verschachtelt': (k) => k.r(/^Multipliziere die Summe .* mit der Differenz/.test(k.p) ? '(a+b)*(c-d)' : 'fehlt'),
    'fehlender-teil': (k) => k.r(/^Der Divisor/.test(k.p) ? 'a*b' : /^Der Minuend/.test(k.p) ? 'a-b' : 'a+b'),
    'menge-zaehlen': (k) => { const m = /(-?\d+)\s*(<|\\leq?)\s*x\s*(<|\\leq?)\s*(-?\d+)/.exec(k.f)!; return br(bis(-300, 300).filter((x) => (m[2] === '<' ? Number(m[1]) < x : Number(m[1]) <= x) && (m[3] === '<' ? x < Number(m[4]) : x <= Number(m[4]))).length); },
  },
  'M05-GW-02': {
    quadratzahl: TERM, potenzwert: TERM, 'klammer-quadrat': TERM, 'eckige-klammer': TERM, 'potenz-vor-punkt': TERM, 'quadratzahl-umkehr': (k) => br(bis(0, 100).find((x) => x * x === k.n.at(-1))!),
    'potenz-schreiben': (k) => { const f = k.f.split('\\cdot').map((x) => wert(x)); if (!f.every((x) => gleich(x, f[0]!))) throw new Error('verschiedene Faktoren'); return [f[0]!, br(f.length)]; },
    'potenz-benennen': opt((o, k) => { const [, b, e] = /(\d+)\^\{(\d+)\}/.exec(k.f)!; const m = /^(\d+) ist (?:der |die )(Exponent|Basis)/.exec(o); if (m) return m[1] === (m[2] === 'Basis' ? b : e); const q = /Produkt aus (\d+) gleichen Faktoren/.exec(o); if (q) return q[1] === e; return gleich(wert(/bedeutet (.+?)\.$/.exec(o)![1]!), wert(k.f)); }),
  },
  'M05-GW-03': {
    ...Object.fromEntries(['tausender', 'zehner-hunderter', 'uebertrag', 'grosse-stelle'].map((v) => [v, (k: K) => runde(k.z.at(-1)!, stufe(k))])),
    ueberschlag: (k) => { const s = stufe(k); return wert(k.f.replace(/\d+/g, (x) => wText(runde(wert(x), s)))); },
    'kleinste-groesste-zahl': (k) => { const s = stufe(k); const z = num(k.z.at(-1)!); const alle = bis(z - 10 ** s, z + 10 ** s).filter((x) => x >= 0 && num(runde(br(x), s)) === z); return br(/kleinste/.test(k.p) ? alle[0]! : alle.at(-1)!); },
  },
  'M05-GW-04': {
    'teilbar-waehlen': opt((o, k) => num(wert(o)) % k.n[0]! === 0), 'primzahl-waehlen': opt((o) => istPrim(Number(o))), 'teiler-aussage': opt(teilerAussage),
    'ziffer-ergaenzen': (k) => { const z = teilerZiffern(k); return br(/größte/.test(k.p) ? z.at(-1)! : z[0]!); }, 'zwei-bedingungen': (k) => br(teilerZiffern(k)[0]!),
    'naechste-primzahl': (k) => { let x = k.n[0]! + 1; while (!istPrim(x)) x++; return br(x); }, 'primzahlen-zaehlen': (k) => br(bis(k.n[0]! + 1, k.n[1]! - 1).filter(istPrim).length),
  },
  'M05-GW-05': {
    'produkt-geschickt': TERM, 'summe-geschickt': TERM, 'gemeinsamer-divisor': TERM, 'faktor-ausklammern': TERM, 'drei-produkte': TERM, 'rechnen-mit-null': opt((o) => versuch(o) === null), 'dividend-zerlegen': DISTRIBUTIV, 'produkt-zerlegen': DISTRIBUTIV,
  },
  'M05-GW-06': {
    'punkt-ablesen': (k) => strichWert(k, 'P'), betrag: TERM, gegenzahl: '-a', ordnen: ordne, 'zahlen-mit-betrag': (k) => bis(-500, 500).filter((x) => Math.abs(x) === k.n[0]).map((x) => br(x)),
    'zwei-punkte-ablesen': (k) => [strichWert(k, 'A'), strichWert(k, 'B')], 'betrag-einer-summe': TERM, mitte: '(a+b)/2', 'mit-betraegen-rechnen': TERM,
  },
  'M05-GW-07': {
    'vorzeichen-oder-rechenzeichen': opt((o, k) => { const [a, b] = [...k.f.matchAll(/-/g)].map((m) => /[\d)]\s*$/.test(k.f.slice(0, m.index))) as [boolean, boolean]; if (/Beide/.test(o)) return a === b && a === /Rechenzeichen/.test(o); return a !== b && a === /erste Minuszeichen ist ein Rechenzeichen/.test(o); }),
    'klammer-aufloesen': optTerm, 'summe-vereinfachen': optTerm, 'vereinfachen-und-rechnen': TERM, 'eckige-klammer': TERM, 'vier-glieder': TERM,
  },
  'M05-GW-08': {
    'gegenstand-zuordnen': opt((_, k, f) => koerperDerFigur(f) === GEGENSTAND.find(([re]) => re.test(k.p))![1]), 'koerper-benennen': opt((o, k) => KNAME[o] === koerperDerFigur(k.t.figure)),
    'ecken-kanten-flaechen': (k) => { const q = KOERPER[koerperDerFigur(k.t.figure)]!; return br(/Ecken/.test(k.p) ? q.e : /Kanten/.test(k.p) ? q.k : q.f); }, 'tiefe-im-schraegbild': 'c/2',
    steckbrief: opt((o, k) => o === steckbrief(k)), 'schraegbild-auswaehlen': opt((_, k, f) => Object.values(schraegbild(f, masse(k))).every(Boolean)),
    'fehler-im-schraegbild': opt((o, k) => { const s = schraegbild(k.t.figure, masse(k)); return /Höhe/.test(o) ? !s.hoehe : /Diagonal|diagonal/.test(o) ? !s.richtung : /Hälfte/.test(o) ? !s.laenge : s.hoehe && s.richtung && s.laenge; }),
  },
  'M05-GW-13': Object.fromEntries(['benachbarte-einheiten', 'einheit-uebersprungen', 'in-kleinere-einheit', 'gemischt-addieren', 'in-dezimalzahl'].map((v) => [v, (k: K) => durch(wert(k.f.replace(/\\text\{a\}/g, '\\text{Ar}')), einheit(k.m(/(?:Ergebnis|Dezimalzahl) in (\S+?)(?: an)?\.$/)[0]!.replace(/^a$/, 'Ar')))])),
  'M05-GW-09': {
    ...Object.fromEntries(['dezi-und-zentiliter', 'jahre-und-tage', 'dezimal-hohlmasse', 'hohlmasse-gemischt'].map((v) => [v, (k: K) => durch(wert(k.f.replace(/\\text\{a\}/g, '\\text{Jahr}')), einheit(k.m(/Ergebnis in (\S+) an/)[0]!.replace(/^a$/, 'Jahr')))])),
    'jahre-tage-gemischt': '365*a+b', 'hohlmasse-ordnen': opt((o, k) => (/größte/.test(k.p) ? 1 : -1) * num(groesseVon(o)) === Math.max(...k.t.choices!.map((c) => (/größte/.test(k.p) ? 1 : -1) * num(groesseVon(c.text))))),
    'tage-in-jahre-und-tage': (k) => br(k.n[0]! % 365), 'becher-fuellen': (k) => br(Math.floor(num(k.r('A/B')) + 1e-9)),
  },
  'M05-GW-10': {
    'groesse-schaetzen': (k) => SCHAETZ.find(([re]) => re.test(k.p))![1],
    'mit-vergleichsgroesse': (k) => k.n[0]! * ([[/Milch/, 1060], [/Wasserkästen/, 34], [/Stockwerken/, 3], [/Kilometer/, 12], [/Autos/, 4.5]] as [RegExp, number][]).find(([re]) => re.test(k.p))![1],
    'anzahl-schaetzen': (k) => (/Schritte/.test(k.p) ? 1400 * k.n[0]! : /Atemzüge/.test(k.p) ? 900 * k.n[0]! : /Stau/.test(k.p) ? 160 * k.n[0]! : 0.9 * k.n[0]! * k.n[1]!),
  },
  'M05-GW-11': {
    'punkt-eintragen': (k) => ({ menge: paareAus(k.f).map(([x, y]) => [num(x), num(y)] as P) }), 'strecke-eintragen': (k) => ({ menge: paareAus(k.f).map(([x, y]) => [num(x), num(y)] as P) }),
    'lage-erkennen': opt((o, k) => lageAussage(o, k) && !(/nparallel/.test(o) && lage(k, 'g', 'h') === 'senkrecht' && k.t.choices!.some((c) => /perp/.test(c.formula ?? '')))),
    'schnittpunkt-notieren': opt((o, k) => { const [x, y] = paar(o); const q: P = [num(x), num(y)]; return nah(abstandGerade(q, linie(k, 'g')), 0) && nah(abstandGerade(q, linie(k, 'h')), 0); }), 'parallelogramm-ergaenzen': viertePunkt, 'rechteck-ergaenzen': viertePunkt,
  },
  'M05-GW-12': {
    'werte-in-tabelle': (k) => { const e = k.t.eingabe; if (e?.art !== 'felder') throw new Error('Felder'); const v = balkenWerte(k.t.figure); return e.zeilen.map((z) => br(v[(z[0] as { text: string }).text.replace(':', '')]!)); },
    'diagramm-zur-tabelle': opt((_, k, f) => { const v = balkenWerte(f); return k.tabelle.zeilen.every(([a, b]) => v[a!] === Number(b)); }),
    'fehlenden-wert-ergaenzen': (k) => { const d = k.diagramm; const name = k.m(/für „(.+?)“/)[0]!; return minus(k.z[0]!, summeVon(d.werte.filter((_, i) => d.kategorien[i] !== name).map((x) => br(x)))); },
    'diagramm-zum-text': opt((_, k, f) => { const v = balkenWerte(f); return k.p.split('. ').slice(0, 2).every((s) => { const [a, b] = [...s.matchAll(/„(.+?)“/g)].map((m) => v[m[1]!]!) as [number, number]; const m = /um (\d+) (größer|kleiner)/.exec(s); return m ? a - b === Number(m[1]) * (m[2] === 'größer' ? 1 : -1) : a === (/halb/.test(s) ? b / 2 : b * wortZahl(/ist (\S+) so groß/.exec(s)![1]!)); }); }),
    'fehler-im-diagramm': opt((o, k) => { const v = balkenWerte(k.t.figure); return v[o] !== Number(new RegExp(`${o} (\\d+)`).exec(k.p)![1]); }),
    'fehlenden-wert-aus-vergleich': (k) => { const v = balkenWerte(k.t.figure); const [, a, b] = [...k.p.matchAll(/„(.+?)“/g)].map((m) => v[m[1]!]!); if (!/ist so groß wie die Werte für „.+?“ und „.+?“ zusammen/.test(k.p)) throw new Error('Text'); return br(a! + b!); },
  },
  'M05-RUE-01': {
    ausgangszahl: LUECKE, 'faktor-oder-dividend': LUECKE, 'aenderung-gesucht': (k) => { const [a, b] = k.z as [W, W]; return /gesunken/.test(k.p) ? minus(a, b) : minus(b, a); },
    ausgangszustand: (k) => { const [a, b] = k.n as [number, number]; return br(/nach unten|gesunken/.test(k.p) ? b + a : b - a); },
    rueckwaertskette: (k) => { const [a, b, c, d] = k.n as [number, number, number, number]; return br(bis(-500, 500).find((x) => (x * a + (/subtrahiere/.test(k.p) ? -b : b)) / c === d)!); },
    'kontostand-am-anfang': (k) => k.r('d+b*c-a'),
  },
  'M05-ALT-01': {
    'dauer-am-fahrplan': (k) => { const [a, b] = uhren(k.p) as [number, number]; return br((b - a + 1440) % 1440); },
    'ankunft-nach-mitternacht': (k) => { const m = (uhren(k.p)[0]! + num(plus(k.g[0]!, k.g[1]!)) / num(einheit('min'))) % 1440; return [br(Math.floor(Math.round(m) / 60)), br(Math.round(m) % 60)]; },
    'spaetestens-losgehen': (k) => { const m = uhren(k.p)[0]! - Math.round(num(summeVon(k.g)) / num(einheit('min'))); return [br(Math.floor(m / 60)), br(m % 60)]; },
  },
};


const KONSTR: [RegExp, string][] = [[/Mittelsenkrechte/, 'mittelsenkrechte'], [/Winkelhalbierende/, 'winkelhalbierende'], [/Lot/, 'lot'], [/Senkrechte/, 'senkrechte']];
const konstrName = (s: string): string => KONSTR.find(([re]) => re.test(s))![1];
/** Reihenfolge der Konstruktionsschritte nach ihrem Inhalt. */
const RANG: [RegExp, number][] = [
  [/^Zeichne um (?:den Scheitel [A-Z] )?.*(?:beide Schenkel|die Gerade g|der g auf beiden|halbe (?:Länge|Streckenlänge))/, 1], [/^Markiere die Schnittpunkte X und Y/, 2], [/demselben Radius/, 2],
  [/^Zeichne um [A-Z] und um [A-Z] Kreisbögen/, 3], [/^(?:Markiere die beiden|Bezeichne)/, 4], [/^Zeichne die (?:Halbg|G)erade/, 5],
];
const rang = (s: string): number => { const r = RANG.find(([re]) => re.test(s)); if (!r) throw new Error(`Schritt unbekannt: ${s}`); return r[1]; };
/** Mathematisch zulässige nächste Schritte je Konstruktion (jede Formulierung, die zur selben Linie führt). */
const NAECHSTER: Record<string, [RegExp, RegExp][]> = {
  mittelsenkrechte: [[/halbe Länge/, /um B einen Kreisbogen mit demselben/], [/demselben Radius/, /Markiere die beiden Schnittpunkte/], [/Markiere die beiden/, /Gerade durch die beiden Schnittpunkte/]],
  winkelhalbierende: [[/beide Schenkel schneidet/, /Markiere die Schnittpunkte X und Y/], [/Markiere die Schnittpunkte X/, /um X und um Y Kreisbögen mit gleichem(?: Radius, die sich im Inneren|, größerem Radius, die sich schneiden)/], [/um X und um Y/, /Halbgerade von S/]],
  lot: [[/die Gerade g in zwei Punkten/, /um X und um Y Kreisbögen mit gleichem(?: Radius, die sich auf der anderen Seite|, größerem Radius, die sich schneiden)/], [/um X und um Y/, /Gerade durch P/]],
  senkrechte: [[/auf beiden Seiten von P/, /um X und um Y Kreisbögen mit gleichem(?: Radius, die sich auf der anderen Seite|, größerem Radius, die sich schneiden)/], [/um X und um Y/, /Gerade durch P/]],
};
const KON_WAHR = /^(?:Das Lot von P auf g steht senkrecht|Die Mittelsenkrechte einer Strecke ist eine Symmetrieachse|Die Mittelsenkrechte einer Strecke steht senkrecht|Die Winkelhalbierende eines Winkels ist eine Symmetrieachse|Die Winkelhalbierende teilt einen Winkel in zwei gleich|Jeder Punkt der Mittelsenkrechten einer Strecke hat von den beiden|Jeder Punkt der Winkelhalbierenden hat von den beiden)/;
const KON_FALSCH = /^(?:Beim Lotfällen sticht|Das Lot von P auf g ist parallel|Die Mittelsenkrechte einer Strecke ist parallel|Die Winkelhalbierende teilt jeden Winkel in einen spitzen|Für die Mittelsenkrechte darf|Jeder Punkt der Mittelsenkrechten einer Strecke liegt|Jeder Punkt der Winkelhalbierenden hat vom Scheitel)/;
const SPIEGEL_WAHR = /^(?:Das Bild einer Geraden ist wieder|Das Bild eines Kreises|Der Umlaufsinn der Bildfigur ist dem der Originalfigur entgegen|Die Verbindungsstrecke von Punkt und Bildpunkt steht senkrecht|Ein Winkel und sein Bildwinkel sind gleich|Eine Strecke und ihre Bildstrecke sind gleich|Jede Gerade, die senkrecht|Jeder Punkt der Spiegelachse ist|Originalfigur und Bildfigur haben den gleichen Flächen|Originalfigur und Bildfigur sind deckungs|Spiegelt man die Bildfigur|Zueinander parallele)/;
const SPIEGEL_FALSCH = /^(?:Das Bild einer Geraden ist immer|Die Bildfigur ist größer|Die Verbindungsstrecke von Punkt und Bildpunkt verläuft|Ein Punkt auf der Spiegelachse wird|Ein Punkt und sein Bildpunkt haben|Ein Winkel und sein Bildwinkel ergänzen|Eine Strecke und ihre Bildstrecke sind verschieden|Originalfigur und Bildfigur haben den gleichen Umlauf)/;
const FIGUR_VERTRETER: Record<string, P[]> = {
  'gleichseitiges Dreieck': [[0, 0], [2, 0], [1, Math.sqrt(3)]], 'Dreieck mit drei verschieden langen Seiten': [[0, 0], [7, 0], [1, 3]], 'gleichschenkliges Dreieck, das nicht gleichseitig ist': [[0, 0], [2, 0], [1, 4]],
  Quadrat: VERTRETER['Quadrat']![0]!, 'Raute, die kein Quadrat ist': VERTRETER['Raute']![0]!, 'Rechteck, das kein Quadrat ist': VERTRETER['Rechteck']![0]!, 'Drachenviereck, das keine Raute ist': VERTRETER['Drachenviereck']![0]!,
  'gleichschenkliges Trapez, das kein Rechteck ist': VERTRETER['gleichschenkliges Trapez']![0]!, 'Parallelogramm, das weder Rechteck noch Raute ist': VERTRETER['Parallelogramm']![0]!,
};
const achsenVon = (o: string): number => achsenZahl(FIGUR_VERTRETER[o] ?? VERTRETER[o]![0]!);
/** Lage der Achsen: [Diagonalen, Mittellinien], die Symmetrieachsen sind. */
const achsenLage = (p: readonly P[]): [number, number] => {
  const s = (a: P, b: P): boolean => p.every((q) => p.some((r) => gleicherPunkt(spiegle(q, [a, b]), r)));
  const m = (i: number): P => [(p[i]![0] + p[(i + 1) % 4]![0]) / 2, (p[i]![1] + p[(i + 1) % 4]![1]) / 2];
  return [[0, 1].filter((i) => s(p[i]!, p[i + 2]!)).length, [0, 1].filter((i) => s(m(i), m(i + 2))).length];
};
const BILDPUNKTE = (...n: string[]): Regel => (k) => ({ menge: n.map((x) => spiegle(pkt(k.skizze, x), linie(k, 'a'))) });
const KOORD: Regel = (k) => { const [q, i] = [pkt(k.skizze, 'P'), /die x-Koordinate/.test(k.p) ? 0 : 1]; const a: [P, P] = /an der x-Achse/.test(k.p) ? [[0, 0], [1, 0]] : /an der y-Achse/.test(k.p) ? [[0, 0], [0, 1]] : linie(k, 'a'); if (/I\. und III/.test(k.p) && !/II\. und IV/.test(k.p) && !nah(a[0][0], a[0][1])) throw new Error('Achse falsch'); if (/II\. und IV/.test(k.p) && !nah(a[0][0], -a[0][1])) throw new Error('Achse falsch'); return glatt(spiegle(q, a)[i]!); };
const termRechts = (f: string): string => f.split(/, *\\quad|\\quad/)[0]!.replace(/^.*?=/, '');
const TX: Regel = (k) => wert(termRechts(k.f), { x: xWert(k.p) });
/** Tabelle „x | y“ einer direkten Proportionalität ergänzen; prüft die übrigen Zeilen mit. */
const ergaenze = (p: readonly (readonly [W | null, W | null])[]): W => {
  const voll = p.filter(([a, b]) => a !== null && b !== null) as [W, W][];
  const q = durch(voll[0]![1], voll[0]![0]);
  if (!voll.every(([a, b]) => gleich(mal(a, q), b))) throw new Error('Tabelle nicht quotientengleich');
  const [x, y] = p.find(([a, b]) => a === null || b === null)!;
  return y === null ? mal(x!, q) : durch(y, q);
};
const ohneEinheit = (s: string): W => zahlenAus(s)[0]!;
const zuordnung = (k: K): [W, W][] => k.tabelle.zeilen.map((z) => [ohneEinheit(z[0]!), ohneEinheit(z[1]!)]);
const prozentAufgabe: Regel = (k) => { // Rolle jeder Zahl nur aus dem Text; Prozentzahl steht vor „%“.
  const g = k.g;
  const prozent = /(\d+(?:,\d+)?)\s?%/.exec(k.p);
  if (!prozent) { // Anteil gesucht
    const [a, b] = g.length === 2 ? (g as [W, W]) : (k.z as [W, W]);
    const q = mal(durch(b, a), br(100)); return /Preiserhöhung|Preissteigerung/.test(k.p) ? minus(q, br(100)) : q;
  }
  const p = wert(prozent[1]!);
  const andere = k.z.filter((x) => !gleich(x, p));
  const roh = andere.length ? andere[0]! : p;
  const x = /\d\shℓ/.test(k.p) ? durch(mal(roh, einheit('hℓ')), k.u) : roh;
  if (/[Dd]as sind|Sie stellen/.test(k.p)) return durch(mal(x, br(100)), p); // Grundwert gesucht
  const pw = durch(mal(x, p), br(100));
  if (/(?:beträgt|kostet) (?:der neue Preis|.* jetzt)|neue Preis/.test(k.p)) return /gesenkt|reduziert/.test(k.p) ? minus(x, pw) : plus(x, pw);
  return pw;
};
const vergleich: Regel = opt((o, k) => { const [l, r] = k.f.replace(/\\;/g, '').split('\\square').map((x) => wert(x)) as [W, W]; return o === (gleich(l, r) ? '=' : kleiner(l, r) ? '<' : '>'); });
const nenner = (o: string): bigint => { const v = wert(o); if (typeof v === 'number') throw new Error('kein Bruch'); return v.d; };
const endlich = (o: string): boolean => { let d = nenner(o); while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n; };
const STELLE: Record<string, number> = { Zehner: 1, Einer: 0, Zehntel: -1, Hundertstel: -2, Tausendstel: -3, Zehntausendstel: -4 };
const KURZ: Record<string, number> = { Z: 1, E: 0, z: -1, h: -2, t: -3, zt: -4 };
const ziffer = (x: W, s: number): number => { const y = mal(x, s >= 0 ? br(1n, 10n ** BigInt(s)) : br(10n ** BigInt(-s))) as { n: bigint; d: bigint }; return Number((y.n < 0n ? -y.n : y.n) / y.d % 10n); };
const STUFENWERT: Regel = (k) => [...k.f.matchAll(/(\d+)\s*(?:\\,)?\\text\{(zt|[ZEzht])\}/g)].reduce<W>((s, m) => plus(s, mal(br(BigInt(m[1]!)), KURZ[m[2]!]! >= 0 ? br(10n ** BigInt(KURZ[m[2]!]!)) : br(1n, 10n ** BigInt(-KURZ[m[2]!]!)))), br(0));
const stelleText = (k: K): number => STELLE[k.m(/[Aa]uf (Einer|Zehntel|Hundertstel|Tausendstel)/)[0]!]!;
const einheitZiel = (k: K): W => einheit(k.m(/Ergebnis in (\S+?) an/)[0]!);
const UMWANDELN: Regel = (k) => durch(wert(k.f), einheitZiel(k));
const kanten = (k: K): W[] => { const f = k.t.figure; if (f?.kind !== 'schraegbild') throw new Error('kein Schrägbild'); const v = f.kanten.map((x) => mal(rat(x.wert), einheit(x.einheit))); return f.koerper === 'wuerfel' ? [v[0]!, v[0]!, v[0]!] : v; };
const rat = (q: { n: number; d: number }): W => br(q.n, q.d);
const oberflaeche = ([a, b, c]: W[]): W => mal(br(2), summeVon([mal(a!, b!), mal(b!, c!), mal(a!, c!)]));
/** Netz: Summe der sechs Teilflächen aus den Eckpunkten, dazu die Kanten aus der Formel. */
const NETZ: Regel = (k) => { const g = k.g; const o = oberflaeche(g.length === 1 ? [g[0]!, g[0]!, g[0]!] : g); const f = k.eben; if (f.flaechen.filter((x) => x.rolle === 'teil').length !== 6) throw new Error('Netz ohne sechs Flächen'); return durch(o, k.u); };
/** Beide Teilquader aus den Beschriftungen des zusammengesetzten Körpers: unten a × t × h1, oben b × t × h2. */
const stufenkoerper = (k: K): { a: W; h1: W; b: W; h2: W; t: W } => { const m = (von: string, nach: string): W => zahlenAus(k.skizze.streckenText.find((s) => s.von === von && s.bis === nach)!.text)[0]!; return { a: m('P1', 'P2'), h1: m('P2h', 'P3h'), b: m('P5h', 'P6h'), h2: m('P4h', 'P5h'), t: m('P2', 'P2h') }; };
const POLY: Regel = (k) => glatt(Math.abs(flaeche(k.skizze.polygone[0]!.punkte.map((n) => pkt(k.skizze, n)))));
const beschriftung = (k: K, zeichen: string): W => zahlenAus(k.skizze.streckenText.find((s) => s.text.startsWith(`${zeichen} =`))!.text)[0]!;
/** Zählt die verschiedenen Stäbchen je Teilfigur der gezeichneten Folge; liefert Anfangswert und Zuwachs. */
const folge = (k: K): { erste: number; plus: number } => {
  const s = k.skizze;
  // „Platten“ zählt die Vielecke, „Stäbchen“ die Strecken (gemeinsame nur einmal).
  const platten = /Platten/.test(k.p);
  if (platten === /Stäbchen/.test(k.p)) throw new Error('Platten oder Stäbchen?');
  const gruppen: Set<string>[] = [];
  let ende = -1;
  for (const v of s.polygone) {
    const ps = v.punkte.map((n) => pkt(s, n));
    if (Math.min(...ps.map((q) => q[0])) > ende + 0.1) gruppen.push(new Set());
    ende = Math.max(ende, ...ps.map((q) => q[0]));
    if (platten) gruppen.at(-1)!.add(ps.map((r) => r.map((c) => c.toFixed(3)).join('/')).sort().join('-'));
    else ps.forEach((q, i) => gruppen.at(-1)!.add([q, ps[(i + 1) % ps.length]!].map((r) => r.map((c) => c.toFixed(3)).join('/')).sort().join('-')));
  }
  const n = gruppen.map((g) => g.size);
  if (n.length !== 3 || n[2]! - n[1]! !== n[1]! - n[0]!) throw new Error(`Folge ${n.join()}`);
  return { erste: n[0]!, plus: n[1]! - n[0]! };
};
const hell = (g: number): number => { const [b, h] = [g + 2, 3]; return b * h - g; };
const T12 = (k: K): [string, string] => { const m = k.f.split(/\\quad|,\\;|, *\\;/).filter((x) => /T_[12]/.test(x)).map((x) => x.replace(/^.*?=/, '').replace(/,\s*$/, '')); return [m[0]!, m[1]!]; };
const grundmengeHat = (g: string, x: W): boolean => (/N/.test(g) || g === 'ℕ' ? ganz(x) && num(x) > 0 : /Z/.test(g) || g === 'ℤ' ? ganz(x) : true);
const LOESUNG: Regel = (k) => { const x = loeseLinear(k.f) as W; if (!erfuellt(k.f, { x })) throw new Error('Probe'); if (!grundmengeHat(k.m(/G\s=\s([ℕℤℚ])/)[0]!, x)) throw new Error('Lösung nicht in der Grundmenge'); return x; };
const MENGE_G: Regel = (k) => { const x = loeseLinear(k.f) as W; return grundmengeHat(k.m(/G\s=\s([ℕℤℚ])/)[0]!, x) ? x : null; };
/** Felder „… = @ · x ± @“: Koeffizient und Zahl über zwei Einsetzungen bestimmen. */
const LINEARFELDER = (term: (k: K) => string, potenz = 1): Regel => (k) => {
  const t = term(k);
  const [f0, f1] = [wert(t, { x: br(0) }), wert(t, { x: br(1) })];
  if (!gleichwertig(t, `${wText(minus(f1, f0))}\\cdot x^{${potenz}}+(${wText(f0)})`)) throw new Error('nicht linear');
  const zeile = felder(k)[0]!;
  const b = /x(?:\^\{2\})?\s*-\s*@/.test(zeile) ? mal(br(-1), f0) : f0;
  return (zeile.match(/@/g) ?? []).length === 1 ? [minus(f1, f0)] : [minus(f1, f0), b];
};
const LINEAR_ODER_QUADRAT = (k: K): Ergebnis => (LINEARFELDER((q) => q.f, /\^\{2\}|²/.test(felder(k).join()) ? 2 : 1) as (k: K) => Ergebnis)(k);
const zweiTerme = (k: K): [string, string] => k.f.split(/\\quad\s*\\text\{und\}\s*\\quad/) as [string, string];
const WERTETABELLE: Regel = (k) => { const t = termRechts(k.f); const g = menge(/G = (.*)$/.exec(k.f)![1]!)!; const z = felder(k).map((s) => wert(/T\((.+?)\)/.exec(s)![1]!)); if (!gleicheMenge(g, z)) throw new Error('Tabelle passt nicht zu G'); return z.map((x) => wert(t, { x })); };
const euroStueck = (z: readonly string[][], n: number): W => { const zeile = z.find(([a]) => { const m = zahlenAus(a!).map(num); return /ab/.test(a!) ? n >= m[0]! : n >= m[0]! && n <= m[1]!; })!; return groessenAus(zeile[1]!)[0]!; };
const FEH02: [RegExp, (g: W[]) => W][] = [
  [/Rechteck ist .* Umfang/, ([a, b]) => mal(br(2), plus(a!, b!))], [/Dreieck/, ([a, b]) => durch(mal(a!, b!), br(2))], [/Parallelogramm/, ([a, , h]) => mal(a!, h!)],
  [/Trapez/, ([a, c, h]) => durch(mal(plus(a!, c!), h!), br(2))], [/Quader/, (g) => oberflaeche(g)],
];
const FEHLER2: Regel = zeileOpt((k) => { const w0 = FEH02.find(([re]) => re.test(k.p))![1](k.g.slice(0, 3)); LOESUNG_RICHTIG(k, w0); return fehlerzeile([w0, ...rechenzeilen(k.f).map((z) => wert(z.replace(/^.*?=/, '')))]); });
/** Die Lösung rechnet richtig vor: Ihr letzter Term hat den Wert der Aufgabe. */
const LOESUNG_RICHTIG = (k: K, w0: W): void => { const l = k.t.solution.at(-1)!.formula!; if (!gleich(wert(l.replace(/^.*=/, '')), w0)) throw new Error(`Lösung endet falsch: ${l}`); };
const FEHLER1: Regel = zeileOpt((k) => { const z = rechenzeilen(k.f).map((x) => wert(x.replace(/^=/, ''))); LOESUNG_RICHTIG(k, z[0]!); return fehlerzeile(z); });
const NEHMEN = (v: string[], r: Regel): Record<string, Regel> => Object.fromEntries(v.map((x) => [x, r]));
/** Dreieck, Parallelogramm … : Formel aus dem Text und Koordinaten der Skizze müssen übereinstimmen. */
const BRUCHOHNE: Regel = (k) => summeVon([...k.f.matchAll(/\\tfrac\{\d+\}\{\d+\}/g)].map((m) => wert(m[0])));

const NETZ_TEXT = (): Regel => (k) => { const g = k.g; return durch(oberflaeche(g.length === 1 ? [g[0]!, g[0]!, g[0]!] : g), k.u); };
const zahlB = (x: number): W => glatt(x);
/** Verhältnisgleichung: x aus zwei Brüchen, Probe durch Einsetzen. */
const kehrwertX = (): Regel => (k) => { const kandidat = [...k.f.matchAll(/\\tfrac\{([^{}]+)\}\{([^{}]+)\}/g)].map((m) => [m[1]!, m[2]!]) as [[string, string], [string, string]]; const i = kandidat.findIndex((p) => p.includes('x')); const [f, u] = [kandidat[i]!, kandidat[1 - i]!]; const v = durch(wert(u[0]), wert(u[1])); const x = f[0] === 'x' ? mal(v, wert(f[1])) : durch(wert(f[0]), v); if (!erfuellt(k.f, { x })) throw new Error('Probe'); return x; };
const BRUCHWORT = (s: string): number => { const x = /ist ein (\S+?)(?:tel|el) /.exec(s)![1]!.toLowerCase(); return x === 'zwölf' ? 12 : wortZahl(x === 'ach' ? 'acht' : x); };
const STEIGUNGEN = (f: TaskFigure | undefined): number[] => { if (f?.kind !== 'geo-skizze') throw new Error('Skizze'); return f.linien.filter((l) => l.stil === 'markiert').map((l) => { const [a, b] = [pkt(f, l.von), pkt(f, l.bis)]; return (b[1] - a[1]) / (b[0] - a[0]); }); };
/** Höhe am Anfang und am Ende des Graphen. */
const ENDEN = (f: TaskFigure | undefined): [number, number] => { if (f?.kind !== 'geo-skizze') throw new Error('Skizze'); const l = f.linien.filter((x) => x.stil === 'markiert'); return [pkt(f, l[0]!.von)[1], pkt(f, l.at(-1)!.bis)[1]]; };
/** Vorgang im Text: Vorzeichen der Änderung je Abschnitt; Vergleich der Steigungen; leer oder am Boden zu Beginn und am Ende. */
const VERLAUF: [RegExp, { vz: string; passt?: (s: number[]) => boolean; beginnNull?: boolean; endeNull?: boolean }][] = [
  [/vollen .*läuft das Wasser gleichmäßig ab/, { vz: '-1', beginnNull: false }], [/^Eine Kerze brennt gleichmäßig ganz ab/, { vz: '-1', beginnNull: false, endeNull: true }],
  [/wird gleichmäßig mit Wasser gefüllt/, { vz: '1' }], [/^Eine Drohne startet am Boden und steigt immer gleich schnell/, { vz: '1', beginnNull: true }],
  [/Zwischendurch wird das Wasser eine Zeit lang abgestellt/, { vz: '1,0,1' }], [/^Ein Aufzug .*nach oben, hält eine Zeit lang an und fährt dann weiter nach oben/, { vz: '1,0,1' }],
  [/Eine Zeit lang bleibt das Wasser stehen, dann läuft es ab/, { vz: '1,0,-1' }], [/^Ein Heißluftballon steigt vom Boden auf, bleibt eine Zeit lang gleich hoch und sinkt dann wieder bis zum Boden/, { vz: '1,0,-1', beginnNull: true, endeNull: true }],
  [/zuerst mit einem dünnen und dann mit einem kräftigen/, { vz: '1,1', passt: (s) => s[0]! < s[1]! }], [/zuerst mit einem kräftigen und dann mit einem dünnen/, { vz: '1,1', passt: (s) => s[0]! > s[1]! }],
];
const verlaufPasst = (text: string, f: TaskFigure | undefined): boolean => {
  const v = VERLAUF.filter(([re]) => re.test(text));
  if (v.length !== 1) throw new Error(`Vorgang: ${v.length} Treffer`);
  const { vz, passt, beginnNull, endeNull } = v[0]![1];
  const s = STEIGUNGEN(f);
  const [a, b] = ENDEN(f);
  return s.map((x) => Math.sign(x)).join() === vz && (passt?.(s) ?? true) && (beginnNull === undefined || beginnNull === nah(a, 0)) && (endeNull === undefined || endeNull === nah(b, 0));
};
/** Je breiter das Gefäß, desto langsamer steigt das Wasser: Steigungen und Breiten (von unten nach oben) laufen gegensinnig. */
const gefaessPasst = (text: string, f: TaskFigure | undefined): boolean => {
  const eine = (re: RegExp): number => { const m = re.exec(text); if (!m) throw new Error(`Gefäß unbekannt: ${text}`); return m[1] === 'breit' ? 2 : 1; };
  const breiten = /überall gleich breit/.test(text) ? [1] : /unten und oben/.test(text) ? [eine(/unten und oben (breit|schmal)/), eine(/in der Mitte (breit|schmal)/), eine(/unten und oben (breit|schmal)/)] : [eine(/unten (breit|schmal)/), eine(/oben (breit|schmal)/)];
  if (breiten.slice(1).some((x, i) => x === breiten[i])) throw new Error(`Gefäß widersprüchlich: ${text}`);
  const s = STEIGUNGEN(f);
  return s.length === breiten.length && s.every((x) => x > 0) && s.slice(1).every((x, i) => Math.sign(x - s[i]!) === Math.sign(breiten[i]! - breiten[i + 1]!));
};
/** Lage der gesuchten Linie nach den Eigenschaften im Text. */
const LINIE: [RegExp, string][] = [
  [/(?:zwei Häusern A und B|beiden Fahnen|beiden Dörfern) gleich weit entfernt/, 'auf der Mittelsenkrechten zur Strecke [AB]'],
  [/Punkt P eines geraden Zauns g .*im rechten Winkel|Punkt P einer geraden Leiste g .*rechte Winkel/, 'auf der Senkrechten zu g im Punkt P'],
  [/kürzesten? Weg zu(?:m geraden Ufer| einer geraden Straße) g/, 'auf dem Lot von P auf g'],
  [/zwei Wänden, die in einer Ecke zusammentreffen, gleich weit/, 'auf der Winkelhalbierenden des Winkels zwischen den Wänden'], [/von beiden Wegen gleich weit/, 'auf der Winkelhalbierenden des Winkels zwischen den Wegen'],
  [/beiden Kanten an dieser Ecke genau aufeinanderliegen/, 'auf der Winkelhalbierenden des Winkels zwischen den Kanten'],
];
/** Kleinste passende Grundmenge: Können Bruchteile vorkommen? Können negative Werte vorkommen? */
const grundmengeZu = (text: string): string => {
  if (/Zehntel|Hundertstel|Centbeträge/.test(text)) return 'Q';
  if (/negativ|geschossene Tore minus Gegentore/.test(text)) return 'Z';
  if (/^x ist die Anzahl .*mindestens ein/.test(text)) return 'N';
  throw new Error('Grundmenge nicht beurteilt');
};
const QUER = (k: K): [W, W][] => k.tabelle.spalten.slice(1).map((x, i) => [ohneEinheit(x), ohneEinheit(k.tabelle.zeilen[0]![i + 1]!)]);

const REGELN6: Regeln = {
  'M06-FRAC-01': {
    kuerzen: (k) => wert(k.f.split('=')[0]!), 'erweitern-faktor': (k) => { if (k.t.targetDenominator !== num(wert(/\{(\d+)\}\s*\\;/.exec(k.f)![1]!)) * k.n[0]!) throw new Error('Zielnenner'); return wert(k.f.split('\\;')[0]!); },
    'erweitern-zielnenner': (k) => { if (k.t.targetDenominator !== k.n[0]!) throw new Error('Zielnenner'); return wert(k.f.split('=')[0]!); },
    'bruchteil-kuerzen': (k) => { const f = k.t.figure; if (f?.kind !== 'teilflaechen-raster') throw new Error('Raster'); return br(new Set(f.gefaerbt).size, f.zeilen * f.spalten); },
    'kuerzen-und-erweitern': (k) => { if (k.t.targetDenominator !== k.n[0]!) throw new Error('Zielnenner'); return wert(k.f.split('\\Rightarrow')[0]!); },
  },
  'M06-FRAC-02': { 'sachkontext-wanderung': BRUCHOHNE, '*': TERM },
  'M06-FRAC-03': { 'anteil-vom-anteil': (k) => { const m = [...k.f.matchAll(/\\tfrac\{\d+\}\{\d+\}/g)].map((x) => wert(x[0])); const t = [...k.p.matchAll(/(\d+)\/(\d+)/g)].map((x) => br(Number(x[1]), Number(x[2]))); if (!t.every((x, i) => gleich(x, m[i]!))) throw new Error('Text und Formel verschieden'); return mal(m[0]!, m[1]!); }, '*': TERM },
  'M06-GEO-01': {
    ...NEHMEN(['flaeche-rechtwinklig', 'flaeche-spitzwinklig', 'hoehe-ausserhalb', 'einheiten-umrechnung', 'sachaufgabe'], ['A*B/2/U', polyFlaeche]),
    'hoehe-gesucht': '2*A/B/U', 'grundseite-gesucht': '2*A/B/U', 'angaben-auswaehlen': [(k) => { // Zweite Formel: Heron
      const [a, b, c, h] = k.g.map((x) => num(durch(x, einheit('cm')))) as [number, number, number, number]; const s = (a + b + c) / 2; const f = Math.sqrt(s * (s - a) * (s - b) * (s - c)); if (!nah(f, (a * h) / 2)) throw new Error('Heron passt nicht zur Höhe'); return glatt(f); }, polyFlaeche],
  },
  'M06-GEO-02': { ...NEHMEN(['flaeche-a', 'flaeche-b', 'sachaufgabe', 'einheiten-umrechnung'], ['A*B/U', polyFlaeche]), 'seite-gesucht': 'A/B/U', 'hoehe-gesucht': 'A/B/U', zweitesPaar: 'A*C/B/U', 'zweites-paar': 'A*C/B/U', 'seiten-hoehen-auswahl': [(k) => { const h = /h_\{?([ab])/.exec(k.f)![1]!; const seite = groessenAus(klar(new RegExp(`(?<![_{])${h} = ([^,]+(?:\{,\\}[^,]+)?)`).exec(k.f)![1]!))[0]!; return durch(mal(seite, k.g[2]!), k.u); }, polyFlaeche] },
  'M06-GEO-03': {
    ...NEHMEN(['flaeche-trapez', 'flaeche-rechtwinklig', 'sachaufgabe', 'einheiten-umrechnung'], ['(A+B)*C/2/U', polyFlaeche]), 'seite-gesucht': '(2*A/B-C)/U', 'hoehe-gesucht': '2*A/(B+C)/U', 'umkehr-mit-einheiten': '2*A/(B+C)/U',
    'seite-aus-beziehung': [(k) => { const [a, x, y] = k.g as [W, W, W]; if (/halb so lang/.test(k.p)) return durch(mal(plus(a, durch(a, br(2))), mal(x, br(1, 2))), k.u); const c = /kürzer/.test(k.p) ? minus(a, x) : plus(a, x); return durch(mal(mal(plus(a, c), y), br(1, 2)), k.u); }, polyFlaeche],
  },
  'M06-GEO-04': { ...NEHMEN(['flaeche-raute', 'flaeche-drachenviereck', 'relevante-groessen', 'sachaufgabe', 'sachaufgabe-einheiten'], ['A*B/2/U', polyFlaeche]), 'diagonale-gesucht': '2*A/B/U', 'teilstrecken-raute': ['2*A*B/U', polyFlaeche], 'teilstrecken-drachenviereck': ['(A+B)*(C+D)/2/U', polyFlaeche] },
  'M06-GEO-05': { '*': polyFlaeche },
  'M06-GEO-06': { ...NEHMEN(['netz-wuerfel', 'quader-dezimal', 'netz-quader', 'quader-netz-einheiten'], NETZ), ...NEHMEN(['quader-schraegbild', 'wuerfel-schraegbild', 'wuerfel-umrechnung', 'karton-sachaufgabe'], [NETZ_TEXT(), (k) => durch(oberflaeche(kanten(k)), k.u)]) },
  'M06-ALG-01': {
    'term-zuordnung': opt((o, k) => { const n = k.z; const t = /^Addiere zum/.test(k.p) ? `${wText(n[0]!)}\\cdot x+${wText(n[1]!)}` : /^Subtrahiere vom/.test(k.p) ? `${wText(n[0]!)}\\cdot x-${wText(n[1]!)}` : /^Multipliziere die Summe aus x und/.test(k.p) ? `${wText(n[1]!)}\\cdot(x+${wText(n[0]!)})` : ''; return gleichwertig(o, t); }),
    ...NEHMEN(['termwert-ganzzahl', 'termwert-natuerlich', 'termwert-klammer', 'termwert-dezimal', 'termwert-mehrfach'], TX),
    'sachkontext-kino': 'a*c+b', 'sachkontext-schwimmbad': 'a*b+c', 'sachkontext-fahrrad': 'a*b+c',
    darstellungswechsel: (k) => { const [g, je] = k.z as [W, W]; let e: W | null = null; for (const [n, v] of k.tabelle.zeilen) { const s = plus(g, mal(je, ohneEinheit(n!))); if (v!.includes('?')) e = s; else if (!gleich(s, ohneEinheit(v!))) throw new Error('Tabelle passt nicht zum Text'); } return e; },
    wertetabelle: (k) => { const t = termRechts(k.f); let e: W | null = null; for (const [x, y] of k.paare) { const s = wert(t, { x: x! }); if (y === null) e = s; else if (!gleich(s, y)) throw new Error('Tabelle falsch'); } return e; },
    'geometrie-zusammenhang': (k) => { const [d, b, x] = k.z as [W, W, W]; return mal(br(2), plus(plus(x, d), b)); },
  },
  'M06-ALG-02': {
    ...NEHMEN(['aequivalenz-einfach', 'zusammenfassen', 'ausmultiplizieren', 'summanden-umformen', 'ausklammern', 'rechengesetze-kombinieren'], optTerm),
    ...NEHMEN(['rechengesetze-assoziativ-addition', 'rechengesetze-kommutativ-addition', 'rechengesetze-kommutativ-multiplikation', 'fehler-erkennen'], opt((o) => gleichwertig(...seiten(o)))),
    gegenbeispiel: opt((o, k) => { const t = T12(k); const m = /T_1\((.+?)\) = (.+?),\\;\s*T_2\((.+?)\) = (.+?),\\;\s*(.+?) (=|\\neq?)\s*(-?.+)$/.exec(o); if (!m) return false; const [a, b] = [wert(t[0], { x: wert(m[1]!) }), wert(t[1], { x: wert(m[3]!) })]; return gleich(a, wert(m[2]!)) && gleich(b, wert(m[4]!)) && gleich(a, wert(m[5]!)) && gleich(b, wert(m[7]!)) && m[6]!.startsWith('\\ne') && !gleich(a, b); }),
  },
  'M06-ALG-03': {
    ...NEHMEN(['loesen-addition', 'loesen-multiplikation', 'loesen-dezimal', 'loesen-bruch'], LOESUNG),
    grundmengenpruefung: opt((o, k) => { const x = loeseLinear(k.f) as W; const l = grundmengeHat(k.m(/G\s=\s([ℕℤℚ])/)[0]!, x) ? [x] : []; return gleicheMenge(menge(o.replace(/^L = /, ''))!, l); }),
    zahlraetsel: (k) => { const [a, b, c] = zahlenAus(k.p) as [W, W, W]; const x = br(bis(0, 1000).find((n) => gleich((/vermindert/.test(k.p) ? minus : plus)(mal(a, br(n)), b), c))!); if (!erfuellt(k.f, { x })) throw new Error('Gleichung passt nicht zum Text'); return x; },
    'sachaufgabe-fass': '(a-c)/b', 'sachaufgabe-ticket': '(c-b)/a', 'sachaufgabe-kiste': '(c-a)/b',
  },
  'M06-PROP-01': {
    'regel-zuordnen': opt((o) => { const y = (x: number): W => wert(o.split('=')[1]!, { x }); return gleich(durch(y(3), br(3)), y(1)) && gleich(durch(y(7), br(7)), y(1)); }),
    'tabelle-pruefen': opt((o, k) => { const q = zuordnung(k).map(([x, y]) => durch(y, x)); const prop = q.every((x) => gleich(x, q[0]!)); return /^Nicht/.test(o) ? !prop : prop && gleich(zahlenAus(o)[0]!, q[0]!); }),
    gegenbeispiel: opt((o) => { const [a, b, c, d] = zahlenAus(o) as [W, W, W, W]; return !gleich(mal(a, d), mal(b, c)); }), 'tabelle-ergaenzen': (k) => ergaenze(k.tabelle.zeilen.map((z) => z.slice(0, 2).map((x) => (x.includes('?') ? null : ohneEinheit(x))) as [W | null, W | null])),
    'graph-ablesen': (k) => { const f = k.t.figure; if (f?.kind !== 'zuordnungsgraph') throw new Error('Graph'); const ps = f.graphen[0]!.punkte.filter((q) => q.x > 0 && !q.gesucht); const m = durch(zahlB(ps[0]!.y), zahlB(ps[0]!.x)); if (!ps.every((q) => nah(q.y, num(m) * q.x))) throw new Error('nicht proportional'); return mal(m, k.z.at(-1)!); },
    'faktor-bestimmen': (k) => { const q = zuordnung(k).map(([x, y]) => durch(y, x)); if (!q.every((x) => gleich(x, q[0]!))) throw new Error('Tabelle'); return q[0]!; },
    'fehlerhafte-tabelle': opt((o, k) => { const q = zuordnung(k).map(([x, y]) => durch(y, x)); const i = Number(o.slice(6)) - 1; return q.filter((x) => gleich(x, q[i]!)).length === 1 && q.filter((_, j) => j !== i).every((x, _, a) => gleich(x, a[0]!)); }),
    'aussage-beurteilen': opt((o, k) => { const [a, b] = k.z as [W, W]; const q = durch(b, a); if (/^Verdoppelt/.test(o)) return !/halbiert/.test(o); const z = zahlenAus(o); return /faktor/.test(o) ? gleich(z[0]!, q) : gleich(mal(z[0]!, q), z[1]!); }),
    'graph-auswahl': opt((o, k) => { const f = k.t.figure; if (f?.kind !== 'zuordnungsgraph') throw new Error('Graph'); const g = f.graphen.find((x) => o === `Graph ${x.kennung}`)!; const ps = g.punkte.filter((q) => q.x > 0); return g.punkte.every((q) => q.x > 0 || q.y === 0) && ps.every((q) => nah(q.y * ps[0]!.x, ps[0]!.y * q.x)); }),
  },
  'M06-PROP-02': {
    'dreisatz-einheit': 'b/a', 'dreisatz-hochrechnen': 'b/a*c', 'dreisatz-leistung': 'b/a*c',
    ...NEHMEN(['verhaeltnisgleichung-kuerzen', 'verhaeltnisgleichung-loesen'], kehrwertX()), 'dreisatz-einheiten': 'A/a*c/U', 'dreisatz-tabelle': (k) => durch(mal(ergaenze(k.paare), einheit('g')), k.u),
    'verhaeltnisgleichung-sachkontext': [(k) => { const z = zahlenAus(k.p) as [W, W, W]; return mal(durch(z[1], z[0]), z[2]); }, kehrwertX()],
    'verhaeltnisgleichung-auswahl': opt((o, k) => { const [a, b, c] = k.z as [W, W, W]; const x = mal(durch(b, a), c); const z = zahlenAus(klar(o.replace(/\\tfrac\{([^{}]*(?:\{,\}[^{}]*)?)\}\{([^{}]*(?:\{,\}[^{}]*)?)\}/g, ' $1 ; $2 '))); return erfuellt(o, { x }) && [a, b, c].every((y) => z.some((v) => gleich(v, y))); }),
  },
  'M06-PROP-03': {
    'groesse-erkennen': opt((o, k) => { const w0 = k.m(/Angabe (\S+)/)[0]!; const pz = k.m(/(\d+(?:,\d+)?)\s?%/)[0]!; const ganzes = zahlenAus(k.p)[0]!; return o.startsWith(w0 === pz && !/Angabe \S+ (?:€|\p{Lu})/u.test(k.p) ? 'Prozentsatz' : gleich(wert(w0), ganzes) ? 'Grundwert' : 'Prozentwert'); }),
    'prozentstreifen-ablesen': (k) => { const f = k.t.figure; if (f?.kind !== 'prozentstreifen') throw new Error('Streifen'); const a = f.abschnitte.find((x) => x.gesucht)!; if (!gleich(summeVon(f.abschnitte.map((x) => rat(x.anteil))), br(1))) throw new Error('Streifen nicht 100 %'); const p = zahlenAus(a.beschriftung!)[0]!; if (!gleich(p, mal(rat(a.anteil), br(100)))) throw new Error('Anteil falsch gezeichnet'); return durch(mal(p, zahlenAus(f.gesamtBeschriftung!)[1]!), br(100)); },
    '*': prozentAufgabe,
  },
  'M06-SYM-01': {
    eigenschaft: opt((o) => urteil(o, SPIEGEL_WAHR, SPIEGEL_FALSCH)), 'bildpunkt-koordinate': KOORD, 'achse-diagonal': KOORD, 'bildpunkt-waehlen': opt((o, k) => gleicherPunkt(pkt(k.skizze, o), spiegle(pkt(k.skizze, 'P'), linie(k, 'a')))),
    'abstand-bildpunkt': '2*a', winkeltreue: 'a-b', laengentreue: 'c-a-b',
  },
  'M06-SYM-02': {
    'anzahl-dreieck': (k) => { const s = k.skizze.streckenText.map((x) => num(zahlenAus(x.text)[0]!)); return br([0, 1, 3][3 - new Set(s).size === 2 ? 2 : 3 - new Set(s).size]!); },
    'anzahl-viereck': (k) => { const p = 'ABCD'.split('').map((c) => pkt(k.skizze, c)); if (!viereckArten(p).has(k.m(/ist ein(?:e)? (.+?)\. Gib/)[0]!.replace('gleichschenkliges', 'gleichschenkliges'))) throw new Error('Skizze zeigt andere Art'); return br(achsenZahl(p)); },
    'spitze-halbiert': 'a/2', 'basis-halbiert': 'a/2', 'basiswinkel-45': '45', basiswinkel: 'a',
    'genau-k-achsen': opt((o, k) => achsenVon(o) === (/genau eine /.test(k.p) ? 1 : k.n[0]!)), 'keine-achse': opt((o) => achsenVon(o) === 0),
    'achsen-lage': opt((o, k) => { const [d, m] = achsenLage(VERTRETER[o.replace('Gleichsch', 'gleichsch')]![0]!); return /^Von einem Viereck ist bekannt: Beide Diagonalen sind/.test(k.p) ? d === 2 && m === 0 : /Beide Diagonalen und beide/.test(k.p) ? d === 2 && m === 2 : /Die beiden Geraden/.test(k.p) ? d === 0 && m === 2 : /einzige/.test(k.p) ? d === 0 && m === 1 : d === 1 && m === 0; }),
  },
  'M06-KON-01': {
    erkennen: opt((o, k) => konstrName(o) === konstruktion(k.t.figure)), eigenschaft: opt((o) => urteil(o, KON_WAHR, KON_FALSCH)),
    'naechster-schritt': opt((o, k) => { const letzter = k.tabelle.zeilen.at(-1)![1]!; return NAECHSTER[konstrName(k.p)]!.find(([v]) => v.test(letzter))![1].test(o); }),
    'anwenden-abstand': 'a', 'anwenden-winkelhalbierende': 'a/2', 'anwenden-lot': (k) => { if (!/Teilwinkel zwischen dem Lot und h ist .* zwischen h und g\?/.test(k.p)) throw new Error('Text'); return minus(br(90), k.z[0]!); }, 'anwenden-mittelsenkrechte': 'a',
    reihenfolge: opt((o, k) => o === sortiert(k.tabelle.zeilen, (z) => br(rang(z[1]!))).map((z) => z[0]).join(', ')),
  },
  'M06-GW-01': {
    ...NEHMEN(['in-unechten-bruch', 'in-gemischte-zahl', 'in-unechten-bruch-negativ', 'in-gemischte-zahl-negativ', 'kuerzen-und-umwandeln', 'quotient-als-gemischte-zahl'], TERM), 'echt-unecht': opt((o, k) => kleiner(wert(o), br(1)) === /ein echter/.test(k.p)),
    'sachaufgabe-stuecke': (k) => br(k.n[0]!, BRUCHWORT(k.p)),
  },
  'M06-GW-02': {
    ...NEHMEN(['gleicher-nenner-oder-zaehler', 'verschiedene-nenner', 'negative-vergleichen'], vergleich), ablesen: (k) => strichWert(k, 'P'), 'ablesen-negativ': (k) => strichWert(k, 'P'),
    'bruch-dazwischen': opt((o, k) => { const [a, b] = k.f.split(/\\quad\s*\\text\{und\}\s*\\quad/).map((x) => wert(x)) as [W, W]; const x = wert(o); return kleiner(a, x) && kleiner(x, b); }), ordnen: ordne,
  },
  'M06-GW-03': { 'sachaufgabe-gemischt': (k) => mal(wert(k.f), zahlenAus(k.p)[0]!), '*': TERM },
  'M06-GW-04': {
    'bruchteil-einer-groesse': (k) => mal(wert(k.f.split('\\text')[0]!), zahlenAus(k.p)[0]!), 'mehrere-ganze-verteilen': 'a/b', 'das-ganze-bestimmen': (k) => durch(zahlenAus(k.p)[0]!, wert(k.f.split('\\text')[0]!)), 'relativer-anteil': 'b/a',
    'ganzes-aus-dem-rest': (k) => durch(zahlenAus(k.p)[0]!, minus(br(1), wert(k.f.split('\\text')[0]!))), 'anteil-vom-anteil': (k) => [...k.f.matchAll(/\\tfrac\{\d+\}\{\d+\}/g)].reduce<W>((s, m) => mal(s, wert(m[0])), zahlenAus(k.p)[0]!), operatorkette: 'a/b*c/d',
  },
  'M06-GW-05': {
    'ziffer-an-der-stelle': (k) => br(ziffer(wert(k.f), STELLE[k.m(/an der (\S+?)stelle/)[0]!]!)), 'stellenwert-benennen': opt((o, k) => ziffer(wert(k.f), STELLE[o]!) === zahlenAus(k.p).map(num)[0]!),
    'aus-stellenwerten': STUFENWERT, entbuendeln: STUFENWERT, 'zahlengerade-ablesen': (k) => strichWert(k, 'P'),
    'dezimalzahlen-ordnen': opt((o) => { const z = o.split(/<|>/).map((x) => wert(x)); return z.slice(1).every((x, i) => (o.includes('<') ? kleiner(z[i]!, x) : kleiner(x, z[i]!))); }),
  },
  'M06-GW-06': {
    'wichtige-bruchteile': (k) => { const v = wert(felder(k)[0]!.split('=')[0]!); return [v, mal(v, br(100))]; }, 'gefaerbter-anteil': (k) => { const f = k.t.figure; if (f?.kind !== 'teilflaechen-raster') throw new Error('Raster'); const v = br(f.gefaerbt.length, f.zeilen * f.spalten); return [v, mal(v, br(100))]; },
    'nicht-gleichwertig': opt((o, k) => k.t.choices!.filter((c) => gleich(wert(c.formula ?? c.text), wert(o))).length === 1), '*': TERM,
  },
  'M06-GW-07': {
    'ziffer-in-der-periode': (k) => { const n = k.n[0]!; let r = wert(k.f) as { n: bigint; d: bigint }; let z = 0n; let rest = r.n % r.d; for (let i = 0; i < n; i++) { rest *= 10n; z = rest / r.d; rest %= r.d; } r = { n: z, d: 1n }; return br(r.n); },
    'schreibweise-mit-periode': opt((o, k) => { const s = klar(k.f).replace(/\\ldots|\.\.\./, '').trim(); if (/overline\{\d+\{/.test(o)) return false; const v = wert(o); const ziffern = s.split(',')[1]!.length; return typeof v !== 'number' && (v.d % 3n === 0n || v.d % 11n === 0n || v.d % 37n === 0n) && Math.abs(num(v) - num(wert(s))) < 10 ** -ziffern && num(v) > num(wert(s)); }),
    'endlich-oder-periodisch': opt((o, k) => endlich(o) === /endliche/.test(k.p)), 'durch-division': opt((o, k) => gleich(wert(o), wert(k.f))), 'periodisch-vergleichen': vergleich, 'periodisch-in-bruch': TERM, 'gemischt-periodisch-in-bruch': TERM,
  },
  'M06-GW-08': {
    ...NEHMEN(['auf-einer-oder-zehntel', 'mit-uebertrag', 'negativ-runden'], (k) => runde(wert(k.f), stelleText(k))),
    'kleinste-zahl': (k) => { const s = stelleText(k); const z = wert(k.f); const alle = bis(-300, 300).map((i) => plus(z, br(i, 100))).filter((x) => gleich(runde(x, s), z)); return sortiert(alle, (x) => x).at(/größte/.test(k.p) ? -1 : 0)!; },
    'falsch-gerundet': opt((o) => { const [a, b] = o.split('\\approx') as [string, string]; const s = -(b.split('{,}')[1]?.trim().length ?? 0); return !gleich(runde(wert(a), s), wert(b)); }),
  },
  'M06-GW-09': { 'komma-setzen': (k) => { const [a, b] = k.f.split('\\qquad') as [string, string]; if (!erfuellt(a.replace(/,\s*$/, ''), {})) throw new Error('erstes Produkt falsch'); return wert(b.split('=')[0]!); }, 'sachaufgabe-abfuellen': (k) => { const x = durch(k.g[0]!, k.g[1]!); if (!ganz(x)) throw new Error('nicht ganzzahlig'); return x; }, '*': TERM },
  'M06-GW-10': {
    'dezimalzahl-in-prozent': (k) => mal(wert(k.f), br(100)), 'dezimalprozent-in-dezimalzahl': TERM, 'prozentwert-dezimalprozent': 'a*b/100', 'prozentsatz-berechnen': '100*a/b', 'prozentsatz-ueber-hundert': '100*b/a', 'grundwert-dezimalprozent': '100*b/a',
    'gesucht-bestimmen': (k) => { const v = (n: string): W => wert(new RegExp(`${n} \\}\\s*(?:p\\s*=\\s*)?(\\d+(?:\\{,\\}\\d+)?)`).exec(k.f)![1]!); return /Grundwert/.test(k.p) ? durch(mal(v('Prozentwert'), br(100)), v('Prozentsatz')) : /Prozentsatz/.test(k.p) ? durch(mal(v('Prozentwert'), br(100)), v('Grundwert')) : durch(mal(v('Grundwert'), v('Prozentsatz')), br(100)); },
  },
  'M06-GW-11': {
    'fuellgraph-einfach': opt((_, k, f) => verlaufPasst(k.p, f)),
    'fuellgraph-gefaess': opt((o, k, f) => (f ? gefaessPasst(k.p, f) : gefaessPasst(o, k.t.figure ?? undefined))),
    preisstaffel: (k) => durch(mal(k.z[0]!, euroStueck(k.tabelle.zeilen as string[][], k.n[0]!)), einheit('€')), 'preisstaffel-vergleich': (k) => { const [a, b] = k.n.map((n) => mal(br(n), euroStueck(k.tabelle.zeilen as string[][], n))) as [W, W]; const d = durch(minus(a, b), einheit('ct')); return num(d) < 0 ? mal(br(-1), d) : d; },
    'tabelle-deuten': (k) => { const v = (t: string): W => ohneEinheit(k.tabelle.zeilen.find((z) => z[0] === t)![1]!); const [a, b] = k.m(/am (\S+) mehr verkauft als am (\S+)\?/) as [string, string]; return minus(v(a), v(b)); },
    'verhaeltnisgleichung-aufstellen': (k) => { const [a, b, m] = k.z as [W, W, W]; return [m, a, b, durch(mal(m, a), b)]; }, 'mischung-gesamtmenge': 'c*a/(a+b)', 'verhaeltnisgleichung-dezimal': (k) => { const [l, r] = seiten(k.f); const w0 = wert(r); if (/^\s*x\s*:/.test(l)) return mal(wert(l.split(':')[1]!), w0); return durch(wert(l.split(':')[0]!), w0); },
  },
  'M06-GW-12': { 'gefaess-fuellen': (k) => durch(k.g[0]!, k.g[1]!), kubikkilometer: opt((o) => { const [l, r] = seiten(o); return gleich(wert(l), wert(r)); }), '*': UMWANDELN },
  'M06-GW-13': {
    'volumen-wuerfel': (k) => durch(kanten(k).reduce(mal), einheitZiel(k)), 'volumen-quader': (k) => durch(kanten(k).reduce(mal), einheitZiel(k)), 'kante-aus-volumen': 'A/B/C/U', 'aquarium-in-liter': (k) => durch(k.g.reduce(mal), einheit('ℓ')), 'verschiedene-einheiten': (k) => durch(k.g.slice(0, 3).reduce(mal), einheit('dm³')), wasserstand: (k) => durch(durch(k.g[2]!, mal(k.g[0]!, k.g[1]!)), einheit('cm')),
    'volumen-zusammengesetzt': (k) => { const { a, h1, b, h2, t } = stufenkoerper(k); return mal(t, plus(mal(a, h1), mal(b, h2))); },
    'oberflaeche-zusammengesetzt': (k) => { const { a, h1, b, h2, t } = stufenkoerper(k); return minus(plus(oberflaeche([a, h1, t]), oberflaeche([b, h2, t])), mal(br(2), mal(b, t))); },
  },
  'M06-GW-14': {
    'mittellinie-berechnen': (k) => durch(plus(beschriftung(k, 'a'), beschriftung(k, 'c')), br(2)), 'flaeche-mit-mittellinie': (k) => mal(beschriftung(k, 'm'), beschriftung(k, 'h')), 'seite-aus-mittellinie': '2*a-b', 'vieleck-mit-zwei-dreiecken': POLY, 'vieleck-mit-drei-dreiecken': POLY,
  },
  'M06-GW-15': {
    'bildpunkt-antippen': BILDPUNKTE('P'), 'schraege-achse': BILDPUNKTE('P'), 'strecke-spiegeln': BILDPUNKTE('P', 'Q'), 'dreieck-spiegeln': BILDPUNKTE('A', 'B', 'C'),
    'bildfigur-waehlen': opt((_, _k, f) => { if (f?.kind !== 'geo-skizze') throw new Error('Skizze'); const l = f.linien.find((x) => x.name === 'a')!; return ['A', 'B', 'C'].every((n) => gleicherPunkt(pkt(f, `${n}′`), spiegle(pkt(f, n), [pkt(f, l.von), pkt(f, l.bis)]))); }),
  },
  'M06-GW-16': {
    'konstruktion-waehlen': opt((_, k, f) => konstruktion(f) === konstrName(k.p.replace(/Konstruktion: (?:das|die)/, '').replace(/^Welche.*?: /, ''))), 'schritte-ordnen': (k) => sortiert(schritte(k), (s) => br(rang(s))), 'schritte-ordnen-lot': (k) => sortiert(schritte(k), (s) => br(rang(s))),
    'konstruktion-anwenden': opt((o, k) => { const l = LINIE.filter(([re]) => re.test(k.p)); if (l.length !== 1) throw new Error(`Lage: ${l.length} Treffer`); return o === l[0]![1]; }),
  },
  'M06-GW-17': {
    'zahl-aus-der-grundmenge': opt((o, k) => grundmengeHat(k.m(/G\s=\s([ℕℤℚ])/)[0]!, wert(o))), ...NEHMEN(['wertetabelle-natuerlich', 'wertetabelle-ganze-zahlen', 'wertetabelle-rational'], WERTETABELLE),
    'grundmenge-waehlen': opt((o, k) => /\\mathbb\{(\w)\}/.exec(o)![1] === grundmengeZu(k.p)),
    'wertepaare-eintragen': (k) => ({ menge: menge(/G = (.*)$/.exec(k.f)![1]!)!.map((x) => [num(x), num(wert(termRechts(k.f), { x }))] as P) }),
    'term-zur-grafik': opt((o, k) => k.skizze.punkte.every((q) => nah(num(wert(o.split('=')[1]!, { x: q.x })), q.y))),
    'wertepaare-ablesen': (k) => [...felder(k).join(' ').matchAll(/T\((-?\d+)\)/g)].map((m) => { const q = k.skizze.punkte.filter((p) => p.x === Number(m[1])); if (q.length !== 1) throw new Error('kein eindeutiger Punkt'); return br(q[0]!.y); }),
  },
  'M06-GW-18': {
    'term-aus-text': LINEARFELDER((k) => { const n = k.z; const f = /(?:zum|vom) (\S+?)(?:fachen|ten) einer/.exec(k.p); return f ? `${wortZahl(f[1]!)}\\cdot x${/^.*Addiere/.test(k.p) ? '+' : '-'}${wText(n[0]!)}` : `${wText(n[0]!)}\\cdot x${/Rabatt/.test(k.p) ? '-' : '+'}${wText(n[1]!)}`; }),
    'gleichartige-zusammenfassen': LINEARFELDER((k) => k.f), 'mit-zahlen-zusammenfassen': LINEARFELDER((k) => k.f), 'klammer-ausmultiplizieren': (k) => LINEAR_ODER_QUADRAT(k),
    'term-zur-skizze': LINEARFELDER((k) => { const s = k.skizze.streckenText.map((x) => x.text); return `2\\cdot(${s[0]})+2\\cdot(${s[1]})`; }),
    wertevergleich: (k) => { const t = T12(k); return [...felder(k).join(' ').matchAll(/T_([12])\((-?\d+)\)/g)].map((m) => wert(t[Number(m[1]) - 1]!, { x: Number(m[2]) })); },
    'faktor-ausklammern': (k) => { const f = zahlenAus(k.p)[0]!; const [f0, f1] = [wert(k.f, { x: 0 }), wert(k.f, { x: 1 })]; const a = durch(minus(f1, f0), f); const b = durch(f0, f); return [a, /-\s*@/.test(felder(k)[0]!) ? mal(br(-1), b) : b]; },
    'gegenbeispiel-angeben': pruefe((k) => { const [a, b] = T12(k); const g = /mathbb\{(\w)\}/.exec(k.f)![1]!; for (const x of bis(-12, 40)) { const soll = grundmengeHat(g, br(x)) && !gleich(wert(a, { x }), wert(b, { x })); if ((validateTaskAnswer(String(x), k.t).state === 'correct') !== soll) return `x = ${x} ist ${soll ? 'ein' : 'kein'} Gegenbeispiel`; } return null; }),
  },
  'M06-GW-19': {
    'probe-durchfuehren': (k) => { const x = xWert(k.p); const [l] = seiten(k.f); const f0 = wert(l, { x: 0 }); return [x, num(f0) < 0 ? mal(br(-1), f0) : f0, wert(l, { x })]; }, 'aequivalente-gleichung': opt((o, k) => gleich(loeseLinear(o) as W, loeseLinear(k.f) as W)),
    'probe-beurteilen': opt((o, k) => { const x = wert(k.m(/ob ([−-]?\d+) eine/)[0]!); const [l, r] = seiten(k.f); if (/Grundmenge/.test(o)) return !ganz(x); const v = wert(l, { x }); return gleich(zahlenAus(o)[0]!, v) && /^Ja/.test(o) === gleich(v, wert(r)); }),
    'loesungsmenge-addition': MENGE_G, 'loesungsmenge-multiplikation': MENGE_G,
    aequivalenzumformung: opt((o, k) => { const [a, b] = k.f.split(/\\quad\s*\\longrightarrow\s*\\quad/) as [string, string]; if (/nur/.test(o)) return false; const n = wText(zahlenAus(o)[0]!); const op = /^Subtrahiere/.test(o) ? (s: string) => `(${s})-${n}` : /^Addiere/.test(o) ? (s: string) => `(${s})+${n}` : /^Multipliziere/.test(o) ? (s: string) => `(${s})\\cdot ${n}` : (s: string) => `(${s}):${n}`; const [l, r] = seiten(a); const [u, v] = seiten(b); return gleichwertig(op(l), u) && gleichwertig(op(r), v); }),
    'gleichung-ergaenzen': (k) => { const x = loeseLinear(k.f) as W; return felder(k).map((z) => wert(z.split('=')[0]!, { x })); },
  },
  'M06-BEG-01': {
    'aequivalenz-widerlegen': (k) => { const { zeilen } = luecken(k); const x = wert(/x = (\d+)/.exec(zeilen[0]!)![1]!); const [a, b] = zweiTerme(k).map((t) => wert(t, { x })) as [W, W]; return belegung(a, b, gleich(a, b) ? 'gleich' : 'verschieden', gleich(a, b) ? 'bestätigt' : 'widerlegt'); },
    'ein-wert-genuegt-nicht': (k) => { const { zeilen } = luecken(k); const [x, y] = [0, 1].map((i) => wert(/x = (\d+)/.exec(zeilen[i]!)![1]!)) as [W, W]; const t = zweiTerme(k); const [a, b, c, d] = [wert(t[0], { x }), wert(t[1], { x }), wert(t[0], { x: y }), wert(t[1], { x: y })]; if (!gleich(a, b) || gleich(c, d)) throw new Error('Werte passen nicht zum Text'); return belegung(a, c, d, 'jede Zahl', 'nicht äquivalent'); },
    'aequivalenz-umformen': (k) => { const { zeilen, bausteine } = luecken(k); const t = zweiTerme(k); const teil = /gilt (.+?) =/.exec(zeilen[0]!)![1]!; const [a, b] = [bausteine.filter((x) => /x/.test(x) && gleichwertig(x, teil)), bausteine.filter((x) => /x/.test(x) && gleichwertig(x, t[0]))]; if (a.length !== 1 || b.length !== 1 || !gleichwertig(t[0], t[1])) throw new Error('nicht eindeutig'); return belegung('Distributivgesetz', a[0]!, b[0]!, 'jede Zahl'); },
    'faktor-ausklammern': (k) => { const { zeilen, bausteine } = luecken(k); const t = zweiTerme(k); const n = zahlenAus(zeilen[0]!)[0]!; const pr = bausteine.filter((x) => /·/.test(x) && !/x/.test(x) && gleich(wert(x), n)); const f = minus(wert(t[0], { x: 1 }), wert(t[0], { x: 0 })); const e = bausteine.filter((x) => /\(x/.test(x) && gleichwertig(x, t[0])); if (pr.length !== 1 || e.length !== 1) throw new Error('nicht eindeutig'); return belegung(pr[0]!, f, 'Distributivgesetz', e[0]!); },
    'gegenbeispiel-und-werte': (k) => { const { bausteine } = luecken(k); const t = zweiTerme(k); return bausteine.flatMap((x0) => { const x = wert(x0); const [a, b] = [wert(t[0], { x }), wert(t[1], { x })]; const s = belegung(x, a, b); return !gleich(a, b) && new Set(s.split('¦')).size === 3 && s.split('¦').every((y) => bausteine.includes(y)) ? [s] : []; }); },
  },
  'M06-BEG-02': {
    quotientengleich: (k) => { const q = QUER(k).map(([x, y]) => durch(y, x)); if (!q.every((x) => gleich(x, q[0]!))) throw new Error('nicht quotientengleich'); return belegung(q[0]!, 'denselben Quotienten', 'direkt proportional'); },
    'nicht-quotientengleich': (k) => { const m = [...luecken(k).zeilen[0]!.matchAll(/[Bb]ei (\d+)/g)].map((x) => Number(x[1])); const q = m.map((n) => { const [x, y] = QUER(k).find(([a]) => num(a) === n)!; return durch(y, x); }) as [W, W]; if (gleich(q[0], q[1])) throw new Error('doch quotientengleich'); return belegung(q[0], q[1], 'verschiedene Quotienten', 'nicht direkt proportional'); },
    grundgebuehr: (k) => { const [g, p] = k.z as [W, W]; const [a, b] = zahlenAus(luecken(k).zeilen[1]!) as [W, W]; if (!gleich(b, mal(br(2), a))) throw new Error('nicht doppelt'); const pr = (x: W): W => plus(g, mal(p, x)); return ['der doppelte Preis', pr(a), mal(br(2), pr(a)), pr(b)].map((x) => (typeof x === 'string' ? x : `${belegung(x)} €`)).join('¦'); },
    'gegenbeispiel-angeben': pruefe((k) => { const [m, p, n] = k.g.length === 3 ? [k.z[0]!, k.z[1]!, k.z[2]!] : (k.z as [W, W, W]); const prop = num(mal(durch(p, m), n)); for (const x of bis(-2, 3 * prop)) { const soll = x > num(p) && x !== prop; if ((validateTaskAnswer(String(x), k.t).state === 'correct') !== soll) return `${x} € ist ${soll ? 'ein' : 'kein'} Gegenbeispiel`; } return null; }),
    'fehler-in-der-tabelle': (k) => { const n = k.z.at(-1)!; const [f, r] = [QUER(k).filter(([a]) => gleich(a, n)), QUER(k).filter(([a]) => !gleich(a, n))]; const q = r.map(([x, y]) => durch(y, x)); if (!q.every((x) => gleich(x, q[0]!))) throw new Error('mehrere Fehler'); return `${belegung(durch(f[0]![1], n), q[0]!)}¦${belegung(mal(n, q[0]!))} €`; },
  },
  'M06-MUS-01': {
    'figur-fortsetzen': (k) => { const { erste, plus: p } = folge(k); return br(erste + p * (k.n.at(-1)! - 1)); }, 'nummer-der-figur': (k) => { const { erste, plus: p } = folge(k); return br(k.n.at(-1)! - erste + p, p); }, 'term-zur-figurenfolge': opt((o, k) => { const { erste, plus: p } = folge(k); return gleichwertig(o, `${p}\\cdot(x-1)+${erste}`); }),
    'term-zum-tarif': opt((o, k) => gleichwertig(o, `${k.n[0]}+${k.n[1]}\\cdot x`)), 'platten-mit-rand': (k) => { const n = k.n.at(-1)!; return br(/Wie viele gefärbte/.test(k.p) ? bis(1, 500).find((g) => hell(g) === n)! : hell(n)); },
    'tarif-ab-wann': (k) => { const [a, b, c] = k.n as [number, number, number]; return br(bis(1, 5000).find((n) => b + c * n < a * n)!); },
  },
  'M06-FEH-01': { '*': FEHLER1 },
  'M06-FEH-02': { 'falsche-umrechnung': opt((o) => !erfuellt(o, {})), '*': FEHLER2 },
  'M06-ALT-01': {
    'guenstigere-packung': opt((o, k) => { const [a, b, c, d] = k.g as [W, W, W, W]; const [x, y] = [durch(b, a), durch(d, c)]; return o === (gleich(x, y) ? 'Beide sind gleich günstig.' : kleiner(x, y) ? 'Packung A' : 'Packung B'); }),
    'ersparnis-in-prozent': '100-100*c/(a*b)', 'rabatt-auf-rabatt': '100-(100-a)*(100-b)/100',
  },
};

const AUSNAHMEN: Ausnahmen = {
  formFrage: /GW-05\|rechnen-mit-null|M06-GW-06\|nicht-gleichwertig|M06-GW-07\|schreibweise-mit-periode/,
  ohneAntwort: /FIG-04\|dreieck-winkel|GW-02\|potenz-benennen|ALG-02|PROP-01\|(?:gegenbeispiel|tabelle-pruefen|regel-zuordnen)|PROP-02\|verhaeltnisgleichung-auswahl|M06-SYM-02\|(?:anzahl-|genau-k|keine-achse)|KON-01\|reihenfolge|M06-GW-08\|falsch-gerundet|M06-GW-16\|konstruktion-anwenden|M06-GW-19\|probe-beurteilen|M06-FEH-0/,
};
kontrolliere([5, 6], { ...REGELN5, ...REGELN6 }, AUSNAHMEN, 100);
