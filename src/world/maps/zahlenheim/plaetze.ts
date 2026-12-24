import type { MapKit } from './kit';

/**
 * Plätze, autofreie Bereiche und Absperrungen (Runde A/B, F2). Jede autofreie Fläche ist fahrzeugdicht umschlossen:
 * durch Gebäude, Zäune oder Poller-Linien. Öffnungen für Fußgänger sind 48 px breit (2 Poller + 32 px lichte Lücke).
 * Konkrete Lagen außer Marktplatz, Spielerstart und Position von Herr Winkel sind Entscheidungen im Rahmen der Delegation.
 */
export function addPlazas(k: MapKit): void {
  // Marktplatz (verbindlich: x 2560–2880, y 1776–2096, autofrei). Vier Zugänge über Fußgängergassen; die Poller-Linien
  // liegen jeweils am äußeren Gassenmund, sodass Gassen und Platz zusammen fahrzeugdicht sind.
  k.gate('markt-tor-nord', 'n', 1536, 2728);
  k.gate('markt-tor-sued', 's', 2328, 2728);
  k.gate('markt-tor-west', 'w', 2384, 1928);
  k.gate('markt-tor-ost', 'e', 3216, 1928);
  k.plazas.push({
    id: 'markt',
    name: 'Marktplatz',
    rect: { x: 2560, y: 1776, w: 320, h: 320 },
    carFree: true,
    surface: 'pflaster',
    enclosure: ['markt-tor-nord', 'markt-tor-sued', 'markt-tor-west', 'markt-tor-ost'],
  });

  // Altstadt
  k.enclosed('kirchplatz', 'Kirchplatz', { x: 1904, y: 1824, w: 416, h: 240 }, 'pflaster', [{ edge: 'e', at: 1944 }], ['s']);
  k.enclosed('hinterhof', 'Versteckter Hinterhof', { x: 3040, y: 2112, w: 176, h: 224 }, 'hof', [{ edge: 'n', at: 3128 }]);

  // Nordwesten
  k.enclosed('schulhof', 'Schulhof', { x: 864, y: 832, w: 672, h: 208 }, 'hof', [
    { edge: 's', at: 1200 },
    { edge: 'w', at: 936 },
    { edge: 'e', at: 936 },
  ], ['n']);
  k.enclosed('bibliotheksgarten', 'Bibliotheksgarten', { x: 1632, y: 688, w: 432, h: 192 }, 'park', [{ edge: 'n', at: 1848 }], ['s']);
  k.enclosed('spielplatz', 'Spielplatz', { x: 1632, y: 1136, w: 432, h: 160 }, 'park', [{ edge: 'n', at: 1848 }]);

  // Südwesten
  k.enclosed('fussballplatz', 'Fußballplatz', { x: 352, y: 1872, w: 800, h: 512 }, 'sport', [
    { edge: 'e', at: 2128 },
    { edge: 'n', at: 760 },
  ]);
  k.enclosed('freibad', 'Freibad', { x: 352, y: 2880, w: 544, h: 368 }, 'bad', [{ edge: 'n', at: 440 }]);
  // Schwimmbecken: physisch begrenzte Wasserfläche (Kanal „beide“, ZH-R03). Die umlaufenden Wege (40 px an Nord, West und
  // Ost, 84 px an der Südseite) bleiben für die Spielfigur begehbar; der Beckenrand wird in der Darstellung abgeleitet.
  k.props.push({ id: 'freibad-becken', kind: 'water', rect: { x: 400, y: 2928, w: 448, h: 228 }, channel: 'beide' });
  k.enclosed('stadtpark', 'Stadtpark', { x: 1248, y: 2848, w: 912, h: 368 }, 'park', [
    { edge: 'n', at: 1400 },
    { edge: 'n', at: 1900 },
    { edge: 'w', at: 3040 },
    { edge: 's', at: 1700 },
  ], ['e']);
  // Stadtparkteich (ZB-2): Der Entdeckungsort (1700, 3100) liegt am Südufer vor dem Steg.
  k.props.push({ id: 'stadtparkteich', kind: 'water', rect: { x: 1596, y: 2960, w: 208, h: 112 }, channel: 'beide' });

  // Absperrungen am Ende der Ausfallstraßen (Baustelle N/S, gesperrte Brücke W, geschlossener Bahnübergang O)
  k.fence('sperre-nord', 2320, 416, 128, 16);
  k.fence('sperre-sued', 2704, 3392, 128, 16);
  // Brückenstraße (Westende): Sperre über die ganze Höhe der Wendefläche (y 1648–1872) und Nordabschluss; die Fläche nördlich der Straße
  // (x 352–480) ist kein Grundstück mehr und bleibt gegen das Ufer und die Birkenweg-Lücke abgeschlossen (ZH-R01).
  k.fence('sperre-west', 304, 1648, 48, 224);
  k.fence('sperre-west-nord', 352, 1632, 128, 16);
  k.fence('sperre-ost', 4752, 1984, 80, 160);
}
