// M05-FIG-02: Parallel, senkrecht, Schnittpunkt erkennen und notieren; Abstand eines Punktes von einer Geraden
// (GW5-25, GW5-26, Herr Winkel). LehrplanPLUS Realschule 5, Lernbereich 3. Abstand nur im Gitter ablesen (kein Messen).
//
// Niveau 1: Lage zweier Geraden benennen (Wort); Abstand eines Punktes von einer waagrechten/senkrechten Geraden.
// Niveau 2: richtige Schreibweise mit ∥ und ⊥ für drei Geraden wählen; Abstand zweier paralleler Geraden.
// Niveau 3: Punkt mit vorgegebenem Abstand wählen; Schreibweise mit Verneinung (∦, ⊥ durchgestrichen).

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, punkt, satz, skizze, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-FIG-02';

type V = readonly [number, number];
const RICHTUNGEN: readonly V[] = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [2, -1], [1, -2], [3, 1], [1, 3]];

const parallel = (a: V, b: V): boolean => a[0] * b[1] - a[1] * b[0] === 0;
const senkrecht = (a: V, b: V): boolean => a[0] * b[0] + a[1] * b[1] === 0;
const lot = (a: V): V => [-a[1], a[0]];

type Rel = 'parallel' | 'senkrecht' | 'weder';

/** Zwei bzw. drei Geraden durch Gitterpunkte in einem Bereich von etwa 10 × 8 Kästchen. */
function geraden(rand: RandomSource, rels: readonly Rel[]): { dirs: V[]; basis: V[] } {
  const g = rand.pick(RICHTUNGEN);
  const dirs: V[] = [g];
  for (const rel of rels) {
    if (rel === 'parallel') dirs.push(g);
    else if (rel === 'senkrecht') dirs.push(lot(g));
    else dirs.push(rand.pick(RICHTUNGEN.filter((d) => !parallel(d, g) && !senkrecht(d, g) && dirs.every((e) => !parallel(d, e)))));
  }
  const basis: V[] = [];
  for (let i = 0; i < dirs.length; i++) {
    for (let v = 0; v < 40; v++) {
      const p: V = [rand.int(2, 6), rand.int(2, 5)];
      // Parallele Geraden dürfen nicht zusammenfallen und sollen mindestens zwei Kästchen auseinander liegen.
      const ok = basis.every((q, j) => {
        if (!parallel(dirs[i]!, dirs[j]!)) return true;
        const d = dirs[i]!;
        const quer = Math.abs((p[0] - q[0]) * d[1] - (p[1] - q[1]) * d[0]) / Math.hypot(d[0], d[1]);
        return quer >= 1.9;
      });
      if (ok) {
        basis.push(p);
        break;
      }
    }
    if (basis.length === i) basis.push([i * 3, 0]);
  }
  return { dirs, basis };
}

const NAMEN = ['g', 'h', 'k'];

function figurGeraden(dirs: readonly V[], basis: readonly V[]) {
  const punkte = dirs.flatMap((d, i) => [punkt(`P${i}`, basis[i]![0], basis[i]![1], false), punkt(`Q${i}`, basis[i]![0] + d[0], basis[i]![1] + d[1], false)]);
  // Bereich festlegen: unsichtbare Eckpunkte.
  punkte.push(punkt('R0', -1, -1, false), punkt('R1', 9, 8, false));
  return skizze({
    raster: true,
    punkte,
    linien: dirs.map((_, i) => ({ von: `P${i}`, bis: `Q${i}`, art: 'gerade' as const, name: NAMEN[i]!, stil: 'normal' as const })),
  });
}

function relation(a: V, b: V): Rel {
  return parallel(a, b) ? 'parallel' : senkrecht(a, b) ? 'senkrecht' : 'weder';
}

const WORT: Record<Rel, string> = { parallel: 'parallel zueinander', senkrecht: 'senkrecht zueinander', weder: 'weder parallel noch senkrecht zueinander' };

const LOESUNG: Record<Rel, string> = {
  parallel: 'g und h verlaufen in die gleiche Richtung und schneiden sich nicht.',
  senkrecht: 'g und h schneiden sich im rechten Winkel.',
  weder: 'g und h schneiden sich, aber nicht im rechten Winkel.',
};

function lageWort(rand: RandomSource): ZwDraft {
  const rel = rand.pick(['parallel', 'senkrecht', 'weder'] as const);
  const { dirs, basis } = geraden(rand, [rel]);
  return {
    variant: 'lage-wort',
    params: { dirs: dirs.map((d) => [...d]), basis: basis.map((b) => [...b]) },
    prompt: 'Wähle aus: Wie liegen die Geraden g und h zueinander?',
    figure: figurGeraden(dirs, basis),
    antwort: { art: 'auswahl', optionen: optionen(`g und h sind ${WORT[rel]}.`, (Object.keys(WORT) as Rel[]).filter((r) => r !== rel).map((r) => `g und h sind ${WORT[r]}.`)) },
    hint1: { text: 'Parallele Geraden haben überall den gleichen Abstand und schneiden sich nie. Senkrechte Geraden schneiden sich im rechten Winkel.', formula: null },
    hint2: { text: 'Zähle im Gitter: Wie viele Kästchen geht jede Gerade nach rechts, wie viele nach oben oder unten?', formula: null },
    solution: [satz(LOESUNG[rel]), satz(`g und h sind ${WORT[rel]}.`)],
  };
}

interface Aussage {
  readonly formel: string;
  readonly text: string;
  readonly wahr: boolean;
}

function aussagen(dirs: readonly V[], mitVerneinung: boolean, nurVerneinung = false): Aussage[] {
  const out: Aussage[] = [];
  for (let i = 0; i < dirs.length; i++) {
    for (let j = i + 1; j < dirs.length; j++) {
      const [a, b] = [NAMEN[i]!, NAMEN[j]!];
      const r = relation(dirs[i]!, dirs[j]!);
      if (!nurVerneinung) {
        out.push({ formel: `${a} \\parallel ${b}`, text: `${a} ∥ ${b}`, wahr: r === 'parallel' });
        out.push({ formel: `${a} \\perp ${b}`, text: `${a} ⊥ ${b}`, wahr: r === 'senkrecht' });
      }
      if (mitVerneinung) {
        out.push({ formel: `${a} \\nparallel ${b}`, text: `${a} ∦ ${b}`, wahr: r !== 'parallel' });
        out.push({ formel: `${a} \\not\\perp ${b}`, text: `${a} ⊥̸ ${b}`, wahr: r !== 'senkrecht' });
      }
    }
  }
  return out;
}

function schreibweise(rand: RandomSource, verneinung: boolean): ZwDraft {
  for (let v = 0; v < 30; v++) {
    const rels = waehle(rand, ['parallel', 'senkrecht', 'weder'] as Rel[], 2);
    const { dirs, basis } = geraden(rand, rels);
    const alle = aussagen(dirs, verneinung, false);
    const wahr = alle.filter((a) => a.wahr && (!verneinung || a.formel.includes('not') || a.formel.includes('nparallel')));
    const falsch = alle.filter((a) => !a.wahr);
    if (wahr.length === 0 || falsch.length < 3) continue;
    const richtig = rand.pick(wahr);
    const f = waehle(rand, falsch, 3);
    return {
      variant: verneinung ? 'schreibweise-verneinung' : 'schreibweise',
      params: { dirs: dirs.map((d) => [...d]), basis: basis.map((b) => [...b]), verneinung },
      prompt: 'Wähle die richtige Aussage über die Geraden g, h und k aus.',
      figure: figurGeraden(dirs, basis),
      antwort: { art: 'auswahl', optionen: optionen(richtig.text, f.map((a) => a.text), { richtig: richtig.formel, falsch: f.map((a) => a.formel) }) },
      hint1: { text: '„∥“ heißt „ist parallel zu“, „⊥“ heißt „ist senkrecht zu“. Durchgestrichene Zeichen verneinen die Aussage.', formula: 'g \\parallel h, \\quad g \\perp h, \\quad g \\nparallel h, \\quad g \\not\\perp h' },
      hint2: { text: 'Bestimme zuerst für jedes Geradenpaar, ob es parallel, senkrecht oder keines von beiden ist.', formula: null },
      solution: [
        satz(`g und h: ${WORT[relation(dirs[0]!, dirs[1]!)]}; g und k: ${WORT[relation(dirs[0]!, dirs[2]!)]}; h und k: ${WORT[relation(dirs[1]!, dirs[2]!)]}.`),
        { text: 'Richtig ist also:', formula: richtig.formel },
      ],
    };
  }
  return lageWort(rand);
}

function abstand(rand: RandomSource): ZwDraft {
  const waag = rand.bool();
  const k = rand.int(2, 5);
  const t = rand.int(1, 5);
  const seite = rand.bool() ? 1 : -1;
  const P = waag ? punkt('P', t, 4 + seite * k) : punkt('P', 4 + seite * k, t);
  const figure = skizze({
    raster: true,
    punkte: [punkt('G1', waag ? 0 : 4, waag ? 4 : 0, false), punkt('G2', waag ? 1 : 4, waag ? 4 : 1, false), P, punkt('R0', -1, -2, false), punkt('R1', 9, 10, false)],
    linien: [{ von: 'G1', bis: 'G2', art: 'gerade', name: 'g', stil: 'normal' }],
  });
  return {
    variant: 'abstand',
    params: { waag, k, t, seite },
    prompt: 'Bestimme den Abstand des Punktes P von der Geraden g. Eine Kästchenlänge entspricht 1 cm. Gib das Ergebnis in cm an.',
    figure,
    antwort: { art: 'zahl', wert: k },
    hint1: { text: 'Der Abstand eines Punktes von einer Geraden ist die Länge des Lots, also der kürzesten Verbindung, die senkrecht auf der Geraden steht.', formula: null },
    hint2: { text: `Zähle die Kästchen von P aus ${waag ? 'senkrecht nach oben bzw. unten' : 'waagrecht nach links bzw. rechts'} bis zur Geraden g.`, formula: null },
    solution: [satz(`Das Lot von P auf g ist ${k} Kästchen lang.`), satz(`Der Abstand des Punktes P von g beträgt ${k} cm.`)],
  };
}

function abstandParallelen(rand: RandomSource): ZwDraft {
  const waag = rand.bool();
  const k = rand.int(2, 6);
  const a = rand.int(0, 2);
  const pkt = (n: string, u: number, v: number) => (waag ? punkt(n, u, v, false) : punkt(n, v, u, false));
  const figure = skizze({
    raster: true,
    punkte: [pkt('G1', 0, a), pkt('G2', 1, a), pkt('H1', 0, a + k), pkt('H2', 1, a + k), pkt('R0', -1, -1), pkt('R1', 8, 9)],
    linien: [
      { von: 'G1', bis: 'G2', art: 'gerade', name: 'g', stil: 'normal' },
      { von: 'H1', bis: 'H2', art: 'gerade', name: 'h', stil: 'normal' },
    ],
  });
  return {
    variant: 'abstand-parallelen',
    params: { waag, k, a },
    prompt: 'Die Geraden g und h sind parallel. Bestimme ihren Abstand. Eine Kästchenlänge entspricht 1 cm. Gib das Ergebnis in cm an.',
    figure,
    antwort: { art: 'zahl', wert: k },
    hint1: { text: 'Der Abstand zweier paralleler Geraden ist die Länge einer Strecke, die auf beiden Geraden senkrecht steht.', formula: null },
    hint2: { text: `Zähle die Kästchen ${waag ? 'senkrecht' : 'waagrecht'} von g bis h.`, formula: null },
    solution: [satz(`Zwischen g und h liegen ${k} Kästchen.`), satz(`Der Abstand von g und h beträgt ${k} cm.`)],
  };
}

function punktMitAbstand(rand: RandomSource): ZwDraft {
  const waag = rand.bool();
  const k = rand.int(2, 4);
  // Vier Punkte mit verschiedenen Abständen 1 … 5 (einer davon k), abwechselnd über und unter g.
  const abst = [k, ...waehle(rand, [1, 2, 3, 4, 5].filter((x) => x !== k), 3)];
  const namen = ['A', 'B', 'C', 'D'];
  const xs = waehle(rand, [0, 2, 4, 6, 8], 4);
  const reihenfolge = waehle(rand, [0, 1, 2, 3], 4);
  const pts = reihenfolge.map((idx, i) => {
    const s = rand.bool() ? 1 : -1;
    const u = xs[i]!;
    const v = 5 + s * abst[idx]!;
    return { name: namen[i]!, idx, p: waag ? punkt(namen[i]!, u, v) : punkt(namen[i]!, v, u) };
  });
  const richtig = pts.find((p) => p.idx === 0)!.name;
  const figure = skizze({
    raster: true,
    punkte: [punkt('G1', waag ? 0 : 5, waag ? 5 : 0, false), punkt('G2', waag ? 1 : 5, waag ? 5 : 1, false), ...pts.map((p) => p.p), punkt('R0', -1, -1, false), punkt('R1', 10, 11, false)],
    linien: [{ von: 'G1', bis: 'G2', art: 'gerade', name: 'g', stil: 'normal' }],
  });
  return {
    variant: 'punkt-mit-abstand',
    params: { waag, k, abst, xs, reihenfolge },
    prompt: `Wähle aus: Welcher Punkt hat von der Geraden g den Abstand ${k} cm? Eine Kästchenlänge entspricht 1 cm.`,
    figure,
    antwort: { art: 'auswahl', optionen: optionen(richtig, namen.filter((n) => n !== richtig)) },
    hint1: { text: 'Der Abstand wird senkrecht zur Geraden gemessen (Lot), nicht schräg.', formula: null },
    hint2: { text: 'Zähle für jeden Punkt die Kästchen senkrecht bis zur Geraden g.', formula: null },
    solution: [satz(`Abstände: ${pts.map((p) => `${p.name}: ${abst[p.idx]} cm`).join(', ')}.`), satz(`Der Punkt ${richtig} hat den Abstand ${k} cm.`)],
  };
}

export const fig02 = zwGenerator(GENERATOR_ID, 'RS-M5-LB3', 5, [
  (r) => (r.bool() ? lageWort(r) : abstand(r)),
  (r) => (r.bool() ? schreibweise(r, false) : abstandParallelen(r)),
  (r) => (r.bool() ? punktMitAbstand(r) : schreibweise(r, true)),
]);
