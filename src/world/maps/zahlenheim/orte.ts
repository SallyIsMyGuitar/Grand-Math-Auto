import type { PlaceSpec } from '../../spec/types';
import type { MapKit } from './kit';

/**
 * Orte Zahlenheims (Paket 3): acht reservierte Lehrkraftstandorte (Z08), fünf besondere Orte (N46, K-Q), der Laboreingang
 * der Spezialmission „Das Geheimlabor“ (K-S) und sieben zusätzliche freiwillige Entdeckungsorte (Richtwert „etwa sieben“). Die Orte sind reine Ortsangaben mit Markierung;
 * Interaktionen, Missionsangebote und das Abenteuerbuch bleiben den späteren Paketen vorbehalten (K-C, K-S).
 * Alle Positionen liegen im Freien, außerhalb von Gebäuden und festen Flächen.
 */

export function addPlaces(k: MapKit): void {
  const places: PlaceSpec[] = [
    // ── Acht Lehrkraftstandorte (Z08, VL-E1): Altstadt 2, Schul- und Wohnviertel 2, Gewerbegebiet 2, Freizeit 1, grüner Ortsrand 1 ──
    { id: 'ort-lehrkraft-ziffer', kind: 'lehrkraft', name: 'Herr Ziffer', ref: 'herr-ziffer', x: 1000, y: 872, note: 'Schule, Schulhof' },
    { id: 'ort-lehrkraft-bruchmann', kind: 'lehrkraft', name: 'Frau Bruchmann', ref: 'frau-bruchmann', x: 2590, y: 1832, note: 'Bäckerei, Marktseite' },
    { id: 'ort-lehrkraft-komma', kind: 'lehrkraft', name: 'Herr Komma', ref: 'herr-komma', x: 2880, y: 1080, note: 'Supermarkt, Vorplatz' },
    // VL-E1 (17.12.2026): Frau Maß steht auf dem Bauernhof statt am Baumarkt neben Herrn Komma (gleichmäßigere Verteilung).
    { id: 'ort-lehrkraft-mass', kind: 'lehrkraft', name: 'Frau Maß', ref: 'frau-mass', x: 3200, y: 2930, note: 'Bauernhof, Hofplatz vor der Scheune' },
    { id: 'ort-lehrkraft-winkel', kind: 'lehrkraft', name: 'Herr Winkel', ref: 'herr-winkel', x: 2720, y: 1872, note: 'Marktplatz' },
    { id: 'ort-lehrkraft-kubik', kind: 'lehrkraft', name: 'Frau Kubik', ref: 'frau-kubik', x: 3800, y: 1490, note: 'Autowerkstatt, Hof' },
    { id: 'ort-lehrkraft-unbekannt', kind: 'lehrkraft', name: 'Herr Unbekannt', ref: 'herr-unbekannt', x: 1848, y: 848, note: 'Stadtbibliothek, Bibliotheksgarten' },
    { id: 'ort-lehrkraft-zufall', kind: 'lehrkraft', name: 'Frau Zufall', ref: 'frau-zufall', x: 760, y: 2500, note: 'Vereinsheim, Vorplatz' },

    // ── Fünf besondere Orte (verbindlich, Voraussetzung für das Meisterabzeichen) ─────────────────────────────
    { id: 'ort-besonderer-hinterhof', kind: 'besonderer_ort', name: 'Versteckter Hinterhof', x: 3128, y: 2180, note: 'Altstadt, Hinterhof' },
    { id: 'ort-besonderer-aussichtspunkt', kind: 'besonderer_ort', name: 'Geheimer Aussichtspunkt', x: 3960, y: 2960, note: 'Aussichtshügel am Ortsrand' },
    { id: 'ort-besonderer-werkstatt', kind: 'besonderer_ort', name: 'Verlassene Werkstatt', x: 4648, y: 1360, note: 'Am Bahndamm' },
    { id: 'ort-besonderer-unterirdisch', kind: 'besonderer_ort', name: 'Unterirdischer Raum', x: 4090, y: 3320, note: 'Versteckter Zugang am Südhang (Eiskeller)' },
    { id: 'ort-besonderer-labor', kind: 'besonderer_ort', name: 'Geheimes Forschungslabor', x: 4640, y: 3136, note: 'Laborgebäude in der Waldlichtung' },

    // ── Schauplatz der Spezialmission „Das Geheimlabor“ (K-S): eigener Laboreingang im Freien hinter der Stadtbibliothek ────
    // Getrennt vom besonderen Ort „Geheimes Forschungslabor“ in der Waldlichtung (räumliche Abgrenzung gleichartiger
    // Schauplätze, N46/K-S); Herr Unbekannt steht davor im Bibliotheksgarten (Ausgangspunkt Stadtbibliothek).
    { id: 'ort-mission-laboreingang', kind: 'missionsort', name: 'Laboreingang', ref: 'laboreingang-geheimlabor', x: 1992, y: 744, note: 'Spezialmission „Das Geheimlabor“, hinter der Stadtbibliothek (Bibliotheksgarten)' },

    // ── Sieben zusätzliche freiwillige Entdeckungsorte (Richtwert; ohne Bedeutung für das Meisterabzeichen) ───
    { id: 'ort-entdeckung-marktbrunnen', kind: 'entdeckung', name: 'Marktbrunnen', x: 2720, y: 1986, note: 'Altstadt, Marktplatz, am Südrand des Brunnens' },
    { id: 'ort-entdeckung-kirchturmuhr', kind: 'entdeckung', name: 'Kirchturmuhr', x: 2048, y: 2000, note: 'Altstadt, Kirchplatz' },
    { id: 'ort-entdeckung-stadtpark', kind: 'entdeckung', name: 'Stadtparkteich', x: 1700, y: 3100, note: 'Freizeit- und Sportbereich, Stadtpark' },
    { id: 'ort-entdeckung-sprungturm', kind: 'entdeckung', name: 'Sprungturm im Freibad', x: 700, y: 3180, note: 'Freizeit- und Sportbereich, Freibad' },
    { id: 'ort-entdeckung-weiher', kind: 'entdeckung', name: 'Weiher am Hofweg', x: 3600, y: 2940, note: 'Grüner Ortsrand, Weiher' },
    { id: 'ort-entdeckung-linde', kind: 'entdeckung', name: 'Alte Linde am Spielplatz', x: 1750, y: 1200, note: 'Schul- und Wohnviertel, Spielplatz' },
    { id: 'ort-entdeckung-grenzstein', kind: 'entdeckung', name: 'Alter Grenzstein am Südhang', x: 4300, y: 3300, note: 'Grüner Ortsrand, Südhang' },
  ];
  k.places.push(...places);
}
