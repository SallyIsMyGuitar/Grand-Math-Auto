import type { PlaceSpec } from '../../spec/types';
import type { MapKit } from '../zahlenheim/kit';

/** Standorte der zwölf Lehrkräfte (WORLD_TERMSTADT.md 6), alle im Freien. Besondere Orte und Entdeckungen folgen in W2-7. */
export function addPlaces(k: MapKit): void {
  const lehrkraft = (person: string, name: string, x: number, y: number, note: string): PlaceSpec => ({
    id: `ort-termstadt-${person}`, kind: 'lehrkraft', name, ref: `termstadt-${person}`, x, y, note,
  });
  k.places.push(
    lehrkraft('herr-ziffer', 'Herr Ziffer', 1320, 3348, 'Schulzentrum, Pausenhof'),
    lehrkraft('frau-bruchmann', 'Frau Bruchmann', 2850, 1464, 'Café an der Steinbrücke, Platzseite'),
    lehrkraft('herr-komma', 'Herr Komma', 2764, 1248, 'Kaufhaus, am x-Platz'),
    lehrkraft('frau-mass', 'Frau Maß', 680, 576, 'Sternwarte'),
    lehrkraft('herr-winkel', 'Herr Winkel', 5384, 1520, 'Bahnhofplatz'),
    lehrkraft('frau-kubik', 'Frau Kubik', 5480, 2958, 'Containerlager'),
    lehrkraft('herr-unbekannt', 'Herr Unbekannt', 3172, 1376, 'Stadtarchiv, am x-Platz'),
    lehrkraft('frau-zufall', 'Frau Zufall', 2596, 3010, 'Stadion, Osttor'),
    lehrkraft('frau-zirkel', 'Frau Zirkel', 616, 772, 'Aussichtsturm'),
    lehrkraft('herr-pfeil', 'Herr Pfeil', 4900, 2958, 'Speditionshof'),
    lehrkraft('herr-zins', 'Herr Zins', 4760, 1632, 'Sparkasse'),
    lehrkraft('frau-kehrwert', 'Frau Kehrwert', 930, 3660, 'Neubau-Baustelle'),
  );
}
