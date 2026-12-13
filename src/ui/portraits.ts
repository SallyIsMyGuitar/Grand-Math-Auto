/**
 * GRAFIK-05 – Lehrkraftporträts im Charakterdialog (AP-E08). Nur freigegebene Porträts: Herr Winkel (R-08, GR-38).
 * Frau Bruchmann (B-02) fehlt bis zur KI-Quelle; ihr Dialog bleibt bis dahin ohne Porträt.
 */
import winkelPortraet from '../../art/src/zahlenheim/portraet/zh_por_herr-winkel_v1.png';

export const PORTRAETS: Readonly<Record<string, string>> = {
  'herr-winkel': winkelPortraet,
};

export const portraitFor = (providerId: string): string | null => PORTRAETS[providerId] ?? null;
