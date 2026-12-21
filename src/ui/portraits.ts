/**
 * Lehrkraftporträts im Charakterdialog (AP-E08). Herr Winkel: R-08 (GR-38). Die übrigen sieben: O-5 nach O-E2
 * (Prompts `docs/zahlenheim/optik/o5-portraet-prompts.md` und B-02, Bilderzeugung und Nachbearbeitung durch den
 * Game Director, 128 × 128, Palette v2). Gestalterische Abnahme je Porträt: siehe DECISIONS.md, Abschnitt Optik.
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

export const portraitFor = (providerId: string): string | null => PORTRAETS[personVon(providerId)] ?? null;
