import type { MapKit } from './kit';

const E = 0;
const S = Math.PI / 2;
const W = Math.PI;

/**
 * Parkplätze, Fahrzeuge und Wendeflächen. Fahrbar sind Kleinwagen sowie seit F-1 ein Fahrrad und ein Traktor; die Wende-
 * flächen (regulär 128 × 128 px) liegen an allen Sackgassen der befahrbaren Straßen (kein Rückwärtsgang, EXT-01 offen).
 */
export function addTraffic(k: MapKit): void {
  // Altstadt
  k.park('p-markt-1', 2640, 2352, E, 'auto-markt-1');
  k.park('p-markt-2', 2800, 2352, E, 'auto-markt-3');
  k.park('p-markt-3', 2470, 1504, E, 'auto-markt-2');
  k.park('p-baeckerei-1', 2340, 1860, S, 'auto-baeckerei');
  k.park('p-baeckerei-2', 2340, 1930, S, 'auto-eisdiele');
  // Nordwesten: Schule und Bibliothek
  // F-1: Fahrrad auf dem zweiten Schulparkplatz
  for (const [i, x] of [1240, 1300, 1360, 1420].entries()) {
    k.park(`p-schule-${i + 1}`, x, 1176, E, i === 0 ? 'auto-schule' : i === 1 ? 'fahrrad-schule' : undefined, i === 1 ? 'fahrrad' : undefined);
  }
  for (const [i, x] of [1240, 1300, 1360, 1420].entries()) k.park(`p-schule-${i + 5}`, x, 1272, E, i === 3 ? 'auto-schule-2' : undefined);
  k.park('p-bibliothek-1', 2200, 1180, E, 'auto-bibliothek');
  k.park('p-bibliothek-2', 2200, 1240, E);
  // Nordosten: Supermarkt, Baumarkt, Autowerkstatt
  for (const [i, x] of [2500, 2560, 2620, 2680, 2740, 2800].entries()) k.park(`p-supermarkt-${i + 1}`, x, 1000, E, i === 1 ? 'auto-supermarkt' : undefined);
  for (const [i, x] of [2500, 2560, 2620, 2680, 2740, 2800].entries()) k.park(`p-supermarkt-${i + 7}`, x, 1056, E);
  for (const [i, x] of [2950, 3010, 3070, 3130].entries()) k.park(`p-baumarkt-${i + 1}`, x, 1000, E, i === 2 ? 'auto-baumarkt' : undefined);
  for (const [i, x] of [3540, 3600, 3660, 3720].entries()) k.park(`p-werkstatt-${i + 1}`, x, 1440, E, i === 1 ? 'auto-werkstatt' : undefined);
  // Südwesten: Vereinsheim und Sporthalle
  for (const [i, x] of [770, 830, 890, 950].entries()) k.park(`p-vereinsheim-${i + 1}`, x, 2420, E, i === 2 ? 'auto-vereinsheim' : undefined);
  for (const [i, x] of [1290, 1350, 1410, 1470].entries()) k.park(`p-sporthalle-${i + 1}`, x, 2150, E, i === 0 ? 'auto-sporthalle' : undefined);
  k.park('p-sporthalle-5', 1530, 2150, W, 'auto-sporthalle-2');

  // F-1: Traktor auf dem Hofweg vor dem Bauernhof (Feldweg)
  k.vehicles.push({ id: 'traktor-bauernhof', type: 'car', kind: 'traktor', x: 3104, y: 2648, heading: W });

  // Wendeflächen an allen Sackgassen (regulär 128 × 128 px)
  k.turn('wende-nordtangente', 2320, 432);
  k.turn('wende-suedtangente', 2704, 3264);
  // Brückenstraße: 224 px hoch (y 1648–1872); die Wohngrundstücke nördlich der Straße beginnen erst bei x = 480 (ZH-R01).
  k.turn('wende-brueckenstrasse', 352, 1648, 'regular', 224);
  k.turn('wende-freizeitstrasse', 576, 2736);
  k.turn('wende-bahnhofstrasse', 4624, 2000);
  k.turn('wende-bahndammweg', 4544, 1328);
  k.turn('wende-aussichtsweg', 3984, 2960);
  k.turn('wende-hangweg', 3984, 3328);
  k.turn('wende-waldweg', 4512, 3104);
}
