import type { EigenesSpiel } from '../spielart';
import { BALLONJAGD } from './ballonjagd';
import { HUETCHENKURS } from './huetchenkurs';
import { TRAUBENLESE } from './traubenlese';

/** Belohnungsspiele in Achsenburg, Reihenfolge wie in `WELT_BELOHNUNGEN`. */
export const ACHSENBURG_SPIELE: readonly EigenesSpiel[] = [BALLONJAGD, TRAUBENLESE, HUETCHENKURS];
