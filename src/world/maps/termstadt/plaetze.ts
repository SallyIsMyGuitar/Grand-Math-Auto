import type { MapKit } from '../zahlenheim/kit';
import { STEINBRUECKE_X } from './strassen';

/** Plätze, autofreie Bereiche und Absperrungen am Kartenrand. Jede autofreie Fläche ist fahrzeugdicht umschlossen. */
export function addPlaetze(k: MapKit): void {
  // x-Platz: ringsum bebaut, vier Fußwege mit Pollern am äußeren Ende
  k.gate('x-platz-tor-nord', 'n', 1040, STEINBRUECKE_X);
  k.gate('x-platz-tor-sued', 's', 1600, STEINBRUECKE_X);
  k.gate('x-platz-tor-west', 'w', 2416, 1320);
  k.gate('x-platz-tor-ost', 'e', 3536, 1320);
  k.plazas.push({
    id: 'x-platz',
    name: 'x-Platz',
    rect: { x: 2736, y: 1152, w: 464, h: 336 },
    carFree: true,
    surface: 'pflaster',
    enclosure: ['x-platz-tor-nord', 'x-platz-tor-sued', 'x-platz-tor-west', 'x-platz-tor-ost'],
  });
  // Stadttor und Steinbrücke bleiben Fußgängern vorbehalten
  k.gate('stadttor-poller', 'n', 1664, STEINBRUECKE_X);
  k.gate('stadttor-poller-ufer', 's', 1932, STEINBRUECKE_X);
  k.gate('steinbruecke-poller-nord', 'n', 2144, STEINBRUECKE_X);
  k.gate('steinbruecke-poller-sued', 's', 2480, STEINBRUECKE_X);

  k.enclosed('bahnhofplatz', 'Bahnhofplatz', { x: 5216, y: 1376, w: 336, h: 272 }, 'pflaster', [
    { edge: 'n', at: 5384 },
    { edge: 'e', at: 1512 },
    { edge: 's', at: 5384 },
  ]);
  k.enclosed('schulhof-termstadt', 'Pausenhof', { x: 1152, y: 3264, w: 336, h: 144 }, 'hof', [
    { edge: 'e', at: 3336 },
    { edge: 'w', at: 3336 },
  ], ['n']);
  k.enclosed('siedlungspark', 'Siedlungspark', { x: 736, y: 3088, w: 320, h: 320 }, 'park', [
    { edge: 'n', at: 896 },
    { edge: 's', at: 896 },
    { edge: 'e', at: 3248 },
  ]);
  // Stadion: Tribüne im Norden, die Kennung `fussballplatz` trägt das Fußballspiel
  k.enclosed('fussballplatz', 'Stadion', { x: 1760, y: 2816, w: 800, h: 512 }, 'sport', [
    { edge: 'e', at: 3072 },
    { edge: 's', at: 2160 },
    { edge: 'w', at: 3072 },
  ], ['n']);
  k.enclosed('flusspark', 'Auwaldpark', { x: 1680, y: 3440, w: 1200, h: 688 }, 'park', [
    { edge: 'n', at: 2160 },
    { edge: 'e', at: 3784 },
    { edge: 's', at: 2280 },
    { edge: 'w', at: 3784 },
  ]);

  // Absperrungen am Ende der Ausfallstraßen; `sperre-ost` trägt die Warnlichter des Bahnübergangs
  k.fence('sperre-nord', 2992, 336, 128, 16);
  k.fence('sperre-west', 272, 1904, 80, 192);
  k.fence('sperre-ost', 6032, 1920, 80, 160);
}
