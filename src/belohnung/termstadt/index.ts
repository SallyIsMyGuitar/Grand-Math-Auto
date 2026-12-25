import type { EigenesSpiel } from '../spielart';
import { kurierfahrt } from './kurier';
import { KURIERFAHRTEN } from './strecken';

/** Belohnungsspiele in Termstadt (TK-1), Reihenfolge wie in `BELOHNUNGEN_JE_WELT`. */
export const TERMSTADT_SPIELE: readonly EigenesSpiel[] = KURIERFAHRTEN.map(kurierfahrt);
