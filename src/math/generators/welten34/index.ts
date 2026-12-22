// Generatorfamilien der Welten Achsenburg (Jgst. 8) und Wurzelburg (Jgst. 9). Reihenfolge nur anhängend.
import type { GeneratorDefinition } from '../../types';
import { m08dre01, m08dre02, m08rau01, m08vie01 } from './m08Geometrie';
import { m08alg01, m08bin01, m08bin02, m08brg01, m08ext01, m08gle01, m08pot01 } from './m08Algebra';
import { m08dat01, m08fkt01, m08ger01, m08hfk01 } from './m08Funktionen';
import { m09fla01, m09kre01, m09kre02, m09pyt01, m09pyt02, m09rau01, m09str01, m09str02, m09tri01, m09vek01 } from './m09Geometrie';
import { m09lgs01, m09lgs02, m09lin01, m09lin02, m09wkt01, m09wkt02, m09wur01, m09wur02, m09zah01 } from './m09Algebra';

export const generatorenJgst8: readonly GeneratorDefinition[] = [
  m08dre01, m08dre02, m08vie01, m08rau01, m08pot01, m08alg01, m08gle01, m08bin01, m08bin02, m08ext01, m08brg01, m08fkt01, m08ger01, m08dat01, m08hfk01,
];

export const generatorenJgst9: readonly GeneratorDefinition[] = [
  m09zah01, m09wur01, m09wur02, m09str01, m09str02, m09fla01, m09pyt01, m09pyt02, m09rau01, m09vek01, m09tri01, m09kre01, m09kre02, m09lin01, m09lin02, m09lgs01, m09lgs02, m09wkt01, m09wkt02,
];
