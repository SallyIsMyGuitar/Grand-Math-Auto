import { FESTPLATZ } from '../../../leben/kulissenTermstadt';
import { festeKulissen } from '../../../leben/kulissen';
import { ausstattungsSetzer, strassenlaternen, type Setzer } from '../zahlenheim/ausstattung';
import type { MapKit } from '../zahlenheim/kit';

/** Baumreihe von (x, y) mit Abstand (dx, dy). */
function baumreihe(put: Setzer, area: string, x: number, y: number, dx: number, dy: number, n: number): void {
  for (let i = 0; i < n; i++) put('baum', { x: x + i * dx, y: y + i * dy, w: 26, h: 26 }, i % 6, area);
}

/** Ausstattung Termstadts; Objekte auf belegten Flächen werden vom Setzer übergangen. */
export function addAusstattung(k: MapKit, width: number, height: number): void {
  const put = ausstattungsSetzer(k, width, height);

  // TB: Kulissen zuerst, damit Bäume und Bänke ihnen ausweichen
  for (const r of festeKulissen('termstadt')) put('kulisse', r, 0, 'szene');

  // x-Platz: Brunnen in der Mitte, Blumenkübel auf den beiden Diagonalen bilden das „x“
  put('brunnen', { x: 2942, y: 1294, w: 52, h: 52 }, 0, 'x-platz');
  for (const [dx, dy] of [[60, 44], [108, 78]] as const) {
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) put('blumenkuebel', { x: 2968 + sx * dx - 14, y: 1320 + sy * dy - 10, w: 28, h: 20 }, 0, 'x-platz');
  }
  put('bank', { x: 3154, y: 1424, w: 34, h: 16 }, 0, 'x-platz');
  for (const [x, y] of [[2746, 1162], [3180, 1162], [2746, 1468], [3180, 1468]] as const) put('laterne', { x, y, w: 10, h: 10 }, 0, 'x-platz');

  // Altstadt: Kirchhof, Hinterhof, Grünanlage im Stadtgraben
  for (const x of [3624, 4062]) baumreihe(put, 'kirchhof', x, 1070, 0, 90, 5);
  put('bank', { x: 3840, y: 1400, w: 34, h: 16 }, 0, 'kirchhof');
  baumreihe(put, 'hinterhof', 2030, 1260, 72, 0, 5);
  put('bank', { x: 2150, y: 1360, w: 34, h: 16 }, 0, 'hinterhof');
  baumreihe(put, 'graben', 1650, 700, 150, 0, 19);
  for (const x of [1640, 4430]) baumreihe(put, 'graben', x, 860, 0, 130, 8);
  baumreihe(put, 'graben', 2310, 1866, 140, 0, 15);

  // Burgberg: lockerer Baumbestand
  for (let i = 0; i < 40; i++) {
    const x = 300 + ((i * 397) % 980);
    const y = 330 + ((i * 251) % 1010);
    put('baum', { x, y, w: 26, h: 26 }, i % 2 ? 5 : i % 6, 'burgberg');
  }
  put('bank', { x: 1010, y: 690, w: 34, h: 16 }, 0, 'burgberg');

  // Bahnhofsviertel
  for (const [x, y] of [[5240, 1400], [5490, 1400], [5240, 1610], [5490, 1610]] as const) put('bank', { x, y, w: 34, h: 16 }, 0, 'bahnhofplatz');
  put('fahrradstaender', { x: 5300, y: 1480, w: 40, h: 16 }, 0, 'bahnhofplatz');
  put('fahrradstaender', { x: 5430, y: 1480, w: 40, h: 16 }, 0, 'bahnhofplatz');
  for (const y of [1000, 1240, 1480, 1720]) put('bank', { x: 6014, y, w: 16, h: 34 }, 0, 'bahnsteig');
  baumreihe(put, 'bahnhof-garten', 4650, 930, 110, 0, 8);

  // Neubausiedlung: Spielplatz, Pausenhof, Baustelle
  put('schaukel', { x: 768, y: 3130, w: 72, h: 32 }, 0, 'siedlungspark');
  put('rutsche', { x: 980, y: 3120, w: 28, h: 64 }, 0, 'siedlungspark');
  put('sandkasten', { x: 768, y: 3320, w: 72, h: 48 }, 0, 'siedlungspark');
  put('klettergeruest', { x: 970, y: 3320, w: 48, h: 48 }, 0, 'siedlungspark');
  put('wippe', { x: 864, y: 3240, w: 64, h: 16 }, 0, 'siedlungspark');
  put('bank', { x: 770, y: 3240, w: 34, h: 16 }, 0, 'siedlungspark');
  for (let i = 0; i < 3; i++) put('fahrradstaender', { x: 1200 + i * 60, y: 3276, w: 40, h: 16 }, 0, 'pausenhof');
  put('bank', { x: 1410, y: 3380, w: 34, h: 16 }, 0, 'pausenhof');
  for (const [x, y, v] of [[760, 3530, 0], [960, 3530, 2], [760, 3770, 1]] as const) put('container', { x, y, w: 42, h: 16 }, v, 'bauplatz');
  for (const [x, y] of [[860, 3600], [900, 3600], [860, 3700], [980, 3700]] as const) put('palette', { x, y, w: 26, h: 16 }, 0, 'bauplatz');

  // Sportpark und Badesee
  put('sporttor', { x: 1772, y: 3040, w: 10, h: 64 }, 0, 'stadion');
  put('sporttor', { x: 2538, y: 3040, w: 10, h: 64 }, 0, 'stadion');
  for (let y = 3480; y < 4090; y += 104) {
    for (let x = 1710; x < 2850; x += 116) if ((x * 31 + y * 17) % 5 !== 0 && x < FESTPLATZ.x - 66) put('baum', { x: x + ((y / 8) % 40), y, w: 26, h: 26 }, (x + y) % 6, 'auwald');
  }
  for (const [x, y] of [[1900, 3540], [2200, 3680], [2000, 3890], [2230, 3980]] as const) put('bank', { x, y, w: 34, h: 16 }, 0, 'auwald');
  for (let i = 0; i < 12; i++) put('liege', { x: 3290 + i * 74, y: 3802, w: 28, h: 12 }, 0, 'strand');
  baumreihe(put, 'badesee', 3110, 2940, 0, 120, 8);
  baumreihe(put, 'badesee', 3330, 2928, 150, 0, 7);
  baumreihe(put, 'badesee', 3200, 3860, 160, 0, 8);
  baumreihe(put, 'suedwiese', 1660, 4330, 200, 0, 14);
  baumreihe(put, 'suedwiese', 1760, 4430, 200, 0, 14);

  // Gewerbehafen: Containerreihen auf dem Lagerhof, Paletten am Kai
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) if (i !== 4) put('container', { x: 4680 + i * 104, y: 2990 + r * 66, w: 84, h: 32 }, (r + i) % 6, 'containerhof');
  for (let y = 2700; y < 3260; y += 110) put('palette', { x: 5800, y, w: 26, h: 16 }, 0, 'kai');
  for (const [x, y] of [[4900, 3700], [5100, 3850], [5400, 3720]] as const) put('container', { x, y, w: 84, h: 32 }, (x / 100) % 6, 'werkhof');
  for (const [x, y] of [[5010, 3700], [5250, 3780]] as const) put('palette', { x, y, w: 26, h: 16 }, 0, 'werkhof');

  // Wahrzeichen im Wasser (W2-7): Der Setzer meidet Wasserflächen, deshalb direkt eingetragen.
  k.decorations.push(
    { id: 'termstadt-muehlrad', kind: 'muehlrad', rect: { x: 648, y: 2150, w: 112, h: 104 } },
    { id: 'termstadt-lastkahn', kind: 'lastkahn', rect: { x: 5846, y: 2896, w: 92, h: 212 } },
    // IM-1: zwei Hafenkräne auf Sockeln im Becken, sie reichen vom Kai bis zum Frachtschiff
    { id: 'termstadt-hafenkran-1', kind: 'hafenkran', rect: { x: 5850, y: 2600, w: 44, h: 44 } },
    { id: 'termstadt-hafenkran-2', kind: 'hafenkran', rect: { x: 5850, y: 2790, w: 44, h: 44 } },
  );

  strassenlaternen(k, put, 16, 1.4);
}
