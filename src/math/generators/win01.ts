// M05-WIN-01: Scheitel, Schenkel, Bezeichnung von Winkeln gegen den Uhrzeigersinn; Winkelarten
// (GW5-31, GW5-32, Herr Winkel). LehrplanPLUS Realschule 5, Lernbereich 3. Messen und Zeichnen nur im Fachlehrplan.
//
// Niveau 1: Winkelart eines gezeichneten Winkels mit Größenangabe; Scheitel benennen.
// Niveau 2: Winkelart aus der Größe (Text, auch Grenzfälle 90°, 180°, 360°); Bezeichnung ∢ASB eines markierten Winkels.
// Niveau 3: passende Größe zu einer Winkelart wählen; Bezeichnung eines überstumpfen Winkels.

import type { RandomSource } from '../random';
import type { ZwDraft } from './zwHelpers';
import { optionen, punkt, satz, skizze, waehle, zwGenerator } from './zwHelpers';

const GENERATOR_ID = 'M05-WIN-01';

type Art = 'spitz' | 'recht' | 'stumpf' | 'gestreckt' | 'ueberstumpf' | 'voll';
const NAME: Record<Art, string> = {
  spitz: 'spitzer Winkel',
  recht: 'rechter Winkel',
  stumpf: 'stumpfer Winkel',
  gestreckt: 'gestreckter Winkel',
  ueberstumpf: 'überstumpfer Winkel',
  voll: 'Vollwinkel',
};
const BEREICH: Record<Art, string> = {
  spitz: 'größer als 0° und kleiner als 90°',
  recht: 'genau 90°',
  stumpf: 'größer als 90° und kleiner als 180°',
  gestreckt: 'genau 180°',
  ueberstumpf: 'größer als 180° und kleiner als 360°',
  voll: 'genau 360°',
};

function artVon(w: number): Art {
  return w < 90 ? 'spitz' : w === 90 ? 'recht' : w < 180 ? 'stumpf' : w === 180 ? 'gestreckt' : w < 360 ? 'ueberstumpf' : 'voll';
}

function groesse(rand: RandomSource, art: Art, grenznah: boolean): number {
  switch (art) {
    case 'spitz':
      return grenznah ? rand.pick([1, 85, 88, 89]) : rand.int(4, 14) * 5;
    case 'recht':
      return 90;
    case 'stumpf':
      return grenznah ? rand.pick([91, 95, 175, 179]) : rand.int(22, 34) * 5;
    case 'gestreckt':
      return 180;
    case 'ueberstumpf':
      return grenznah ? rand.pick([181, 185, 270, 355, 359]) : rand.int(40, 66) * 5;
    case 'voll':
      return 360;
  }
}

/** Winkel ∢ASB: Schenkel SA unter `start` Grad, SB unter `start + w` Grad (gegen den Uhrzeigersinn). */
function winkelFigur(w: number, start: number, namen: readonly [string, string, string], beschriftung: string | null) {
  const rad = (g: number): number => (g * Math.PI) / 180;
  const [a, s, b] = namen;
  return skizze({
    punkte: [punkt(s, 0, 0), punkt(a, 4 * Math.cos(rad(start)), 4 * Math.sin(rad(start))), punkt(b, 4 * Math.cos(rad(start + w)), 4 * Math.sin(rad(start + w))), punkt('U0', -5, -5, false), punkt('U1', 5, 5, false)],
    linien: [
      { von: s, bis: a, art: 'halbgerade', name: null, stil: 'normal' },
      { von: s, bis: b, art: 'halbgerade', name: null, stil: 'normal' },
    ],
    winkel: [{ scheitel: s, schenkel1: a, schenkel2: b, beschriftung, recht: w === 90 }],
  });
}

const NAMEN: readonly (readonly [string, string, string])[] = [['A', 'S', 'B'], ['P', 'Q', 'R'], ['C', 'D', 'E'], ['K', 'L', 'M'], ['X', 'Y', 'Z']];

function artBild(rand: RandomSource): ZwDraft {
  const art = rand.pick(['spitz', 'recht', 'stumpf', 'gestreckt', 'ueberstumpf'] as const);
  const w = groesse(rand, art, false);
  const start = rand.int(0, 7) * 45;
  const andere = waehle(rand, (Object.keys(NAME) as Art[]).filter((x) => x !== art), 3);
  return {
    variant: 'winkelart-bild',
    params: { w, start },
    prompt: 'Wähle aus: Um welche Winkelart handelt es sich bei dem markierten Winkel α?',
    figure: winkelFigur(w, start, ['A', 'S', 'B'], `α = ${w}°`),
    antwort: { art: 'auswahl', optionen: optionen(NAME[art], andere.map((x) => NAME[x])) },
    hint1: { text: 'Vergleiche die Größe mit 90°, 180° und 360°.', formula: null },
    hint2: { text: 'Spitz: unter 90°; recht: genau 90°; stumpf: zwischen 90° und 180°; gestreckt: genau 180°; überstumpf: zwischen 180° und 360°.', formula: null },
    solution: [satz(`α = ${w}° ist ${BEREICH[art]}.`), satz(`α ist ein ${NAME[art]}.`)],
  };
}

function scheitel(rand: RandomSource): ZwDraft {
  const n = rand.pick(NAMEN);
  const w = rand.int(6, 30) * 5;
  const start = rand.int(0, 7) * 45;
  return {
    variant: 'scheitel',
    params: { namen: [...n], w, start },
    prompt: 'Wähle aus: Wie heißt der Scheitel des markierten Winkels?',
    figure: winkelFigur(w, start, n, null),
    antwort: { art: 'auswahl', optionen: optionen(`Punkt ${n[1]}`, [`Punkt ${n[0]}`, `Punkt ${n[2]}`]) },
    hint1: { text: 'Ein Winkel besteht aus zwei Halbgeraden (Schenkeln) mit gemeinsamem Anfangspunkt.', formula: null },
    hint2: { text: 'Der gemeinsame Anfangspunkt der beiden Schenkel heißt Scheitel.', formula: null },
    solution: [satz(`Beide Schenkel beginnen im Punkt ${n[1]}.`), satz(`Der Scheitel ist ${n[1]}.`)],
  };
}

function artZahl(rand: RandomSource): ZwDraft {
  const art = rand.pick(Object.keys(NAME) as Art[]);
  const w = groesse(rand, art, rand.bool());
  const andere = waehle(rand, (Object.keys(NAME) as Art[]).filter((x) => x !== art), 3);
  return {
    variant: 'winkelart-groesse',
    params: { w },
    prompt: `Ein Winkel ist ${w}° groß. Wähle die passende Winkelart aus.`,
    antwort: { art: 'auswahl', optionen: optionen(NAME[art], andere.map((x) => NAME[x])) },
    hint1: { text: 'Die Grenzen sind 90° (rechter Winkel), 180° (gestreckter Winkel) und 360° (Vollwinkel).', formula: null },
    hint2: { text: 'Spitz: unter 90°; stumpf: zwischen 90° und 180°; überstumpf: zwischen 180° und 360°.', formula: null },
    solution: [satz(`${w}° ist ${BEREICH[art]}.`), satz(`Der Winkel ist ein ${NAME[art]}.`)],
  };
}

function bezeichnung(rand: RandomSource, ueberstumpf: boolean): ZwDraft {
  const n = rand.pick(NAMEN);
  const w = ueberstumpf ? rand.int(42, 64) * 5 : rand.int(8, 30) * 5;
  const start = rand.int(0, 7) * 45;
  const [a, s, b] = n;
  const tex = (x: string, y: string, z: string): string => `\\sphericalangle ${x}${y}${z}`;
  const txt = (x: string, y: string, z: string): string => `∢${x}${y}${z}`;
  return {
    variant: ueberstumpf ? 'bezeichnung-ueberstumpf' : 'bezeichnung',
    params: { namen: [...n], w, start },
    prompt: 'Wähle die richtige Bezeichnung des markierten Winkels aus. Winkel werden gegen den Uhrzeigersinn bezeichnet.',
    figure: winkelFigur(w, start, n, null),
    antwort: {
      art: 'auswahl',
      optionen: optionen(txt(a, s, b), [txt(b, s, a), txt(s, a, b), txt(a, b, s)], { richtig: tex(a, s, b), falsch: [tex(b, s, a), tex(s, a, b), tex(a, b, s)] }),
    },
    hint1: { text: 'Der Scheitel steht in der Bezeichnung immer in der Mitte.', formula: null },
    hint2: { text: `Gehe im markierten Winkel gegen den Uhrzeigersinn vom einen Schenkel zum anderen: Der Punkt auf dem Schenkel, bei dem du beginnst, steht vorne.`, formula: null },
    solution: [
      satz(`Der Scheitel ist ${s}. Der markierte Bogen läuft gegen den Uhrzeigersinn vom Schenkel durch ${a} zum Schenkel durch ${b}.`),
      { text: 'Bezeichnung:', formula: tex(a, s, b) },
      ...(ueberstumpf ? [satz(`Der markierte Winkel ist überstumpf; ${txt(b, s, a)} wäre der andere, kleinere Winkel zwischen denselben Schenkeln.`)] : []),
    ],
  };
}

function passendeGroesse(rand: RandomSource): ZwDraft {
  const art = rand.pick(['spitz', 'stumpf', 'ueberstumpf'] as const);
  const r = groesse(rand, art, false);
  const andere = waehle(rand, (['spitz', 'recht', 'stumpf', 'gestreckt', 'ueberstumpf', 'voll'] as Art[]).filter((x) => x !== art), 3).map((x) => groesse(rand, x, rand.bool()));
  const texte = [...new Set(andere.filter((x) => artVon(x) !== art))];
  return {
    variant: 'passende-groesse',
    params: { art, r, andere: texte },
    prompt: `Wähle aus: Welche Größe kann ein ${NAME[art]} haben?`,
    antwort: { art: 'auswahl', optionen: optionen(`${r}°`, texte.map((x) => `${x}°`)) },
    hint1: { text: `Ein ${NAME[art]} ist ${BEREICH[art]}.`, formula: null },
    hint2: { text: 'Prüfe jede Größe, ob sie in diesem Bereich liegt.', formula: null },
    solution: [satz(`${r}° ist ${BEREICH[art]}.`), satz(`Ein ${NAME[art]} kann ${r}° groß sein.`)],
  };
}

export const win01 = zwGenerator(GENERATOR_ID, 'RS-M5-LB3', 5, [
  (r) => (r.int(0, 2) > 0 ? artBild(r) : scheitel(r)),
  (r) => (r.bool() ? artZahl(r) : bezeichnung(r, false)),
  (r) => (r.bool() ? passendeGroesse(r) : bezeichnung(r, true)),
]);
