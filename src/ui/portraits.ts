/**
 * Lehrkraftporträts im Charakterdialog (AP-E08). Herr Winkel: R-08 (GR-38). Die übrigen sieben: O-5 nach O-E2
 * (Prompts `docs/zahlenheim/optik/o5-portraet-prompts.md` und B-02, Bilderzeugung und Nachbearbeitung durch den
 * Game Director, 128 × 128, Palette v2). Gestalterische Abnahme je Porträt: siehe DECISIONS.md, Abschnitt Optik.
 * Die zwölf neuen Lehrkräfte der Welten 2 bis 4 haben Platzhalter (PP-1, Dateiendung `_v0`, gezeichnet von
 * `scripts/portraet-platzhalter.mjs`); ein endgültiges Porträt ersetzt den Eintrag in `PLATZHALTER_PORTRAETS`.
 */
import { personVon } from '../progress/welten';
import bruchmannPortraet from '../../art/atlas/zh_por_frau-bruchmann_v1.png';
import kubikPortraet from '../../art/atlas/zh_por_frau-kubik_v1.png';
import massPortraet from '../../art/atlas/zh_por_frau-mass_v1.png';
import zufallPortraet from '../../art/atlas/zh_por_frau-zufall_v1.png';
import kommaPortraet from '../../art/atlas/zh_por_herr-komma_v1.png';
import unbekanntPortraet from '../../art/atlas/zh_por_herr-unbekannt_v1.png';
import winkelPortraet from '../../art/atlas/zh_por_herr-winkel_v1.png';
import zifferPortraet from '../../art/atlas/zh_por_herr-ziffer_v1.png';
import zirkelPlatzhalter from '../../art/atlas/zh_por_frau-zirkel_v0.png';
import pfeilPlatzhalter from '../../art/atlas/zh_por_herr-pfeil_v0.png';
import zinsPlatzhalter from '../../art/atlas/zh_por_herr-zins_v0.png';
import kehrwertPlatzhalter from '../../art/atlas/zh_por_frau-kehrwert_v0.png';
import geradePlatzhalter from '../../art/atlas/zh_por_herr-gerade_v0.png';
import binomPlatzhalter from '../../art/atlas/zh_por_herr-binom_v0.png';
import scheitelPlatzhalter from '../../art/atlas/zh_por_frau-scheitel_v0.png';
import rautePlatzhalter from '../../art/atlas/zh_por_frau-raute_v0.png';
import kathetePlatzhalter from '../../art/atlas/zh_por_herr-kathete_v0.png';
import wurzelPlatzhalter from '../../art/atlas/zh_por_frau-wurzel_v0.png';
import kreiselPlatzhalter from '../../art/atlas/zh_por_frau-kreisel_v0.png';
import strahlPlatzhalter from '../../art/atlas/zh_por_frau-strahl_v0.png';

/** Fertige Porträts der acht Lehrkräfte aus Zahlenheim (auch Porträtreihe der Weltenauswahl, WA-1). */
export const PORTRAETS: Readonly<Record<string, string>> = {
  'herr-ziffer': zifferPortraet,
  'frau-bruchmann': bruchmannPortraet,
  'herr-komma': kommaPortraet,
  'frau-mass': massPortraet,
  'herr-winkel': winkelPortraet,
  'frau-kubik': kubikPortraet,
  'herr-unbekannt': unbekanntPortraet,
  'frau-zufall': zufallPortraet,
};

/** Platzhalter der neuen Lehrkräfte aus Termstadt, Achsenburg und Wurzelburg. */
export const PLATZHALTER_PORTRAETS: Readonly<Record<string, string>> = {
  'frau-zirkel': zirkelPlatzhalter,
  'herr-pfeil': pfeilPlatzhalter,
  'herr-zins': zinsPlatzhalter,
  'frau-kehrwert': kehrwertPlatzhalter,
  'herr-gerade': geradePlatzhalter,
  'herr-binom': binomPlatzhalter,
  'frau-scheitel': scheitelPlatzhalter,
  'frau-raute': rautePlatzhalter,
  'herr-kathete': kathetePlatzhalter,
  'frau-wurzel': wurzelPlatzhalter,
  'frau-kreisel': kreiselPlatzhalter,
  'frau-strahl': strahlPlatzhalter,
};

export const portraitFor = (providerId: string): string | null => PORTRAETS[personVon(providerId)] ?? PLATZHALTER_PORTRAETS[personVon(providerId)] ?? null;
