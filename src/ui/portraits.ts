/**
 * Porträts aller 20 Lehrkräfte (128 × 128, Palette v2) in einem gemeinsamen Zeichenstil, gezeichnet von
 * `scripts/portraet-platzhalter.mjs`: Zahlenheim `_v2` (LP-1), die zwölf neuen Lehrkräfte der Welten 2 bis 4 `_v0`
 * (PP-1, PP-F1). Verwendet in Dialogen, Abenteuerbuch und Weltenauswahl.
 */
import { personVon } from '../progress/welten';
import bruchmannPortraet from '../../art/atlas/zh_por_frau-bruchmann_v2.png';
import kubikPortraet from '../../art/atlas/zh_por_frau-kubik_v2.png';
import massPortraet from '../../art/atlas/zh_por_frau-mass_v2.png';
import zufallPortraet from '../../art/atlas/zh_por_frau-zufall_v2.png';
import kommaPortraet from '../../art/atlas/zh_por_herr-komma_v2.png';
import unbekanntPortraet from '../../art/atlas/zh_por_herr-unbekannt_v2.png';
import winkelPortraet from '../../art/atlas/zh_por_herr-winkel_v2.png';
import zifferPortraet from '../../art/atlas/zh_por_herr-ziffer_v2.png';
import zirkelPortraet from '../../art/atlas/zh_por_frau-zirkel_v0.png';
import pfeilPortraet from '../../art/atlas/zh_por_herr-pfeil_v0.png';
import zinsPortraet from '../../art/atlas/zh_por_herr-zins_v0.png';
import kehrwertPortraet from '../../art/atlas/zh_por_frau-kehrwert_v0.png';
import geradePortraet from '../../art/atlas/zh_por_herr-gerade_v0.png';
import binomPortraet from '../../art/atlas/zh_por_herr-binom_v0.png';
import scheitelPortraet from '../../art/atlas/zh_por_frau-scheitel_v0.png';
import rautePortraet from '../../art/atlas/zh_por_frau-raute_v0.png';
import kathetePortraet from '../../art/atlas/zh_por_herr-kathete_v0.png';
import wurzelPortraet from '../../art/atlas/zh_por_frau-wurzel_v0.png';
import kreiselPortraet from '../../art/atlas/zh_por_frau-kreisel_v0.png';
import strahlPortraet from '../../art/atlas/zh_por_frau-strahl_v0.png';

export const PORTRAETS: Readonly<Record<string, string>> = {
  'herr-ziffer': zifferPortraet,
  'frau-bruchmann': bruchmannPortraet,
  'herr-komma': kommaPortraet,
  'frau-mass': massPortraet,
  'herr-winkel': winkelPortraet,
  'frau-kubik': kubikPortraet,
  'herr-unbekannt': unbekanntPortraet,
  'frau-zufall': zufallPortraet,
  'frau-zirkel': zirkelPortraet,
  'herr-pfeil': pfeilPortraet,
  'herr-zins': zinsPortraet,
  'frau-kehrwert': kehrwertPortraet,
  'herr-gerade': geradePortraet,
  'herr-binom': binomPortraet,
  'frau-scheitel': scheitelPortraet,
  'frau-raute': rautePortraet,
  'herr-kathete': kathetePortraet,
  'frau-wurzel': wurzelPortraet,
  'frau-kreisel': kreiselPortraet,
  'frau-strahl': strahlPortraet,
};

export const portraitFor = (providerId: string): string | null => PORTRAETS[personVon(providerId)] ?? null;
