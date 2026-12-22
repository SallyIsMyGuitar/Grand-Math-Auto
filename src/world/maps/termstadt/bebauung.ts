import type { AreaKind, BuildingStyle } from '../../spec/types';
import { build, buergerhaus, halle, wohnhaus, type ModuleOptions } from '../zahlenheim/bebauung';
import type { MapKit } from '../zahlenheim/kit';

const SANDSTEIN = 0xd6c6a6;
const MAUER = 0xb9ac94;
const INDUSTRIE = 0xcfd2d4;

/** Eigene Gebäude Termstadts: Modul und Gestaltung je Zweck. Alle übrigen Zwecke sind Wohn-, Bürgerhäuser oder Hallen. */
const MODULE: Readonly<Record<string, ModuleOptions>> = {
  rathaus: { roof: 'walm', wall: 0xe8dcc0, roofColor: 0xa04f34, storeys: 3, features: ['turm', 'uhr', 'fahne', 'schornstein'], label: 'Rathaus' },
  stadtarchiv: { roof: 'walm', wall: SANDSTEIN, roofColor: 0x8f4a30, storeys: 2, features: ['schornstein'], label: 'Stadtarchiv' },
  kaufhaus: { roof: 'flach', pattern: 'dach', wall: 0xe8e2d2, roofColor: 0x7a7f83, storeys: 3, features: ['lichtkuppel', 'vordach'], label: 'Kaufhaus' },
  cafe: { roof: 'sattel', ridge: 'h', wall: 0xf0ead9, roofColor: 0xb8603f, storeys: 2, features: ['markise', 'schornstein'], label: 'Café an der Steinbrücke' },
  buchladen: { roof: 'sattel', ridge: 'h', wall: 0xebc09b, roofColor: 0x9e4f34, storeys: 2, features: ['markise', 'schornstein'], label: 'Buchladen' },
  stadtkirche: { roof: 'sattel', ridge: 'h', wall: SANDSTEIN, roofColor: 0x8a4a33, storeys: 3, features: ['turm', 'uhr', 'kreuz'], label: 'Stadtkirche' },
  stadtmauer: { roof: 'flach', pattern: 'pflaster', wall: MAUER, roofColor: 0xa39781, storeys: 1 },
  torturm: { roof: 'zelt', wall: MAUER, roofColor: 0xa04f34, storeys: 2 },
  sternwarte: { roof: 'zelt', pattern: 'dach', wall: 0xe8e4d8, roofColor: 0x75828f, storeys: 2, label: 'Sternwarte' },
  aussichtsturm: { roof: 'zelt', wall: 0xc3a878, roofColor: 0x7a5230, storeys: 4, label: 'Aussichtsturm' },
  burgruine: { roof: 'flach', pattern: 'pflaster', wall: MAUER, roofColor: 0x968b77, storeys: 1 },
  muehle: { roof: 'flach', pattern: 'pflaster', wall: MAUER, roofColor: 0x7f8a72, storeys: 1 },
  gasthaus: { roof: 'sattel', ridge: 'h', wall: 0xe0c9a0, roofColor: 0xa9542f, storeys: 2, features: ['schornstein', 'gaube', 'vordach'], label: 'Burggasthof' },
  bahnhof: { roof: 'walm', ridge: 'v', wall: 0xd4ae6e, roofColor: 0x8f4a30, storeys: 2, features: ['uhr', 'turm', 'vordach'], label: 'Bahnhof' },
  sparkasse: { roof: 'flach', pattern: 'dach', wall: 0xf0e1c7, roofColor: 0x6f7478, storeys: 3, features: ['lichtkuppel', 'vordach'], label: 'Sparkasse' },
  hotel: { roof: 'walm', ridge: 'v', wall: 0xc9edf0, roofColor: 0x9e4f34, storeys: 4, features: ['schornstein', 'vordach'], label: 'Hotel' },
  lokschuppen: { roof: 'flach', pattern: 'dach', wall: 0x9a6a50, roofColor: 0x5f6468, storeys: 1, features: ['lichtkuppel', 'tor'], label: 'Lokschuppen' },
  schulzentrum: { roof: 'flach', pattern: 'dach', wall: 0xe8dcc0, roofColor: 0x7a7f83, storeys: 2, features: ['lichtkuppel'], label: 'Schulzentrum' },
  wohnblock: { roof: 'flach', pattern: 'dach', wall: 0xf0e1c7, roofColor: 0x8a8f93, storeys: 4, features: ['schornstein'] },
  tribuene: { roof: 'pult', ridge: 'h', pattern: 'dach', wall: INDUSTRIE, roofColor: 0x556070, storeys: 1, label: 'Stadion' },
  sporthalle: { roof: 'walm', ridge: 'h', wall: 0xdccdb0, roofColor: 0x8f4a30, storeys: 1, features: ['lichtkuppel'], label: 'Sporthalle' },
  strandbad: { roof: 'flach', pattern: 'dach', wall: 0xe8e4d8, roofColor: 0x7a7f83, storeys: 1, features: ['vordach'], label: 'Strandbad' },
  bootshaus: { roof: 'sattel', ridge: 'v', wall: 0xc3a878, roofColor: 0x6b6257, storeys: 1, label: 'Bootshaus' },
  wasserturm: { roof: 'zelt', wall: 0x9a6a50, roofColor: 0x556070, storeys: 4, label: 'Wasserturm' },
};

/** Beschriftete Hallen im Gewerbehafen. */
const HALLEN: Readonly<Record<string, string>> = { spedition: 'Spedition', containerlager: 'Containerlager', werft: 'Werft', fischhalle: 'Fischhalle', gueterhalle: 'Güterhalle' };

/** Bebauung: Jedes Grundstück trägt genau ein Gebäude über seinem vollen Grundriss (wie in Zahlenheim). */
export function addBebauung(k: MapKit): void {
  let n = 0;
  const g = (area: AreaKind, zweck: string, x: number, y: number, w: number, h: number): void => {
    n += 1;
    k.lot(`lot-termstadt-${zweck}-${String(n).padStart(3, '0')}`, area, zweck, x, y, w, h);
  };
  const reihe = (area: AreaKind, zweck: string, xs: readonly number[], y: number, w: number, h: number): void => {
    for (const x of xs) g(area, zweck, x, y, w, h);
  };

  // ── Altstadt: Bebauung um den x-Platz ────────────────────────────────────────────────────────────────────────
  g('altstadt', 'kaufhaus', 2416, 1040, 320, 256);
  g('altstadt', 'buergerhaus', 2736, 1040, 208, 112);
  g('altstadt', 'buergerhaus', 2992, 1040, 208, 112);
  g('altstadt', 'rathaus', 3200, 1040, 336, 256);
  g('altstadt', 'buergerhaus', 2416, 1344, 320, 256);
  g('altstadt', 'cafe', 2736, 1488, 208, 112);
  g('altstadt', 'buchladen', 2992, 1488, 208, 112);
  g('altstadt', 'stadtarchiv', 3200, 1344, 336, 256);
  // Häuser an den Gassen und an der Innenseite der Stadtmauer
  g('altstadt', 'buergerhaus', 2000, 1040, 352, 176);
  g('altstadt', 'buergerhaus', 2000, 1424, 352, 176);
  g('altstadt', 'stadtkirche', 3696, 1168, 320, 208);
  g('altstadt', 'buergerhaus', 3600, 1472, 512, 128);
  reihe('altstadt', 'buergerhaus', [1792, 2096, 2400, 2704, 3104, 3408, 3712, 4016], 832, 288, 144);
  reihe('altstadt', 'buergerhaus', [1792, 2080, 2368, 2656, 3008, 3296, 3584, 3872], 1664, 272, 128);
  for (const x of [1792, 4176]) for (const y of [1040, 1232, 1424]) g('altstadt', 'buergerhaus', x, y, 144, 176);
  // Stadtmauer mit Öffnungen an den vier Toren, Tortürme davor
  for (const [x, y, w, h] of [
    [1760, 800, 1264, 32], [3088, 800, 1264, 32],
    [1760, 832, 32, 144], [1760, 1040, 32, 784], [4320, 832, 32, 144], [4320, 1040, 32, 784],
    [1792, 1792, 1152, 32], [2992, 1792, 1328, 32],
  ] as const) g('altstadt', 'stadtmauer', x, y, w, h);
  for (const [x, y] of [[2960, 736], [3088, 736], [1696, 912], [1696, 1040], [4352, 912], [4352, 1040], [2880, 1824], [2992, 1824]] as const) g('altstadt', 'torturm', x, y, 64, 64);
  // Vorstadt nördlich des Nordrings
  reihe('altstadt', 'wohnhaus', [1616, 1968, 2320, 2640, 3136, 3472, 3808, 4144], 352, 304, 192);

  // ── Burgberg ─────────────────────────────────────────────────────────────────────────────────────────────────
  g('gruener_ortsrand', 'sternwarte', 720, 336, 208, 160);
  g('gruener_ortsrand', 'aussichtsturm', 560, 624, 112, 112);
  for (const [x, y, w, h] of [[816, 592, 128, 32], [1008, 592, 128, 32], [816, 624, 32, 112], [1104, 624, 32, 112], [816, 736, 96, 32]] as const) g('gruener_ortsrand', 'burgruine', x, y, w, h);
  g('gruener_ortsrand', 'gasthaus', 768, 1552, 304, 176);
  g('gruener_ortsrand', 'wohnhaus', 1088, 1552, 288, 176);
  reihe('gruener_ortsrand', 'wohnhaus', [496, 800, 1104], 1760, 288, 176);

  // ── Bahnhofsviertel ──────────────────────────────────────────────────────────────────────────────────────────
  g('schul_wohnviertel', 'bahnhof', 5664, 1136, 304, 432);
  g('schul_wohnviertel', 'lokschuppen', 5664, 672, 304, 240);
  g('schul_wohnviertel', 'gueterhalle', 5664, 1632, 304, 240);
  g('schul_wohnviertel', 'sparkasse', 4624, 1360, 272, 224);
  g('schul_wohnviertel', 'hotel', 4912, 1360, 272, 288);
  reihe('schul_wohnviertel', 'buergerhaus', [4624, 4944, 5264], 672, 288, 208);
  reihe('schul_wohnviertel', 'buergerhaus', [4624, 4944, 5264], 1040, 288, 192);
  reihe('schul_wohnviertel', 'buergerhaus', [4624, 4944, 5264], 1744, 288, 192);
  reihe('schul_wohnviertel', 'wohnhaus', [4480, 4816, 5152, 5488], 352, 304, 192);

  // ── Neubausiedlung ───────────────────────────────────────────────────────────────────────────────────────────
  for (const y of [2688, 2848, 3104, 3264, 3520, 3680, 3936]) g('schul_wohnviertel', 'wohnhaus', 304, y, 336, 144);
  g('schul_wohnviertel', 'wohnblock', 736, 2688, 320, 144);
  g('schul_wohnviertel', 'wohnblock', 736, 2848, 320, 144);
  g('schul_wohnviertel', 'wohnblock', 1152, 2688, 336, 176);
  g('schul_wohnviertel', 'schulzentrum', 1152, 3088, 336, 176);
  g('schul_wohnviertel', 'wohnblock', 1152, 3504, 336, 144);
  g('schul_wohnviertel', 'wohnblock', 1152, 3680, 336, 144);
  g('schul_wohnviertel', 'wohnblock', 736, 3920, 320, 176);
  g('schul_wohnviertel', 'wohnblock', 1152, 3920, 336, 176);
  reihe('schul_wohnviertel', 'wohnhaus', [736, 1152], 4304, 320, 160);

  // ── Sportpark und Badesee ────────────────────────────────────────────────────────────────────────────────────
  g('freizeit_sport', 'tribuene', 1760, 2704, 800, 112);
  g('freizeit_sport', 'sporthalle', 2640, 2704, 272, 224);
  g('freizeit_sport', 'strandbad', 3040, 2704, 256, 160);
  reihe('freizeit_sport', 'wohnhaus', [3456, 3792, 4128], 2704, 320, 160);
  g('freizeit_sport', 'bootshaus', 4304, 3280, 128, 176);
  reihe('freizeit_sport', 'wohnhaus', [3040, 3392, 3744, 4096], 3984, 336, 192);

  // ── Gewerbehafen ─────────────────────────────────────────────────────────────────────────────────────────────
  g('gewerbegebiet', 'spedition', 4640, 2704, 336, 224);
  g('gewerbegebiet', 'containerlager', 5312, 2704, 336, 224);
  reihe('gewerbegebiet', 'gewerbehalle', [4624, 4976, 5328], 3392, 320, 240);
  reihe('gewerbegebiet', 'gewerbehalle', [4624, 4976, 5328], 3936, 320, 240);
  reihe('gewerbegebiet', 'gewerbehalle', [4624, 5008, 5392], 4304, 352, 176);
  g('gewerbegebiet', 'wasserturm', 5840, 3360, 128, 128);
  g('gewerbegebiet', 'werft', 5776, 3584, 272, 256);
  g('gewerbegebiet', 'fischhalle', 5776, 3904, 272, 240);

  // Mauerrest der versunkenen Mühle (W2-7); neue Gebäude immer am Ende ergänzen, weil die Kennungen fortlaufend nummeriert sind
  g('gruener_ortsrand', 'muehle', 640, 2064, 128, 32);

  for (const lot of k.lots) {
    const modul = MODULE[lot.purpose];
    if (modul) build(k, lot, lot.purpose, modul);
    else if (lot.purpose === 'wohnhaus') wohnhaus(k, lot);
    else if (lot.purpose === 'buergerhaus') buergerhaus(k, lot);
    else halle(k, lot, HALLEN[lot.purpose]);
  }
}

/** Gebäudemodule, die nur Termstadt verwendet (Tests: jede Art hat eine Fassadengestaltung). */
export const TERMSTADT_MODULE: readonly BuildingStyle['module'][] = Object.keys(MODULE);
