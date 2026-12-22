// Generatorfamilien der Jahrgangsstufe 7 (W2-5) in der Reihenfolge der Lehrkräfte von Termstadt.
import type { GeneratorDefinition } from '../../types';
import { pot01, pot02 } from './potenzen';
import { zeh01, zeh02 } from './zehnerpotenzen';
import { par01, vek01, vek02 } from './vektoren';
import { det01, win01s7, win02s7 } from './geometrie';
import { ort01, ort02 } from './ortslinien';
import { alg01s7, alg02s7, alg03s7, alg04 } from './terme';
import { ind01, ind02, pro01s7, zin01 } from './zuordnungen';
import { dat01s7, dat02s7 } from './daten';

export const termstadtGenerators: readonly GeneratorDefinition[] = [
  pot01, pot02, zeh01, zeh02, par01, vek01, vek02, det01, win01s7, win02s7, ort01, ort02,
  alg01s7, alg02s7, alg03s7, alg04, pro01s7, zin01, ind01, ind02, dat01s7, dat02s7,
];
