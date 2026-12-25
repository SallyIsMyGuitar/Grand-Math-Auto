// BU-5: Rückwärts rechnen und Alltag für Zahlenheim (Jgst. 5 und 6) und Termstadt (Jgst. 7). Fachlich abgenommen (BU-F1).
import { dt, dx, familie, felder, kl, summe, z, zahl, ziehe } from '../grundwissen/bau';

/** Centbetrag als Text: ganze Eurobeträge ohne Nachkommastellen. */
const euro = (ct: number): string => `${ct % 100 === 0 ? ct / 100 : dt(ct, 2, true)} €`;

export const m05rue01 = familie('M05-RUE-01', 'RS-M5-LB2', 5, [
  {
    ausgangszahl: (r) => {
      const [a, e] = ziehe(r, (t) => [t.int(-40, 40), t.int(-40, 40)] as const, ([p, q]) => Math.abs(p) > 5 && Math.abs(q) > 5 && Math.abs(q - p) > 2);
      return {
        params: { a, e },
        text: 'Welche Zahl gehört in das Kästchen?',
        formel: `\\square + ${kl(a)} = ${e}`,
        antwort: zahl(e - a),
        tipps: ['Rechne vom Ergebnis aus rückwärts.', 'Die Umkehrung der Addition ist die Subtraktion.'],
        loesung: [['Umkehraufgabe:', `${e} - ${kl(a)} = ${e - a}`], ['Probe:', `${e - a} + ${kl(a)} = ${e}`]],
      };
    },
    'aenderung-gesucht': (r) => {
      const [a, b, steigt] = ziehe(r, (t) => [t.int(-15, -2), t.int(3, 14), t.bool()] as const, ([p, q]) => q - p >= 8);
      const [von, bis] = steigt ? [a, b] : [b, a];
      return {
        params: { von, bis },
        text: `${steigt ? 'Am Morgen' : 'Am Mittag'} zeigt das Thermometer ${z(von)} °C, ${steigt ? 'am Mittag' : 'in der Nacht'} ${z(bis)} °C. Um wie viel Grad ist die Temperatur ${steigt ? 'gestiegen' : 'gesunken'}?`,
        antwort: zahl(b - a),
        tipps: ['Stelle dir beide Temperaturen auf der Zahlengeraden vor. Wie weit liegen sie auseinander?', 'Zähle zuerst den Abstand bis 0 °C, dann den Rest.'],
        loesung: [['Höhere minus tiefere Temperatur:', `${b} - (${a}) = ${b - a}`], `Die Temperatur ist um ${b - a} Grad ${steigt ? 'gestiegen' : 'gesunken'}.`],
      };
    },
  },
  {
    ausgangszustand: (r) => {
      const [i, d, e, hoch] = ziehe(r, (t) => [t.int(0, 2), t.int(3, 18), t.int(-20, 9), t.bool()] as const, ([s, p, q, h]) => {
        const start = h ? q - p : q + p;
        return s === 1 ? q <= -2 && start <= -2 : s === 2 ? q !== 0 && start !== 0 && Math.abs(q) <= 9 && Math.abs(start) <= 9 : q !== 0 && Math.abs(start) >= 2;
      });
      const start = hoch ? e - d : e + d;
      const text = [
        `Die Temperatur ist in den letzten Stunden um ${d} Grad ${hoch ? 'gestiegen' : 'gesunken'}. Jetzt sind es ${z(e)} °C. Wie viel Grad Celsius waren es vorher?`,
        `Ein Tauchroboter ist ${d} m ${hoch ? 'aufgestiegen' : 'gesunken'}. Jetzt ist er auf der Höhe ${z(e)} m, die Wasseroberfläche liegt bei 0 m. Auf welcher Höhe in m war er vorher?`,
        `Ein Aufzug ist ${d} Stockwerke nach ${hoch ? 'oben' : 'unten'} gefahren. Jetzt hält er im Stockwerk ${z(e)}. Das Erdgeschoss hat die Nummer 0. In welchem Stockwerk ist er losgefahren?`,
      ][i]!;
      return {
        params: { i, d, e, hoch },
        text,
        antwort: zahl(start),
        tipps: ['Gesucht ist der Zustand am Anfang. Gehe vom Ende aus zurück.', `Mache die Veränderung rückgängig: Aus ${hoch ? 'plus wird minus' : 'minus wird plus'}.`],
        loesung: [['Rückwärts rechnen:', `${e} ${hoch ? '-' : '+'} ${d} = ${start}`], ['Probe:', `${start} ${hoch ? '+' : '-'} ${d} = ${e}`]],
      };
    },
    'faktor-oder-dividend': (r) => {
      const [a, b, mal] = ziehe(r, (t) => [t.int(-12, 12), t.int(-15, 15), t.bool()] as const, ([p, q]) => Math.abs(p) >= 3 && Math.abs(q) >= 3 && (p < 0 || q < 0));
      return {
        params: { a, b, mal },
        text: 'Welche Zahl gehört in das Kästchen?',
        formel: mal ? `\\square \\cdot ${kl(a)} = ${a * b}` : `\\square : ${kl(a)} = ${b}`,
        antwort: zahl(mal ? b : a * b),
        tipps: ['Rechne mit der Umkehraufgabe.', 'Bestimme zuerst das Vorzeichen, dann den Betrag.'],
        loesung: mal
          ? [['Umkehraufgabe:', `${a * b} : ${kl(a)} = ${b}`], ['Probe:', `${b} \\cdot ${kl(a)} = ${a * b}`]]
          : [['Umkehraufgabe:', `${b} \\cdot ${kl(a)} = ${a * b}`], ['Probe:', `${a * b} : ${kl(a)} = ${b}`]],
      };
    },
  },
  {
    rueckwaertskette: (r) => {
      // Gesuchte Zahl x: (x · m + s) : t = e
      const [x, m, s, t, e] = ziehe(r, (q) => {
        const [g, f, h, d] = [q.int(-12, 12), q.int(-6, 6), q.int(-30, 30), q.int(2, 6)] as const;
        return [g, f, h, d, (g * f + h) / d] as const;
      }, ([g, f, h, , w]) => Number.isInteger(w) && Math.abs(g) >= 2 && Math.abs(f) >= 2 && Math.abs(h) >= 3 && Math.abs(w) >= 2 && (g < 0 || f < 0));
      return {
        params: { m, s, t, e },
        text: `Ich denke mir eine Zahl. Ich multipliziere sie mit ${z(m)}, ${s > 0 ? 'addiere' : 'subtrahiere'} dann ${Math.abs(s)} und dividiere das Ergebnis durch ${t}. So erhalte ich ${z(e)}. Wie heißt meine Zahl?`,
        antwort: zahl(x),
        tipps: ['Beginne beim Ergebnis und mache den letzten Schritt zuerst rückgängig.', `Rechne in dieser Reihenfolge: mal ${t}, dann ${s > 0 ? 'minus' : 'plus'} ${Math.abs(s)}, dann geteilt durch ${z(m)}.`],
        loesung: [['Division rückgängig machen:', `${e} \\cdot ${t} = ${e * t}`], [`${s > 0 ? 'Addition' : 'Subtraktion'} rückgängig machen:`, `${e * t} ${s > 0 ? '-' : '+'} ${Math.abs(s)} = ${e * t - s}`], ['Multiplikation rückgängig machen:', `${e * t - s} : ${kl(m)} = ${x}`]],
      };
    },
    'kontostand-am-anfang': (r) => {
      const [n, a, b, e] = ziehe(r, (t) => [t.int(2, 4), 5 * t.int(3, 12), 10 * t.int(4, 15), 5 * t.int(-16, 12)] as const, ([k, p, q, f]) => {
        const start = f + k * p - q;
        return f !== 0 && start !== 0 && Math.abs(start) <= 150 && (f < 0 || start < 0) && k * p !== q;
      });
      const start = e + n * a - b;
      return {
        params: { n, a, b, e },
        text: `Auf ein Konto werden ${b} € eingezahlt. Danach werden ${n}-mal je ${a} € abgebucht. Jetzt beträgt der Kontostand ${z(e)} €. Wie viel Euro betrug er am Anfang? Ein Minuszeichen bedeutet Schulden.`,
        antwort: zahl(start),
        tipps: ['Gehe vom jetzigen Kontostand aus zurück: Zuletzt wurde abgebucht.', 'Addiere alle Abbuchungen wieder und subtrahiere dann die Einzahlung.'],
        loesung: [['Abbuchungen zusammen in Euro:', `${n} \\cdot ${a} = ${n * a}`], ['Vor den Abbuchungen:', `${e} + ${n * a} = ${e + n * a}`], ['Vor der Einzahlung:', `${e + n * a} - ${b} = ${start}`], `Am Anfang betrug der Kontostand ${z(start)} €.`],
      };
    },
  },
]);

/** Uhrzeit aus Minuten seit Mitternacht. */
const uhr = (min: number): readonly [number, number] => [Math.floor((((min % 1440) + 1440) % 1440) / 60), ((min % 60) + 60) % 60];
const uhrText = (min: number): string => `${uhr(min)[0]}:${String(uhr(min)[1]).padStart(2, '0')} Uhr`;
/** Minuten mit zwei Ziffern, damit die Eingabe eindeutig ist. */
const zweistellig = (min: number): boolean => uhr(min)[1] >= 10;
const dauerText = (min: number): string => `${Math.floor(min / 60)} h ${min % 60} min`;

export const m05alt01 = familie('M05-ALT-01', 'RS-M5-LB4', 5, [
  {
    'dauer-am-fahrplan': (r) => {
      const [ab, dauer] = ziehe(r, (t) => [t.int(6 * 60, 19 * 60), t.int(65, 170)] as const, ([p, q]) => q % 60 >= 10 && uhr(p + q)[1] < uhr(p)[1]);
      const an = ab + dauer;
      const was = r.pick(['Ein Zug', 'Ein Reisebus', 'Ein Ausflugsschiff'] as const);
      const bisVoll = 60 - uhr(ab)[1];
      return {
        params: { ab, an },
        text: `${was} fährt um ${uhrText(ab)} ab und kommt um ${uhrText(an)} an. Wie viele Minuten dauert die Fahrt?`,
        antwort: zahl(dauer),
        tipps: ['Rechne schrittweise: zuerst bis zur nächsten vollen Stunde.', 'Eine Stunde hat 60 Minuten, nicht 100.'],
        loesung: [`Bis ${uhrText(ab + bisVoll)} sind es ${bisVoll} min.`, `Von ${uhrText(ab + bisVoll)} bis ${uhrText(an)} sind es ${dauer - bisVoll} min.`, ['Zusammen in min:', `${bisVoll} + ${dauer - bisVoll} = ${dauer}`]],
      };
    },
  },
  {
    'ankunft-nach-mitternacht': (r) => {
      const [ab, dauer] = ziehe(r, (t) => [t.int(20 * 60, 23 * 60 + 50), t.int(130, 560)] as const, ([p, q]) => p + q > 1500 && q % 60 >= 10 && uhr(p)[1] >= 5 && uhr(p)[1] + (q % 60) > 60 && zweistellig(p + q));
      const an = ab + dauer;
      const [h, m] = uhr(an);
      const bis = 1440 - ab;
      return {
        params: { ab, dauer },
        text: `Ein Nachtzug fährt um ${uhrText(ab)} ab und ist ${dauerText(dauer)} unterwegs. Wann kommt er am nächsten Tag an?`,
        antwort: felder([['Stunden:'], h], [['Minuten:'], m]),
        tipps: ['Rechne zuerst aus, wie lange der Zug bis Mitternacht fährt.', 'Nach Mitternacht beginnt die Zählung wieder bei 0:00 Uhr.'],
        loesung: [`Bis Mitternacht sind es ${dauerText(bis)}.`, `Es bleiben ${dauerText(dauer - bis)}.`, `Der Zug kommt um ${uhrText(an)} an.`],
      };
    },
  },
  {
    'spaetestens-losgehen': (r) => {
      const [beginn, weg, bus, puffer] = ziehe(r, (t) => [t.int(8, 19) * 60 + t.pick([0, 15, 30]), t.int(6, 18), t.int(17, 48), t.pick([10, 15, 20])] as const, ([b, w, f, p]) => zweistellig(b - w - f - p) && uhr(b)[0] !== uhr(b - w - f - p)[0]);
      const summeMin = weg + bus + puffer;
      const los = beginn - summeMin;
      const was = r.pick(['Ein Fußballspiel', 'Eine Theatervorstellung', 'Eine Stadtführung'] as const);
      return {
        params: { beginn, weg, bus, puffer },
        text: `${was} beginnt um ${uhrText(beginn)}. Du willst ${puffer} min vorher da sein. Zur Haltestelle gehst du ${weg} min, der Bus wartet dort schon und fährt ${bus} min bis zum Ziel. Wann musst du spätestens losgehen?`,
        antwort: felder([['Stunden:'], uhr(los)[0]], [['Minuten:'], uhr(los)[1]]),
        tipps: ['Addiere zuerst alle Zeiten, die du vor dem Beginn brauchst.', 'Rechne vom Beginn aus zurück. Gehe zuerst bis zur vollen Stunde.'],
        loesung: [['Benötigte Zeit in min:', `${weg} + ${bus} + ${puffer} = ${summeMin}`], `${uhrText(beginn)} minus ${summeMin} min ergibt ${uhrText(los)}.`, `Du musst spätestens um ${uhrText(los)} losgehen.`],
      };
    },
  },
]);

export const m06alt01 = familie('M06-ALT-01', 'RS-M6-LB6', 6, [
  {
    'guenstigere-packung': (r) => {
      const ware = r.pick(['Müsli', 'Nudeln', 'Reis', 'Haferflocken'] as const);
      const [ga, gb, pa, pb] = ziehe(r, (t) => {
        const [g, h] = t.pick([[2, 5], [3, 5], [4, 5], [5, 8], [4, 10], [5, 7], [3, 8], [6, 10]] as const);
        return [g, h, t.int(20, 60), t.int(20, 60)] as const;
      }, ([g, h, p, q]) => Math.abs(p - q) <= 6 && g * p < h * q && (g * p) % 5 === 0 && (h * q) % 5 === 0);
      const antwort = pa < pb ? 'Packung A' : pa > pb ? 'Packung B' : 'Beide sind gleich günstig.';
      return {
        params: { ga: ga * 100, gb: gb * 100, ca: ga * pa, cb: gb * pb },
        text: `${ware} gibt es in zwei Größen. Packung A: ${ga * 100} g für ${euro(ga * pa)}. Packung B: ${gb * 100} g für ${euro(gb * pb)}. Welche Packung ist im Vergleich günstiger?`,
        antwort: { art: 'auswahl', geordnet: true, optionen: ['Packung A', 'Packung B', 'Beide sind gleich günstig.'].map((text) => ({ text, correct: text === antwort })) },
        tipps: ['Vergleichen kannst du nur Preise für die gleiche Menge.', 'Berechne für beide Packungen den Preis für 100 g.'],
        loesung: [['100 g aus Packung A in Cent:', `${ga * pa} : ${ga} = ${pa}`], ['100 g aus Packung B in Cent:', `${gb * pb} : ${gb} = ${pb}`], pa === pb ? 'Beide sind gleich günstig.' : `${antwort} ist günstiger.`],
      };
    },
  },
  {
    'ersparnis-in-prozent': (r) => {
      const [n, e, p] = ziehe(r, (t) => [t.pick([4, 5, 6, 8, 10, 12]), 5 * t.int(8, 50), t.pick([5, 10, 15, 20, 25, 30])] as const, ([k, c, q]) => (k * c) % 100 === 0 && (k * c * q) % 500 === 0);
      const [einzeln, spart] = [n * e, (n * e * p) / 100];
      const [stueck, pack] = r.pick([['Flasche Saft', 'Flaschen'], ['Dose Farbe', 'Dosen'], ['Packung Tennisbälle', 'Packungen']] as const);
      return {
        params: { n, e, preis: einzeln - spart },
        text: `Eine einzelne ${stueck} kostet ${euro(e)}. Im Vorteilspack kosten ${n} ${pack} zusammen ${euro(einzeln - spart)}. Wie viel Prozent sparst du mit dem Vorteilspack gegenüber dem Einzelkauf?`,
        antwort: zahl(p),
        tipps: [`Berechne zuerst, was ${n} einzelne ${pack} kosten.`, 'Der Grundwert ist der Preis beim Einzelkauf.'],
        loesung: [['Einzelkauf in Euro:', `${n} \\cdot ${dx(e, 2)} = ${einzeln / 100}`], ['Ersparnis in Euro:', `${einzeln / 100} - ${dx(einzeln - spart, 2)} = ${dx(spart, 2)}`], ['Anteil am Einzelkauf:', `${dx(spart, 2)} : ${einzeln / 100} = ${dx(p, 2)} = ${p}\\,\\%`]],
      };
    },
  },
  {
    'rabatt-auf-rabatt': (r) => {
      const [p, q] = [10 * r.int(1, 6), 10 * r.int(1, 5)];
      const was = r.pick(['Eine Jacke', 'Ein Rucksack', 'Ein Zelt', 'Ein Paar Laufschuhe'] as const);
      const rest = ((100 - p) * (100 - q)) / 100;
      return {
        params: { p, q },
        text: `${was} ist um ${p} % reduziert. An der Kasse gibt es auf den reduzierten Preis noch einmal ${q} % Rabatt. Wie viel Prozent Rabatt sind das insgesamt auf den ursprünglichen Preis?`,
        antwort: zahl(100 - rest),
        tipps: ['Nimm als ursprünglichen Preis 100 € an und rechne Schritt für Schritt.', `Der zweite Rabatt bezieht sich auf den schon reduzierten Preis. Deshalb darfst du ${p} % und ${q} % nicht einfach addieren.`],
        loesung: [['Nach dem ersten Rabatt von 100 €:', `100 - ${p} = ${100 - p}`], ['Zweiter Rabatt in Euro:', `${100 - p} \\cdot ${dx(q, 2)} = ${dx((100 - p) * q, 2)}`], ['Endpreis in Euro:', `${100 - p} - ${dx((100 - p) * q, 2)} = ${rest}`], `Insgesamt sind es ${100 - rest} % Rabatt.`],
      };
    },
  },
]);

export const m07rue01 = familie('M07-RUE-01', 'RS-M7-LB1', 7, [
  {
    'exponent-gesucht': (r) => {
      const [b, n] = r.pick([[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 4], [4, 3], [5, 3], [10, 4], [-2, 3], [-2, 4], [-2, 5], [-2, 6], [-3, 3], [-3, 4], [-4, 3], [-5, 3], [-10, 3]] as const);
      return {
        params: { b, n },
        text: 'Welche natürliche Zahl gehört in das Kästchen?',
        formel: `${b < 0 ? `(${b})` : b}^{\\square} = ${b ** n}`,
        antwort: zahl(n),
        tipps: ['Wie oft musst du die Basis als Faktor aufschreiben, damit das Ergebnis herauskommt?', b < 0 ? 'Achte auch auf das Vorzeichen: Bei einer negativen Basis entscheidet der Exponent darüber.' : 'Berechne nacheinander die Potenzen mit den Exponenten 2, 3, 4 und so weiter.'],
        loesung: [['Als Produkt schreiben:', `${b ** n} = ${Array.from({ length: n }, (_, i) => (i === 0 ? String(b) : kl(b))).join(' \\cdot ')}`], `Das sind ${n} gleiche Faktoren. Der Exponent ist ${n}.`],
      };
    },
  },
  {
    'exponent-im-potenzgesetz': (r) => {
      const [m, e, mal] = ziehe(r, (t) => [t.int(-6, 9), t.int(-6, 9), t.bool()] as const, ([p, q, w]) => ![0, 1].includes(p) && ![0, 1].includes(q) && Math.abs(w ? q - p : p - q) >= 2);
      const v = r.pick(['a', 'b', 'x'] as const);
      const n = mal ? e - m : m - e;
      return {
        params: { m, e, mal },
        text: `Welche ganze Zahl gehört in das Kästchen (${v} ≠ 0)?`,
        formel: `${v}^{${m}} ${mal ? '\\cdot' : ':'} ${v}^{\\square} = ${v}^{${e}}`,
        antwort: zahl(n),
        tipps: [`Bei gleicher Basis werden die Exponenten beim ${mal ? 'Multiplizieren addiert' : 'Dividieren subtrahiert'}.`, 'Stelle eine Gleichung nur mit den Exponenten auf.'],
        loesung: [['Gleichung für die Exponenten:', `${m} ${mal ? '+' : '-'} n = ${e}`], ['Umstellen:', mal ? `n = ${e} - ${kl(m)} = ${n}` : `n = ${m} - ${kl(e)} = ${n}`]],
      };
    },
    'verwischte-zahl': (r) => {
      const [a, c, d, x, b] = ziehe(r, (t) => {
        const [p, q, s, w] = [t.int(3, 9), t.int(2, 6), t.int(-12, 15), t.int(-6, 8)] as const;
        return [p, q, s, w, q * w + s - p * w] as const;
      }, ([p, q, s, w, k]) => p > q && Math.abs(w) >= 2 && Math.abs(s) >= 2 && Math.abs(k) >= 2);
      return {
        params: { a, c, d, x },
        text: `In der Gleichung ist eine Zahl verwischt. Du weißt aber: Die Lösung ist x = ${z(x)}. Welche Zahl gehört in das Kästchen?`,
        formel: `${a}x + \\square = ${summe([c, 'x'], [d, ''])}`,
        antwort: zahl(b),
        tipps: ['Setze die Lösung für x auf beiden Seiten ein.', 'Berechne zuerst den Wert der rechten Seite.'],
        loesung: [['Rechte Seite:', `${c} \\cdot ${kl(x)} ${d < 0 ? '-' : '+'} ${Math.abs(d)} = ${c * x + d}`], ['Linke Seite ohne die verwischte Zahl:', `${a} \\cdot ${kl(x)} = ${a * x}`], ['Verwischte Zahl:', `${c * x + d} - ${kl(a * x)} = ${b}`]],
      };
    },
  },
  {
    'erst-rauf-dann-runter': (r) => {
      const [p, q] = ziehe(r, (t) => [10 * t.int(1, 6), 10 * t.int(1, 5)] as const, ([a, b]) => (100 + a) * (100 - b) !== 10000);
      const was = r.pick(['Der Preis eines Fahrrads', 'Der Preis einer Konzertkarte', 'Der Preis eines Smartphones'] as const);
      const rest = ((100 + p) * (100 - q)) / 100;
      return {
        params: { p, q },
        text: `${was} wird zuerst um ${p} % erhöht und danach um ${q} % gesenkt. Wie viel Prozent des ursprünglichen Preises beträgt der neue Preis?`,
        antwort: zahl(rest),
        tipps: ['Der zweite Prozentsatz bezieht sich auf den schon erhöhten Preis.', ['Verkette beide Änderungsfaktoren:', `${dx(100 + p, 2)} \\cdot ${dx(100 - q, 2)}`]],
        loesung: [['Erhöhung und Senkung nacheinander:', `${dx(100 + p, 2)} \\cdot ${dx(100 - q, 2)} = ${dx(rest, 2)}`], ['In Prozent:', `${dx(rest, 2)} = ${rest}\\,\\%`], p === q ? 'Obwohl beide Prozentsätze gleich sind, ist der Preis am Ende niedriger als am Anfang.' : `Der neue Preis beträgt ${rest} % des ursprünglichen Preises.`],
      };
    },
  },
]);
