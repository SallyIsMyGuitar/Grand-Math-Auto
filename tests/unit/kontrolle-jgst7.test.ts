// Unabhängige mathematische Kontrolle der Familien der Jahrgangsstufe 7.
// Jede Regel rechnet das Ergebnis aus dem Text, der Formel oder der Abbildung neu aus, nie aus der Musterantwort oder den Parametern.
import { HOCHZAHL, K, TERM, abstand, abstandGerade, alsIntervall, belegung, bis, br, buchstabe, diff, durch, flaeche, ganz, glatt, gleich, gleichwertig, klar, kleiner, kontrolliere, kreuz, linie, loeseLinear, loeseUngleichung, loesungszeile, mal, minus, nah, num, opt, paar, paareAus, pkt, plus, seiten, skalar, sortiert, spalte, summeVon, urteil, wText, wert, winkelMit, zahlenAus, zeileOpt } from './kontrolle-werkzeug';
import type { W, P, Regel, Regeln, Ausnahmen } from './kontrolle-werkzeug';
import type { SkizzenWinkel } from '../../src/math/types';


const VORSILBE: Record<string, [string, number]> = { a: ['Atto', -18], f: ['Femto', -15], p: ['Piko', -12], n: ['Nano', -9], µ: ['Mikro', -6], m: ['Milli', -3], k: ['Kilo', 3], M: ['Mega', 6], G: ['Giga', 9], T: ['Tera', 12], P: ['Peta', 15], E: ['Exa', 18] };
const NAMEN = Object.fromEntries(Object.values(VORSILBE)) as Record<string, number>;
const ZAHLWORT: Record<string, number> = { Tausend: 3, Million: 6, Millionen: 6, Milliarde: 9, Milliarden: 9, Billion: 12, Billionen: 12, Billiarde: 15, Billiarden: 15, Trillion: 18, Trillionen: 18, Tausendstel: -3, Millionstel: -6, Milliardstel: -9, Billionstel: -12 };
/** Hochzahl zu einem Einheitennamen („Nanometer“) oder Einheitenzeichen („µm“, „kg“, „TW“). */
const stufeName = (s: string): number => { const n = Object.keys(NAMEN).find((x) => s.startsWith(x)); return n ? NAMEN[n]! : 0; };
const stufeZeichen = (s: string): number => (s.length > 1 ? VORSILBE[s.replace('μ', 'µ')[0]!]![1] : 0);
const zehnHoch = (n: number): W => (n >= 0 ? br(10n ** BigInt(n)) : br(1n, 10n ** BigInt(-n)));
/** Exponent e mit x = Faktor · 10^e. */
const zehnerExponent = (x: W): W => { const e = bis(-30, 30).find((n) => gleich(x, zehnHoch(n))); if (e === undefined) throw new Error('keine Zehnerpotenz'); return br(e); };
const optGleich: Regel = opt((o, k) => { const v = /[a-z]/.exec(k.f.replace(/\\[a-z]+/g, ''))![0]; return [2, 3, -5].every((x) => gleich(wert(o, { [v]: x }), wert(k.f, { [v]: x }))); });
const PFEIL_WAHR = /^(?:Aus einem Punkt und seinem Bildpunkt erhält|Der Verschiebungspfeil eines Punktes hängt nicht von der Lage|Zu einem Vektor gehören unendlich|Zum Umkehren der Verschiebung braucht man gleich lange, entgegengesetzt|Zwei verschieden lange Pfeile gehören nie|Alle Verschiebungspfeile sind (?:gleich lang|gleich orientiert|parallel)|Die Menge aller zugehörigen Pfeile heißt Vektor|Ein einziger Verschiebungspfeil legt|Jeder Pfeil zeigt vom Urpunkt zum Bildpunkt)/;
const PFEIL_FALSCH = /^(?:Die Verschiebungspfeile (?:schneiden|stehen immer senkrecht)|Ein Vektor besteht aus genau einem|Jeder Pfeil zeigt vom Bildpunkt|Man braucht drei|Punkte, die weiter weg|Zwei Verschiebungspfeile können entgegen)/;
const SCHUB_WAHR = /^(?:Das Bild eines Kreises ist ein Kreis mit gleichem|Die Parallelverschiebung lässt sich mit einer zweiten|Ein Winkel und sein Bildwinkel haben das gleiche|Eine Gerade und ihre Bildgerade sind parallel|Eine Strecke und ihre Bildstrecke sind gleich|Der Umlaufsinn eines Dreiecks bleibt|Es gibt keinen Fixpunkt\.|Urfigur und Bildfigur haben den gleichen Flächeninhalt|Zueinander senkrechte Geraden sind auch nach|Geraden, die parallel zu den Verschiebungspfeilen|Urfigur und Bildfigur sind kongruent)/;
const SCHUB_FALSCH = /^(?:Aus einem Rechteck kann ein Parallelogramm ohne|Der Umfang der Bildfigur ist kleiner|Eine Strecke steht nach der Verschiebung immer senkrecht|Verschiedene Punkte können denselben|Alle Geraden sind Fix|Bildwinkel sind doppelt|Der Umlaufsinn eines Dreiecks ändert|Die Bildfigur ist größer|Die Bildgerade steht senkrecht|Es gibt genau einen Fixpunkt|Parallele Geraden schneiden)/;
/** Nur bei Pfeilen, die nicht die Länge 0 haben, gilt „kein Fixpunkt“ und „Umkehrpfeil verschieden“. */
const echterSchub = (k: K): true => { if (!/länger als 0 cm/.test(k.p)) throw new Error('Nullverschiebung nicht ausgeschlossen'); return true; };
const STICH_WAHR = /^(?:Alle Personen der Gesamtheit sollen die gleiche Chance|Auch eine große Stichprobe kann ein falsches|Bei freiwilligen Umfragen im Internet sind oft nicht|Das Ergebnis einer Stichprobe ist eine Schätzung|Eine Stichprobe ist ein Teil|Wer nur im Stadion fragt, bekommt|Zwei Stichproben aus derselben Gesamtheit können verschiedene|Aus einer repräsentativen|Eine repräsentative Stichprobe ist ein verkleinertes|Eine sehr kleine|Eine zufällige Auswahl)/;
const STICH_FALSCH = /^(?:Am besten befragt|Der Ort der Befragung spielt keine|Eine Stichprobe ist immer|Für eine repräsentative|Wer freiwillig)/;
/** Repräsentativ: zufällig aus der ganzen Gesamtheit; verzerrt: nur eine bequeme oder besondere Teilgruppe. */
const PROBE_WAHR = /über den ganzen Tag zufällig entnommen|zufällig aus allen Blechen|ausgeloste Jugendliche|ausgeloste Personen (?:aller Altersgruppen|aus dem Einwohnerverzeichnis)|zufällig ausgewählte Personen aus (?:der ganzen Region|ganz Bayern)|an verschiedenen Tagen und Uhrzeiten jeder|aus jeder Kiste \d+ zufällig/;
const PROBE_FALSCH = /^(?:alle(?:,| )|nur |die (?:\d+|ersten|Kinder)|Jugendliche (?:bei einer|in der)|aus jeder Kiste die|\d+ (?:Eltern|Gäste|Personen (?:an der|auf einem|im|vor der)|Personen, die auf eine Online|Schrauben(?: von einer einzigen|, die)|Semmeln aus der Auslage|Äpfel, die auf dem Boden))/;
const DIAG_WAHR = /^(?:Auch ein Diagramm mit richtigen Zahlen kann|Fehlt die Angabe, wie viele|Schräg von vorn gezeichnete|Wird die Hochachse stark gestaucht, wirkt eine Kurve flacher|Zwei Diagramme mit denselben Daten können|Beginnt die Hochachse nicht|Fehlt die Beschriftung|Ungleiche Abstände|Werden Bilder in Höhe und Breite|Zeigt ein Diagramm nur)/;
const DIAG_FALSCH = /^(?:Bunte Säulen|Ein Diagramm mit genauen Zahlen kann nie|Eine steile Kurve bedeutet immer|Es ist egal|Je größer das Diagramm)/;
/** Zuordnungen über ein Rechenmodell mit y(x); „keine“, wenn kein festes Gesetz oder ein anderer Zusammenhang besteht. */
const MODELL: [RegExp, ((x: number) => number) | null][] = [
  // Gesamtmenge fest: 360 Stück, Kilometer, Seiten, Euro …
  [/Anteil je Person bei einem festen Gewinn|Futtervorrat bei gleichem Bedarf je Tier reicht|Fahrtkosten je Person bei festem Gesamtpreis|Stühle je Reihe bei gleich vielen Stühlen insgesamt|gleich schneller Drucker und Zeit für denselben|Kisten für dieselbe Menge|aus einem ganz aufgeteilten Seil|Saftmenge, die man für \d+ € bekommt|gelesene Seiten je Tag und Anzahl der Tage für dasselbe|täglicher Verbrauch und Anzahl der Tage|gleich schneller Maler|Pumpen und Zeit zum Leeren|Rechtecken mit gleichem Flächeninhalt|Fahrzeit für dieselbe Strecke/, (x) => 360 / x],
  [/Hefte und Gesamtpreis ohne Rabatt|Reichweite bei gleichem Verbrauch|Weg bei gleichbleibender|Äpfeln ohne Mengenrabatt|verbrauchtes Futter bei gleichem Tagesbedarf/, (x) => 3 * x], [/Radius und Durchmesser/, (x) => 2 * x], [/Umfang eines Quadrats/, (x) => 4 * x], [/Flächeninhalt eines Quadrats/, (x) => x * x], [/Taxipreis mit Grundgebühr/, (x) => 4 + 2 * x], [/Alter und Körpergröße|Uhrzeit und Temperatur/, null],
];
const zuordnungsArt = (s: string): 'direkt' | 'indirekt' | 'weder' => {
  const m = MODELL.find(([re]) => re.test(s));
  if (!m) throw new Error(`Zuordnung unbekannt: ${s}`);
  const y = m[1];
  if (!y) return 'weder';
  return [2, 3, 5].every((x) => nah(y(x), x * y(1))) ? 'direkt' : [2, 3, 5].every((x) => nah(y(x) * x, y(1))) ? 'indirekt' : 'weder';
};
/** Quer liegende Tabelle x | y ohne die Lücke. */
const produkte = (k: K): W[] => k.paare.filter(([a, b]) => a !== null && b !== null).map(([a, b]) => mal(a!, b!));
const alleGleich = (x: readonly W[]): W => { if (!x.every((y) => gleich(y, x[0]!))) throw new Error(`nicht konstant: ${x.map(wText).join(', ')}`); return x[0]!; };
/** Liste der Daten nach dem Doppelpunkt. */
const daten = (k: K): W[] => k.p.split(/:|\. (?=Berechne|Bestimme|Wähle)/)[1]!.split(/ und ein|\./)[0]!.split(';').map((x) => wert(x.replace('−', '-')));
const median = (d: readonly W[]): W => { const s = sortiert(d, (x) => x); const m = s.length / 2; return Number.isInteger(m) ? durch(plus(s[m - 1]!, s[m]!), br(2)) : s[Math.floor(m)]!; };
const mittel = (d: readonly W[]): W => durch(summeVon(d), br(d.length));
const punkte = (k: K): [W, W][] => paareAus(k.p.replace(/−/g, '-'));
const vek = (a: readonly W[], b: readonly W[]): [W, W] => [minus(b[0]!, a[0]!), minus(b[1]!, a[1]!)];
const add = (a: readonly W[], b: readonly W[]): [W, W] => [plus(a[0]!, b[0]!), plus(a[1]!, b[1]!)];
const neg = (a: readonly W[]): [W, W] => [mal(br(-1), a[0]!), mal(br(-1), a[1]!)];
/** Flächeninhalt nach Heron – unabhängig von der Determinante der Aufgabe. */
const heron = (a: P, b: P, c: P): number => { const [x, y, z] = [abstand(a, b), abstand(b, c), abstand(c, a)]; const s = (x + y + z) / 2; return Math.sqrt(Math.max(0, s * (s - x) * (s - y) * (s - z))); };
const alsP = (x: readonly [W, W]): P => [num(x[0]), num(x[1])];
const gradzahlen = (k: K): W[] => [...k.p.matchAll(/(\d+(?:,\d+)?)°/g)].map((m) => wert(m[1]!));
/** Gradzahlen aus der Skizze (Beschriftungen). */
const skizzenGrad = (k: K): W[] => k.skizze.winkel.flatMap((x) => { const m = /(\d+)°/.exec(x.beschriftung ?? ''); return m ? [br(Number(m[1]))] : []; });
const zu180 = (k: K): W => minus(br(180), summeVon(skizzenGrad(k)));
const GESUCHT: Regel = (k) => winkelMit(k, k.skizze.winkel.map((x) => x.beschriftung ?? '').find((x) => /^[α-ω]/.test(x) && !/=/.test(x))!);
const rel = (o: string): string => (/\\leq|≤/.test(o) ? '<=' : /\\geq|≥/.test(o) ? '>=' : /</.test(o) ? '<' : '>');
const prozentKette = (k: K): W => [...k.p.matchAll(/(\d+(?:,\d+)?) % (erhöht|gesenkt)/g)].reduce<W>((s, m) => mal(s, plus(br(1), mal(br(m[2] === 'erhöht' ? 1 : -1, 100), wert(m[1]!)))), br(1));
const platten = (k: K): { erste: number; plus: number } => {
  const s = k.skizze;
  const gruppen: number[] = [];
  let ende = -Infinity;
  for (const v of sortiert(s.polygone.map((q) => q.punkte.map((n) => pkt(s, n))), (q) => Math.min(...q.map((c) => c[0])))) {
    if (Math.min(...v.map((q) => q[0])) > ende + 0.05) gruppen.push(0);
    ende = Math.max(ende, ...v.map((q) => q[0]));
    gruppen[gruppen.length - 1]!++;
  }
  if (gruppen.length !== 3 || gruppen[2]! - gruppen[1]! !== gruppen[1]! - gruppen[0]!) throw new Error(`Folge ${gruppen.join()}`);
  return { erste: gruppen[0]!, plus: gruppen[1]! - gruppen[0]! };
};
const LOESE: Regel = (k) => loeseLinear(k.f) as W;
/** Zahlenrätsel: führt die im Text genannten Schritte der Reihe nach aus. */
const trick = (s: string, x: W): W => {
  let r = x;
  for (const satz of s.split('. ')) {
    const n = satz.match(/\d+/)?.[0];
    if (/^Addiere/.test(satz)) r = plus(r, wert(n!));
    else if (/^Multipliziere/.test(satz)) r = mal(r, wert(n!));
    else if (/^Subtrahiere .*Fache deiner/.test(satz)) r = minus(r, mal(wert(n!), x));
    else if (/^Subtrahiere .*deine gedachte/.test(satz)) r = minus(r, x);
    else if (/^Subtrahiere/.test(satz)) r = minus(r, wert(n!));
  }
  return r;
};
const ANTEIL: Regel = (k) => { const [a, b] = [...k.p.matchAll(/(\d+)\/(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const)[0]!; const z = zahlenAus(k.p.replace(/\d+\/\d+/, '')); const x = durch(minus(z[1]!, z[0]!), br(a, b)); if (!ganz(mal(x, br(a, b)))) throw new Error('Anteil nicht ganzzahlig'); return x; };

const REGELN7: Regeln = {
  'M07-POT-01': {
    vorzeichen: opt((o, k) => (num(wert(o)) < 0) === /negativen/.test(k.p)), 'exponent-null': opt((o) => gleich(wert(o), br(1))),
    'nicht-definiert': opt((o) => { const [, b, e] = /^\(?(-?\d+)\)?\^\{(-?\d+)\}$/.exec(o)!; return Number(b) === 0 && Number(e) <= 0; }), '*': TERM,
  },
  'M07-POT-02': { 'gleicher-exponent': (k) => { const e = Number(/\\square\^\{(-?\d+)\}/.exec(k.f)![1]); const l = wert(k.f.split('=')[0]!); const x = bis(1, 400).filter((b) => gleich(wert(`${b}^{${e}}`), l)); if (x.length !== 1) throw new Error('nicht eindeutig'); return br(x[0]!); }, 'produkt-potenzieren': optGleich, 'geschickt-rechnen': TERM, '*': HOCHZAHL },
  'M07-ZEH-01': {
    zahlwort: opt((o, k) => { const w0 = k.m(/„(.+?)“/)[0]!; const e = (x: string): number => NAMEN[x] ?? ZAHLWORT[x]!; return e(o) === e(w0); }),
    ...{ vorsilbe: ((k) => br(stufeName(k.m(/rechnest du 1 (\S+)/)[0]!))) as Regel, 'vorsilbe-alle': ((k) => br(stufeName(k.m(/rechnest du 1 (\S+)/)[0]!))) as Regel },
    kurzzeichen: opt((o, k) => { const [n, e] = VORSILBE[k.m(/Kurzzeichen „(.)“/)[0]!]!; const m = /\{(\w+): \}10\^\{(-?\d+)\}/.exec(o)!; return m[1] === n && Number(m[2]) === e; }),
    'groesste-groesse': opt((o, k) => { const w0 = (s: string): number => { const [, z, e] = /^([\d,{}]+)\\text\{ (\S+)\}$/.exec(s.replace('\\,\\mu\\text{', '\\text{ µ').replace(/\\,/g, ''))!; return num(wert(z!)) * 10 ** stufeZeichen(e!); }; return k.t.choices!.every((c) => w0(c.formula ?? c.text) <= w0(o)); }),
    'zwischen-vorsilben': (k) => { const [a, b] = k.m(/Rechne (\S+) in (\S+) um/) as [string, string]; return br(stufeName(a) - stufeName(b)); },
  },
  'M07-ZEH-02': {
    'zahl-ausschreiben': TERM, 'zahl-als-zehnerpotenz': (k) => zehnerExponent(durch(k.z[0]!, wert(k.f.split('\\cdot')[0]!))), 'komma-zehnerpotenz': (k) => { const f = wert(k.f.split('\\cdot')[0]!); if (num(f) < 1 || num(f) >= 10) throw new Error('keine Normdarstellung'); return zehnerExponent(durch(k.z[0]!, f)); },
    'zahlwort-zehnerpotenz': (k) => br(ZAHLWORT[k.m(/\d (\p{Lu}\S+)/u)[0]!]!), 'groesse-grundeinheit': (k) => br(stufeZeichen(k.m(/\d (\S+?)(?: |\.)/)[0]!)),
    'umrechnen-vorsilben': (k) => { const [z, a, b] = k.m(/Rechne ([\d,]+) (\S+) in (\S+) um/) as [string, string, string]; return mal(wert(z), zehnHoch(stufeZeichen(a) - stufeZeichen(b))); },
    stapel: (k) => { const [n, d] = zahlenAus(k.p) as [W, W]; return mal(mal(n, d), zehnHoch(-4)); },
  },
  'M07-PAR-01': {
    'aussage-pfeile': opt((o, k) => echterSchub(k) && urteil(o, PFEIL_WAHR, PFEIL_FALSCH)), 'aussage-abbildung': opt((o, k) => echterSchub(k) && urteil(o, SCHUB_WAHR, SCHUB_FALSCH)), 'aussage-falsch': opt((o, k) => echterSchub(k) && !urteil(o, SCHUB_WAHR, SCHUB_FALSCH)),
    'punkt-schieben': (k) => { const p = punkte(k)[0]!; const r = (a: string, b: string): W => { const m = new RegExp(`um (\\d+) nach (${a}|${b})`).exec(k.p); return m ? (m[2] === a ? wert(m[1]!) : mal(br(-1), wert(m[1]!))) : br(0); }; return add(p, [r('rechts', 'links'), r('oben', 'unten')]); },
    bildwinkel: '180-a-b', bildrechteck: (k) => { const [a, b] = zahlenAus(k.p) as [W, W]; return /Umfang/.test(k.p) ? mal(br(2), plus(a, b)) : mal(a, b); }, 'parallelogramm-umfang': '2*(a+b)',
  },
  'M07-VEK-01': {
    'vektor-ablesen': (k) => { const [a, b] = k.m(/Pfeil von (\S) nach (\S)/) as [string, string]; const d = diff(pkt(k.skizze, a), pkt(k.skizze, b)); return [glatt(d[0]), glatt(d[1])]; },
    'spitze-minus-fuss': (k) => vek(punkte(k)[0]!, punkte(k)[1]!), 'spitze-minus-fuss-negativ': (k) => vek(punkte(k)[0]!, punkte(k)[1]!), gegenvektor: (k) => neg(spalte(k.f)[0]!), 'verschiebung-umkehren': (k) => vek(punkte(k)[1]!, punkte(k)[0]!),
    'parallelogramm-ergaenzen': (k) => { const [a, b, d] = punkte(k) as [[W, W], [W, W], [W, W]]; const c = add(b, vek(a, d)); // Zweite Bedingung: Die Diagonalen halbieren sich; das Viereck ist nicht entartet.
      if (![0, 1].every((i) => gleich(plus(a[i]!, c[i]!), plus(b[i]!, d[i]!)))) throw new Error('Diagonalen'); if (Math.abs(flaeche([a, b, c, d].map(alsP))) < 0.5) throw new Error('entartet'); return c; },
  },
  'M07-VEK-02': {
    bildpunkt: (k) => add(punkte(k)[0]!, spalte(k.f)[0]!), urpunkt: (k) => add(punkte(k)[0]!, neg(spalte(k.f)[0]!)), mittelpunkt: (k) => { const [a, b] = punkte(k) as [[W, W], [W, W]]; return add(a, vek(a, b).map((x) => mal(x, br(1, 2)))); }, 'mittelpunkt-dezimal': (k) => { const [a, b] = punkte(k) as [[W, W], [W, W]]; return add(a, vek(a, b).map((x) => mal(x, br(1, 2)))); },
    'dreieck-bild': (k) => { const [a, b, c, a2] = punkte(k) as [[W, W], [W, W], [W, W], [W, W]]; return add(/Koordinaten von B′/.test(k.p) ? b : c, vek(a, a2)); }, 'endpunkt-aus-mittelpunkt': (k) => { const [a, m] = punkte(k) as [[W, W], [W, W]]; return add(m, vek(a, m)); },
  },
  'M07-DET-01': {
    'dreieck-vektoren': (k) => { const [u, v] = spalte(k.f).map(alsP) as [P, P]; return glatt(heron([0, 0], u, v)); }, determinante: (k) => { const [a, b, c, d] = k.zf as [W, W, W, W]; return minus(mal(a, d), mal(b, c)); },
    'ansatz-waehlen': opt((o, k) => { const p = punkte(k).map(alsP) as [P, P, P]; const [a, b, c, d] = zahlenAus(klar(o.replace(/\\tfrac\{1\}\{2\}/, '').replace(/\\\\|&/g, ' ; '))).map(num) as [number, number, number, number]; const [u, v] = [diff(p[0], p[1]), diff(p[0], p[2])]; const w0 = (/tfrac/.test(o) ? 0.5 : 1) * (a * d - b * c); if (a === u[0] && c === u[1] && b === v[0] && d === v[1] && /tfrac/.test(o) && !nah(w0, heron(...p))) throw new Error('Determinante passt nicht zu Heron'); return nah(w0, heron(...p)); }),
    'dreieck-punkte': (k) => { const p = punkte(k).map(alsP) as [P, P, P]; if (flaeche(p) <= 0) throw new Error('Umlaufsinn'); return glatt(heron(...p)); }, grundstueck: (k) => { const p = punkte(k).map(alsP) as [P, P, P]; const s = Number(k.m(/entspricht (\d+) m /)[0]); return glatt(heron(...(p.map(([x, y]) => [x * s, y * s] as P) as [P, P, P]))); },
    'viereck-zerlegen': (k) => { const [a, b, c, d] = punkte(k).map(alsP) as [P, P, P, P]; const v = [a, b, c, d]; if (!v.every((q, i) => kreuz(diff(q, v[(i + 1) % 4]!), diff(v[(i + 1) % 4]!, v[(i + 2) % 4]!)) > 0)) throw new Error('nicht konvex'); return glatt(heron(a, b, d) + heron(b, c, d)); },
  },
  'M07-WIN-01': {
    stufenwinkel: [GESUCHT, (k) => skizzenGrad(k)[0]!], wechselwinkel: [GESUCHT, (k) => skizzenGrad(k)[0]!], ergaenzungswinkel: [GESUCHT, zu180], 'dreieck-und-parallele': [GESUCHT, zu180],
    winkelbeziehung: opt((o, k) => { const s = k.skizze; const [a, b] = ['α', 'β'].map((z) => s.winkel.find((x) => x.beschriftung === z)!) as [SkizzenWinkel, SkizzenWinkel]; const mitte = (x: SkizzenWinkel): P => { const [m, p, q] = [pkt(s, x.scheitel), pkt(s, x.schenkel1), pkt(s, x.schenkel2)]; const [u, v] = [diff(m, p), diff(m, q)]; const e = (r: P): P => [r[0] / Math.hypot(...r), r[1] / Math.hypot(...r)]; const [f, g] = [e(u), e(v)]; return [f[0] + g[0], f[1] + g[1]]; };
      const [S, T] = [pkt(s, a.scheitel), pkt(s, b.scheitel)]; const seite = (x: SkizzenWinkel): number => Math.sign(kreuz(diff(S, T), mitte(x))); const innenwinkel = skalar(mitte(a), diff(S, T)) > 0; const innenB = skalar(mitte(b), diff(T, S)) > 0; const gleichSeite = seite(a) === seite(b);
      const ist = gleichSeite ? (innenwinkel === innenB ? 'Ergänzungswinkel' : 'Stufenwinkel') : innenwinkel === innenB ? 'Wechselwinkel' : 'keine'; return o === ist; }),
    'parallelitaet-pruefen': opt((o, k) => { const [a, b] = gradzahlen(k) as [W, W]; const typ = k.m(/Die (\S+)winkel α/)[0]!; const parallel = typ === 'Ergänzungs' ? gleich(plus(a, b), br(180)) : gleich(a, b); if (/^Ja/.test(o) !== parallel) return false; const grund = o.split('denn ')[1]!; if (/Zeichnung|sind Wechselwinkel/.test(grund)) return false; return typ === 'Ergänzungs' ? /zusammen/.test(grund) : new RegExp(`die ${typ}winkel sind`).test(grund); }),
  },
  'M07-WIN-02': {
    'viereck-innenwinkel': (k) => minus(br(360), summeVon(gradzahlen(k))), 'dreieck-innenwinkel': [GESUCHT, zu180], 'aussenwinkel-nebenwinkel': [GESUCHT, zu180], aussenwinkelsatz: [GESUCHT, (k) => summeVon(skizzenGrad(k))], 'aussenwinkel-umkehr': [GESUCHT, (k) => { const [a, , ] = skizzenGrad(k); const e = skizzenGrad(k).at(-1)!; return minus(e, a!); }],
    'gleichschenkliges-dreieck': (k) => { const g = gradzahlen(k)[0]!; return /Außenwinkel an einer Ecke der Basis/.test(k.p) ? minus(br(180), mal(br(2), minus(br(180), g))) : durch(minus(br(180), g), br(2)); },
    'winkel-gleichung': (k) => { const [g, d] = gradzahlen(k) as [W, W]; const rest = minus(br(180), g); if (/größer/.test(k.p)) return durch(minus(rest, d), br(2)); const n = /doppelt/.test(k.p) ? 2 : /dreimal/.test(k.p) ? 3 : /viermal/.test(k.p) ? 4 : NaN; return durch(rest, br(n + 1)); },
  },
  'M07-ORT-01': {
    ortslinie: opt((o, k) => o === (/von einem Punkt M genau/.test(k.p) ? 'Kreislinie' : /von einer Geraden g genau/.test(k.p) ? 'Parallelenpaar' : /zwei Punkten A und B/.test(k.p) ? 'Mittelsenkrechte' : 'Winkelhalbierendenpaar')),
    ortsbereich: opt((o, k) => o === (/näher am Punkt A/.test(k.p) ? 'Halbebene' : /Geraden g weniger/.test(k.p) ? 'Streifen zwischen zwei Parallelen' : /mehr als/.test(k.p) ? 'Kreisäußeres' : 'Kreisinneres')),
    'punkt-mittelsenkrechte': opt((o, k) => { const [a, b] = punkte(k).map(alsP) as [P, P]; const p = alsP(paar(o)); return nah(abstand(p, a), abstand(p, b)); }),
    winkelhalbierendenpaar: (k) => { const g = gradzahlen(k)[0]!; return /halbiert den stumpfen/.test(k.p) ? durch(minus(br(180), g), br(2)) : /halbiert den spitzen/.test(k.p) ? durch(g, br(2)) : minus(br(90), g); },
    'sachproblem-bereich': opt((o, k) => { const gerade = /geradlinig|geraden Bahnlinie/.test(k.p); const rand = /mindestens|höchstens/.test(k.p); const innenBereich = gerade || /höchstens|weniger als/.test(k.p); return o === (gerade ? `Streifen ${rand ? 'mit den' : 'ohne die'} beiden Parallelen` : `Kreis${innenBereich ? 'inneres' : 'äußeres'} ${rand ? 'mit' : 'ohne'} Kreislinie`); }),
  },
  'M07-ORT-02': {
    'gerade-und-kreis': opt((o, k) => { const [r, d] = zahlenAus(k.p) as [W, W]; return o === (gleich(r, d) ? 'Tangente' : kleiner(d, r) ? 'Sekante' : 'Passante'); }), // Gleich weit von drei Punkten: Mittelsenkrechten; gleich weit von drei Seiten: Winkelhalbierende.
    'umkreis-inkreis': opt((o, k) => { const ecken = /drei Häusern gleich weit|drei Dörfern gleich weit|drei Eckpunkte|drei Punkte auf dem alten Rand|Umkreismittelpunkt/.test(k.p); const seitig = /möglichst groß|drei Straßen, die ein Dreieck|drei Seiten den gleichen Abstand|alle drei Wände berühren|Inkreismittelpunkt/.test(k.p); if (ecken === seitig) throw new Error('Lage nicht beurteilt'); return (ecken ? /Mittelsenkrechten der (?:Seiten|Verbindungsstrecken)$/ : /Winkelhalbierenden (?:der Innenwinkel|an den Kreuzungen)$/).test(o); }),
    'thaleskreis-winkel': [GESUCHT, (k) => minus(br(90), skizzenGrad(k)[0]!)], 'tangente-winkel': [GESUCHT, (k) => minus(br(90), skizzenGrad(k)[0]!)], 'sehne-mittelpunktswinkel': [GESUCHT, '180-2*a'], 'thaleskreis-radius': [GESUCHT, (k) => durch(minus(br(180), gradzahlen(k)[0]!), br(2))],
  },
  'M07-ALG-01': {
    'gleichartig-erkennen': opt((o, k) => { const v = (t: string): W => { const b = buchstabe(t); return durch(wert(t, { [b]: 2 }), wert(t, { [b]: 1 })); }; const b = (t: string): string => buchstabe(t); return b(o) === b(k.f) && gleich(v(o), v(k.f)); }),
    zusammenfassen: (k) => { const [l, q] = seiten(k.f); const b = buchstabe(l); const x = wert(l, { [b]: 1 }); if (!gleich(wert(q.replace('\\square', `(${wText(x)})`), { [b]: 7 }), wert(l, { [b]: 7 }))) throw new Error('nicht gleichartig'); return x; }, koeffizient: (k) => { const b = buchstabe(k.f); return wert(k.f, { [b]: 1 }); },
    'multiplizieren-exponent': HOCHZAHL, 'gleichartige-glieder': optGleich, 'zusammenfassen-termwert': (k) => { const [b, x] = k.m(/für ([a-z]) = ([−-]?\d+)/) as [string, string]; return wert(k.f.replace(/^.*?=/, ''), { [b]: wert(x) }); }, 'klammer-potenzieren': optGleich, 'terme-multiplizieren': optGleich,
  },
  'M07-ALG-02': {
    'gleichung-zwei-schritte': LOESE, 'gleichung-beidseitig': LOESE, 'gleichung-zusammenfassen': LOESE, 'gleichung-bruchloesung': LOESE,
    'sachaufgabe-gleichung': (k) => { const z = zahlenAus(k.p); if (/^Lea/.test(k.p)) return k.r('(c-b)/a'); if (/^Ein Rechteck/.test(k.p)) return k.r('(b-2*a)/4'); if (/Verleih A/.test(k.p)) { const t = k.r('(c-a)/(b-d)'); return t; } const [a, b, c, d] = z as [W, W, W, W]; return /Zahl selbst/.test(k.p) ? durch(plus(b, c), minus(a, br(1))) : durch(plus(b, d), minus(a, c)); },
  },
  'M07-ALG-03': {
    'intervall-lesen': opt((o, k) => alsIntervall(o) === alsIntervall(k.f)),
    ...Object.fromEntries(['ungleichung-ein-schritt', 'ungleichung-zwei-schritte', 'inversionsgesetz', 'inversionsgesetz-zwei-schritte'].map((v) => [v, ((k) => ({ intervall: loeseUngleichung(k.f) })) as Regel])),
    'sachaufgabe-ungleichung': (k) => { const [a, b, c] = k.n as [number, number, number]; return br(/^Tim/.test(k.p) ? bis(0, 999).find((n) => a + b * n >= c)! : bis(0, 999).filter((n) => b + c * n <= a).at(-1)!); },
  },
  'M07-ALG-04': { 'sachaufgabe-anteil': ANTEIL, '*': LOESE },
  'M07-PRO-01': {
    preissenkung: 'a*(100-b)/100', preiserhoehung: 'a*(100+b)/100', 'verminderter-grundwert': 'b*100/(100-a)', 'vermehrter-grundwert': 'b*100/(100+a)', 'ohne-mehrwertsteuer': 'b*100/(100+a)', 'zwei-aenderungen': (k) => mal(zahlenAus(k.p)[0]!, prozentKette(k)),
  },
  'M07-ZIN-01': {
    jahreszinsen: 'a*b/100', kapital: 'b*100/a', zinssatz: 'b*100/a', 'kapital-aus-endbetrag': 'a*100/(100+b)', 'angebote-vergleichen': (k) => { const [K0, a, b] = k.z as [W, W, W]; const d = durch(mal(K0, minus(b, a)), br(100)); return num(d) < 0 ? mal(br(-1), d) : d; },
    begriffe: opt((o, k) => { const [K0, p, z] = k.z as [W, W, W]; if (!gleich(mal(K0, durch(p, br(100))), z)) throw new Error('Zinsen falsch'); const [x, e] = k.m(/Angabe ([\d,]+) (\S+?)\?/) as [string, string]; return o === (e === '%' ? 'Zinssatz' : gleich(wert(x), z) ? 'Zinsen' : 'Kapital'); }),
  },
  'M07-IND-01': {
    'indirekt-erkennen': opt((o) => zuordnungsArt(o) === 'indirekt'), zuordnungsart: opt((o, k) => o.startsWith(zuordnungsArt(k.p.split('vorliegt:')[1]!))), 'tabelle-ergaenzen': (k) => { const q = alleGleich(produkte(k)); const [x, y] = k.paare.find(([a, b]) => a === null || b === null)!; return durch(q, (x ?? y)!); },
    'hyperbel-ablesen': (k) => { const f = k.t.figure; if (f?.kind !== 'zuordnungsgraph') throw new Error('Graph'); const q = f.graphen[0]!.punkte[0]!; if (br(q.x) && !gleich(br(q.x), zahlenAus(k.p)[0]!)) throw new Error('anderer Punkt'); return glatt(q.y); }, 'hyperbel-produkt': (k) => { const f = k.t.figure; if (f?.kind !== 'zuordnungsgraph') throw new Error('Graph'); const q = f.graphen[0]!.punkte.find((x) => x.kennzeichen === 'P')!; return durch(glatt(q.x * q.y), zahlenAus(k.p)[0]!); },
    'fehler-in-tabelle': opt((o, k) => { const [x, y] = paar(o.replace('|', '\\mid')); const pr = k.paare.map(([a, b]) => mal(a!, b!)); const rest = k.paare.filter(([a]) => !gleich(a!, x)).map(([a, b]) => mal(a!, b!)); if (!k.paare.some(([a, b]) => gleich(a!, x) && gleich(b!, y))) return false; return rest.every((q) => gleich(q, rest[0]!)) && !pr.every((q) => gleich(q, rest[0]!)); }),
  },
  'M07-IND-02': {
    'sachaufgabe-vielfaches': 'a*b/c', 'sachaufgabe-dreisatz': 'a*b/c', busfahrt: 'a*b/(a-c)-b',
    'rest-des-vorrats': (k) => { const [n, t, s, d = br(1)] = zahlenAus(k.p) as [W, W, W, W?]; return durch(mal(n, minus(t, s)), /dazu/.test(k.p) ? plus(n, d) : minus(n, d)); },
  },
  'M07-DAT-01': {
    spannweite: (k) => { const d = sortiert(daten(k), (x) => x); return minus(d.at(-1)!, d[0]!); }, modalwert: (k) => { const d = daten(k); const h = d.map((x) => d.filter((y) => gleich(x, y)).length); const m = Math.max(...h); const s = d.filter((_, i) => h[i] === m); return alleGleich(s); }, zentralwert: (k) => median(daten(k)), 'zentralwert-gerade-anzahl': (k) => { const d = daten(k); if (d.length % 2) throw new Error('Anzahl ungerade'); return median(d); },
    'arithmetisches-mittel': (k) => mittel(daten(k)), 'fehlender-wert': (k) => { const d = daten(k); const n = wert(k.m(/aller (\d+) Werte/)[0]!); const m = wert(k.m(/ist ([−-]?\d+(?:,\d+)?)\. /)[0]!); if (d.length + 1 !== num(n)) throw new Error('Anzahl'); return minus(mal(n, m), summeVon(d)); },
    'mittel-haeufigkeitstabelle': (k) => mittel(k.paare.flatMap(([x, h]) => Array.from({ length: num(h!) }, () => x!))),
  },
  'M07-DAT-02': {
    'stichprobe-waehlen': opt((o) => urteil(o, PROBE_WAHR, PROBE_FALSCH)), 'stichprobe-aussage': opt((o) => urteil(o, STICH_WAHR, STICH_FALSCH)), 'diagramm-aussage': opt((o) => urteil(o, DIAG_WAHR, DIAG_FALSCH)),
    ausreisser: opt((o, k) => { const d = daten(k); const m = median(d); const a = mittel(d); if (!(num(a) > 1.3 * num(m))) throw new Error('kein Ausreißer'); return /^der Zentralwert/.test(o); }), 'gekuerzte-achse': '(b-c)/(a-c)', 'mittel-mit-neuem-wert': '(a*b+c)/(a+1)',
  },
  'M07-BEG-01': {
    'vorzeichen-einer-potenz': (k) => { const e = Number(/\^\{(\d+)\}/.exec(k.f)![1]); return belegung(`${e} negativen Faktoren`, e % 2 ? 'ungerade' : 'gerade', num(wert(k.f)) > 0 ? 'positiv' : 'negativ'); }, 'stufen-und-nebenwinkel': (k) => belegung('gleich groß', '180°', `${180 - num(gradzahlen(k)[0]!)}°`),
    produktgleich: (k) => belegung(alleGleich(produkte(k)), 'dasselbe Produkt', 'indirekt proportional'), 'ungleichung-umkehren': (k) => { const a = wert(k.f.split(/<|>|\\[lg]eq?/)[0]!, { x: 1 }); const s = loeseUngleichung(k.f); const g = belegung(wert(s.replace(/[\][]|-?inf|;/g, ''))); return belegung(a, 'kehrt sich das Ungleichheitszeichen um', `x ${/^\]-inf/.test(s) ? '<' : '>'} ${g}`); },
    umkreismittelpunkt: (k) => { const e = k.t.eingabe; if (e?.art !== 'luecken') throw new Error('Lücken'); const s = [...k.p.matchAll(/\[(\w)(\w)\]/g)].map((m) => [m[1]!, m[2]!]) as [[string, string], [string, string]]; const gem = s[0].find((x) => s[1].includes(x))!; const [u, v] = [s[0].find((x) => x !== gem)!, s[1].find((x) => x !== gem)!]; const passt = (id: string, x: string, y: string): boolean => { const f = e.bausteine.find((b) => b.id === id)!.formel ?? ''; const m = [...f.matchAll(/overline\{(\w)(\w)\}/g)].map((q) => [q[1]!, q[2]!].sort().join('')).sort(); return m.length === 2 && m.join() === [['M', x].sort().join(''), ['M', y].sort().join('')].sort().join(); };
      const ids = e.bausteine.map((b) => b.id); const zul = ids.filter((i) => passt(i, s[0][0], s[0][1])).flatMap((a) => ids.filter((i) => passt(i, s[1][0], s[1][1])).flatMap((b) => ids.filter((i) => passt(i, u, v)).flatMap((c) => e.bausteine.filter((x) => x.text === 'Mittelsenkrechten').map((d) => [a, b, c, d.id].map((i) => e.bausteine.find((x) => x.id === i)!.text).join('¦'))))); return zul; },
    aussenwinkel: (k) => { const [a, b] = gradzahlen(k) as [W, W]; return belegung('180°', `${180 - num(a) - num(b)}°`, 'Nebenwinkel', 'α + β'); },
  },
  'M07-ERG-01': {
    'hyperbelast-erkennen': opt((_, _k, f) => { if (f?.kind !== 'zuordnungsgraph') throw new Error('Graph'); return f.graphen[0]!.verbindung === 'hyperbelast'; }),
    'ortsbereich-zum-bild': opt((o, k) => { const s = k.skizze; if (s.kreise.some((x) => x.flaeche)) return /weniger weit von M/.test(o); const v = s.polygone[0]!.punkte.map((n) => pkt(s, n)); const xs = v.map((q) => q[0]); if (s.linien.some((l) => l.name === 'm')) { const [a, b, m] = [pkt(s, 'A'), pkt(s, 'B'), linie(k, 'm')]; if (!nah(abstandGerade(a, m), abstandGerade(b, m)) || !nah(skalar(diff(a, b), diff(...m)), 0)) throw new Error('m ist nicht die Mittelsenkrechte'); const ys = v.map((q) => q[1]); const drin = (q: P): boolean => q[0] > Math.min(...xs) && q[0] < Math.max(...xs) && q[1] > Math.min(...ys) && q[1] < Math.max(...ys); if (drin(a) === drin(b)) throw new Error('Halbebene'); return o === (drin(a) ? 'Alle Punkte, die näher am Punkt A liegen als am Punkt B' : 'Alle Punkte, die näher am Punkt B liegen als am Punkt A'); } return /Geraden g höchstens/.test(o); }),
    'umkreis-inkreis-abstand': (k) => { const [a, b] = zahlenAus(k.p) as [W, W]; return /Umkreis/.test(k.p) ? plus(mal(br(2), a), b) : durch(mal(a, b), br(2)); },
    'punkt-im-ortsbereich': opt((o, k) => { const m = alsP(punkte(k)[0]!); const r = num(wert(k.m(/weniger als (\d+) cm/)[0]!)); const p = alsP(paar(o)); return (/^Die Gerade/.test(k.p) ? Math.abs(p[1] - m[1]) : abstand(p, m)) < r - 1e-9; }),
  },
  'M07-MUS-01': {
    umfangsterm: opt((o, k) => { const [d, f] = zahlenAus(k.p) as [W, W]; return gleichwertig(o, `2\\cdot(x+${wText(f)}\\cdot x${/kleiner|kürzer/.test(k.p) ? '-' : '+'}${wText(d)})`); }),
    'ungleichung-zum-text': opt((o, k) => { const [a, b, c] = k.n as [number, number, number]; const kl = /^Die Klasse/.test(k.p); const re = /^(.*?)(\\leq|\\geq|<|>)(.*)$/.exec(o)!; const [m, f] = kl ? [c, b] : [c, b]; return gleichwertig(re[1]!, `${m}\\cdot x+${f}`) && gleich(wert(re[3]!), br(a)) && rel(o) === (kl ? '>=' : '<='); }),
    'term-zum-plattenmuster': opt((o, k) => { const { erste, plus: p } = platten(k); return gleichwertig(o, `${p}\\cdot(x-1)+${erste}`); }), 'groesste-figur': (k) => { const { erste, plus: p } = platten(k); return br(bis(1, 500).filter((n) => erste + p * (n - 1) <= k.n.at(-1)!).at(-1)!); },
    zahlentrick: (k) => alleGleich([0, 1, 5, -3].map((x) => trick(k.p, br(x)))), 'zahlentrick-umkehren': (k) => { const e = wert(k.m(/erhält ([−-]?\d+)/)[0]!); const x = bis(-200, 200).filter((n) => gleich(trick(k.p.split(/ \S+ erhält/)[0]!, br(n)), e)); if (x.length !== 1) throw new Error('nicht eindeutig'); return br(x[0]!); },
  },
  'M07-FEH-01': {
    'falsche-termumformung': opt((o) => !gleichwertig(...seiten(o))), 'falsche-potenzregel': opt((o) => { const [l, r] = seiten(o); return ![2, 3, 5].every((x) => gleich(wert(l, { x }), wert(r, { x }))); }),
    'gleichung-mit-minusklammer': zeileOpt((k) => loesungszeile(k.f, (z) => wText(loeseLinear(z) as W))), 'ungleichung-umformen': zeileOpt((k) => loesungszeile(k.f, loeseUngleichung)),
  },
  'M07-RUE-01': {
    'exponent-gesucht': HOCHZAHL, 'verwischte-zahl': (k) => { const x = wert(k.m(/x = ([−-]?\d+)/)[0]!); const [l, r] = seiten(k.f); const d = (q: number): W => minus(wert(l.replace('\\square', `(${q})`), { x }), wert(r.replace('\\square', `(${q})`), { x })); return durch(mal(br(-1), d(0)), minus(d(1), d(0))); },
    'exponent-im-potenzgesetz': HOCHZAHL, 'erst-rauf-dann-runter': (k) => mal(br(100), prozentKette(k)),
  },
};

const AUSNAHMEN: Ausnahmen = {
  falscheKette: /M07-DET-01\|grundstueck/, // „1 FE ≙ 2 m · 2 m“: Maßstab, keine Gleichheit
  ohneAntwort: /ZEH-01\|kurzzeichen|PAR-01\|aussage|WIN-01\|parallelitaet|IND-01\|(?:indirekt-erkennen|fehler-in)|DAT-02\|(?:stichprobe-aussage|diagramm-aussage|ausreisser)|M07-FEH-01/,
};
kontrolliere([7], REGELN7, AUSNAHMEN, 100);
