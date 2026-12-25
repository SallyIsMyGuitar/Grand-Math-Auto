// Einrichtung der Innenräume je Gebäude (IR-1): Jeder Raum hat eigenen Boden, eigene Wandfarbe, eigene Einrichtung und
// Wanddeko, damit man am Raum erkennt, wo man ist. Reine Daten in einem Normrahmen: Innenfläche 320 × 192 px, Tür unten
// mittig (u nach rechts, v von der Rückwand zur Tür). `layout.ts` dreht bzw. spiegelt den Rahmen so, dass die Innentür auf
// derselben Seite liegt wie die Außentür (IR-2). Gegenstände mit v < 0 hängen an der Rückwand.

/** Kollidierende Einrichtung. */
export type FurnitureKind =
  | 'theke' | 'regal' | 'tisch' | 'werkbank' | 'heu' | 'kiste' | 'bank' | 'pult'
  | 'ofen' | 'brotregal' | 'vitrine' | 'eistheke' | 'eistruhe' | 'tischrund' | 'saecke'
  | 'altar' | 'kirchenbank' | 'orgel' | 'kerze' | 'taufstein'
  | 'schulbank' | 'lehrerpult' | 'buecherregal' | 'lesetisch' | 'globus'
  | 'schalter' | 'aktenschrank' | 'pflanze'
  | 'gondel' | 'kuehlregal' | 'kasse' | 'obststand' | 'einkaufswagen'
  | 'hochregal' | 'bretter' | 'farben' | 'palette' | 'stapler'
  | 'hebebuehne' | 'reifen' | 'oelfass' | 'werkzeugwagen'
  | 'snackregal' | 'kaffeeautomat' | 'zeitungsstand'
  | 'bar' | 'pokalvitrine'
  | 'turnkasten' | 'ballwagen'
  | 'spinde' | 'kiosk' | 'drehkreuz' | 'automat'
  | 'traktor' | 'kuh' | 'trog'
  | 'herd' | 'kuechenzeile' | 'esstisch' | 'hofregal' | 'kartoffelkiste' | 'fass'
  // GZ-E2: Gebäude, die vorher keinen Zweck hatten
  | 'feuerwehrauto' | 'bus' | 'fahrrad' | 'pflanzentisch' | 'mischpult' | 'druckmaschine' | 'solarmodul' | 'getraenkekisten'
  | 'postfach' | 'angel' | 'foerderband'
  // W3-6, W4-6: Achsenburg und Wurzelburg
  | 'spiegel' | 'ritter' | 'wurzel' | 'tropfstein' | 'fernrohr' | 'schaltschrank' | 'boot' | 'saeule' | 'laterne'
  // Termstadt (W2-7)
  | 'kessel' | 'tresor' | 'container'
  // GO-1: weitere Betriebe in Achsenburg und Wurzelburg (gezeichnet in `scenes/moebelBetriebe34.ts`)
  | 'toepferscheibe' | 'webstuhl' | 'bienenkasten' | 'pilzbeet' | 'segel' | 'geigen' | 'stellhebel' | 'kinosessel' | 'modellbahn' | 'spielbrett' | 'stoffballen' | 'kristalle'
  // HB-1: Wohnhäuser und kleine Betriebe (Zeichnung in scenes/moebelHaeuser.ts)
  | 'bett' | 'sofa' | 'fernseher' | 'kamin' | 'klavier' | 'friseurstuhl' | 'liege' | 'naehmaschine' | 'aquarium' | 'spielzeug' | 'staffelei'
  | 'schreibtisch' | 'kamera' | 'seilrolle';

/** Nicht kollidierende Deko: Bodenflächen und Wandschmuck (Wand: v < 0). */
export type DecorKind =
  | 'laeufer' | 'teppich' | 'matte' | 'turnmatte' | 'spielfeld' | 'warnlinie' | 'fahrspur' | 'oelfleck' | 'strohhaufen' | 'huhn'
  | 'fenster' | 'buntglas' | 'bild' | 'uhr' | 'tafel' | 'stadtplan' | 'wimpel' | 'dartscheibe' | 'werkzeugwand'
  | 'basketballkorb' | 'sprossenwand' | 'rettungsring' | 'preistafel' | 'kreuz' | 'regalbrett' | 'kletterwand' | 'onair'
  | 'leinwand';

/** Bodenbelag. */
export type FloorArt = 'dielen' | 'fliesen' | 'stein' | 'hallenboden' | 'estrich' | 'stroh' | 'teppichboden' | 'kacheln';

/** Gegenstand im Normrahmen: Art, u, v, Breite (entlang u), Tiefe (entlang v). */
export type Item<K extends string> = readonly [K, number, number, number, number];

export interface RoomDesign {
  readonly floor: { readonly art: FloorArt; readonly base: keyof typeof FARBE; readonly muster: keyof typeof FARBE };
  readonly wall: keyof typeof FARBE;
  readonly furniture: readonly Item<FurnitureKind>[];
  readonly decor: readonly Item<DecorKind>[];
  /** Haupt-NPC und weitere Personen (Normrahmen). */
  readonly npc: readonly [number, number];
  readonly extras: readonly [readonly [number, number], readonly [number, number]];
}

/** Farbnamen der Palette v2, die die Raumdaten verwenden dürfen (Werte stehen in `scenes/chunks/palette.ts`). */
export const FARBE = {
  N4: 'N4', N5: 'N5', N6: 'N6', N7: 'N7', N8: 'N8', S2: 'S2', S3: 'S3', S4: 'S4', R2: 'R2', R4: 'R4', R5: 'R5',
  B2: 'B2', B3: 'B3', G2: 'G2', G3: 'G3', G4: 'G4', W2: 'W2', W3: 'W3', W4: 'W4', E2: 'E2', E3: 'E3', E4: 'E4',
  H1: 'H1', H2: 'H2', H3: 'H3', H4: 'H4', A1: 'A1', A3: 'A3', A4: 'A4', A6: 'A6', A7: 'A7',
} as const;

/** Normrahmen der Innenfläche: Breite entlang der Türwand, Tiefe von der Rückwand zur Tür. */
export const NORM = { w: 320, d: 192 } as const;

/** Freizuhaltender Gang vor der Tür (Normrahmen): hier steht keine Einrichtung. */
export const TUERGANG = { u0: 124, u1: 196, v0: 112 } as const;

export const ROOM_DESIGNS: Readonly<Record<string, RoomDesign>> = {
  'innen-baeckerei': {
    floor: { art: 'dielen', base: 'H3', muster: 'H2' },
    wall: 'N7',
    furniture: [
      ['ofen', 4, 0, 76, 34],
      ['brotregal', 96, 0, 220, 16],
      ['vitrine', 88, 56, 144, 22],
      ['saecke', 6, 52, 30, 36],
      ['tischrund', 24, 128, 28, 28],
      ['tischrund', 266, 128, 28, 28],
    ],
    decor: [
      ['fenster', 230, -14, 36, 12],
      ['preistafel', 120, -14, 60, 12],
      ['laeufer', 136, 164, 48, 28],
      ['teppich', 250, 112, 60, 60],
    ],
    npc: [252, 68],
    extras: [[60, 70], [104, 112]],
  },
  'innen-eisdiele': {
    floor: { art: 'fliesen', base: 'N8', muster: 'A7' },
    wall: 'A7',
    furniture: [
      ['eistruhe', 6, 0, 44, 28],
      ['regal', 262, 0, 54, 16],
      ['eistheke', 80, 44, 160, 26],
      ['tischrund', 18, 110, 26, 26],
      ['tischrund', 62, 150, 26, 26],
      ['tischrund', 270, 120, 26, 26],
    ],
    decor: [
      ['preistafel', 110, -14, 100, 12],
      ['fenster', 20, -14, 30, 12],
      ['fenster', 270, -14, 30, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [256, 62],
    extras: [[40, 62], [226, 154]],
  },
  'innen-rathaus': {
    floor: { art: 'stein', base: 'N6', muster: 'N5' },
    wall: 'B3',
    furniture: [
      ['aktenschrank', 0, 0, 40, 18],
      ['aktenschrank', 280, 0, 40, 18],
      ['pflanze', 112, 2, 16, 16],
      ['pflanze', 192, 2, 16, 16],
      ['schalter', 34, 36, 100, 22],
      ['schalter', 186, 36, 100, 22],
      ['bank', 2, 116, 16, 60],
      ['bank', 302, 116, 16, 60],
    ],
    decor: [
      ['stadtplan', 132, -14, 56, 12],
      ['wimpel', 60, -14, 20, 12],
      ['wimpel', 240, -14, 20, 12],
      ['laeufer', 140, 20, 40, 172],
    ],
    npc: [84, 76],
    extras: [[236, 76], [40, 160]],
  },
  'innen-kirche': {
    floor: { art: 'stein', base: 'S4', muster: 'S3' },
    wall: 'N6',
    furniture: [
      ['altar', 130, 6, 60, 22],
      ['kerze', 108, 10, 10, 10],
      ['kerze', 202, 10, 10, 10],
      ['orgel', 4, 0, 44, 30],
      ['taufstein', 274, 14, 22, 22],
      ['kirchenbank', 22, 56, 96, 12],
      ['kirchenbank', 22, 84, 96, 12],
      ['kirchenbank', 22, 112, 96, 12],
      ['kirchenbank', 22, 140, 96, 12],
      ['kirchenbank', 202, 56, 96, 12],
      ['kirchenbank', 202, 84, 96, 12],
      ['kirchenbank', 202, 112, 96, 12],
      ['kirchenbank', 202, 140, 96, 12],
    ],
    decor: [
      ['laeufer', 142, 30, 36, 162],
      ['kreuz', 154, -14, 12, 12],
      ['buntglas', 70, -14, 22, 12],
      ['buntglas', 228, -14, 22, 12],
    ],
    npc: [160, 42],
    extras: [[62, 40], [224, 172]],
  },
  'innen-schule': {
    floor: { art: 'dielen', base: 'H4', muster: 'H3' },
    wall: 'N7',
    furniture: [
      ['globus', 6, 6, 16, 16],
      ['lehrerpult', 130, 22, 60, 18],
      ['buecherregal', 282, 0, 36, 16],
      ['schulbank', 24, 60, 48, 16],
      ['schulbank', 96, 60, 48, 16],
      ['schulbank', 176, 60, 48, 16],
      ['schulbank', 248, 60, 48, 16],
      ['schulbank', 24, 94, 48, 16],
      ['schulbank', 96, 94, 48, 16],
      ['schulbank', 176, 94, 48, 16],
      ['schulbank', 248, 94, 48, 16],
    ],
    decor: [
      ['tafel', 96, -15, 128, 13],
      ['uhr', 250, -14, 12, 12],
      ['bild', 30, -14, 24, 12],
      ['matte', 136, 168, 48, 24],
    ],
    npc: [44, 150],
    extras: [[106, 30], [278, 150]],
  },
  'innen-bibliothek': {
    floor: { art: 'teppichboden', base: 'G3', muster: 'G2' },
    wall: 'E2',
    furniture: [
      ['buecherregal', 0, 0, 140, 16],
      ['buecherregal', 180, 0, 140, 16],
      ['buecherregal', 22, 36, 14, 76],
      ['buecherregal', 52, 36, 14, 76],
      ['buecherregal', 254, 36, 14, 76],
      ['buecherregal', 284, 36, 14, 76],
      ['lesetisch', 98, 56, 50, 28],
      ['lesetisch', 172, 56, 50, 28],
      ['theke', 6, 142, 62, 20],
      ['globus', 290, 152, 18, 18],
    ],
    decor: [
      ['teppich', 92, 44, 136, 52],
      ['uhr', 154, -14, 12, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [40, 126],
    extras: [[160, 36], [236, 120]],
  },
  'innen-supermarkt': {
    floor: { art: 'fliesen', base: 'N8', muster: 'N6' },
    wall: 'A3',
    furniture: [
      ['kuehlregal', 0, 0, 320, 16],
      ['gondel', 22, 40, 100, 16],
      ['gondel', 22, 80, 100, 16],
      ['gondel', 198, 40, 100, 16],
      ['gondel', 198, 80, 100, 16],
      ['obststand', 132, 40, 56, 30],
      ['kasse', 36, 128, 44, 20],
      ['kasse', 240, 128, 44, 20],
      ['einkaufswagen', 290, 168, 24, 16],
    ],
    decor: [
      ['preistafel', 40, -14, 40, 12],
      ['preistafel', 240, -14, 40, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [58, 164],
    extras: [[160, 94], [72, 68]],
  },
  'innen-baumarkt': {
    floor: { art: 'estrich', base: 'N6', muster: 'N5' },
    wall: 'A6',
    furniture: [
      ['hochregal', 0, 0, 120, 22],
      ['hochregal', 200, 0, 120, 22],
      ['regal', 20, 48, 16, 84],
      ['regal', 284, 48, 16, 84],
      ['bretter', 60, 56, 82, 24],
      ['farben', 178, 56, 82, 24],
      ['werkbank', 6, 150, 58, 28],
      ['kasse', 252, 150, 50, 20],
    ],
    decor: [
      ['warnlinie', 0, 26, 120, 4],
      ['warnlinie', 200, 26, 120, 4],
      ['preistafel', 136, -14, 48, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 38],
    extras: [[82, 164], [236, 110]],
  },
  'innen-lager': {
    floor: { art: 'estrich', base: 'N5', muster: 'N4' },
    wall: 'N4',
    furniture: [
      ['hochregal', 0, 0, 320, 22],
      ['palette', 22, 46, 40, 40],
      ['palette', 70, 46, 40, 40],
      ['palette', 210, 46, 40, 40],
      ['palette', 258, 46, 40, 40],
      ['stapler', 128, 34, 30, 46],
      ['kiste', 6, 130, 30, 30],
      ['kiste', 284, 130, 30, 30],
    ],
    decor: [
      ['fahrspur', 118, 26, 4, 166],
      ['fahrspur', 198, 26, 4, 166],
      ['warnlinie', 0, 26, 320, 4],
    ],
    npc: [184, 60],
    extras: [[44, 110], [258, 110]],
  },
  'innen-autowerkstatt': {
    floor: { art: 'estrich', base: 'N5', muster: 'N4' },
    wall: 'B2',
    furniture: [
      ['werkbank', 0, 0, 90, 22],
      ['hebebuehne', 104, 20, 112, 66],
      ['reifen', 286, 0, 32, 32],
      ['oelfass', 6, 152, 20, 20],
      ['oelfass', 30, 152, 20, 20],
      ['werkzeugwagen', 262, 108, 26, 20],
    ],
    decor: [
      ['werkzeugwand', 6, -14, 80, 12],
      ['warnlinie', 98, 14, 124, 4],
      ['warnlinie', 98, 90, 124, 4],
      ['oelfleck', 60, 110, 20, 12],
      ['oelfleck', 230, 60, 14, 10],
      ['fenster', 230, -14, 40, 12],
    ],
    npc: [240, 52],
    extras: [[56, 60], [226, 162]],
  },
  'innen-tankstelle': {
    floor: { art: 'fliesen', base: 'N7', muster: 'N6' },
    wall: 'A4',
    furniture: [
      ['kuehlregal', 0, 0, 120, 16],
      ['snackregal', 22, 40, 16, 80],
      ['snackregal', 62, 40, 16, 80],
      ['zeitungsstand', 104, 72, 24, 28],
      ['theke', 200, 28, 100, 24],
      ['kasse', 206, 30, 30, 18],
      ['kaffeeautomat', 290, 140, 26, 26],
    ],
    decor: [
      ['preistafel', 210, -14, 80, 12],
      ['fenster', 140, -14, 40, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [252, 68],
    extras: [[154, 40], [240, 150]],
  },
  'innen-vereinsheim': {
    floor: { art: 'dielen', base: 'H2', muster: 'H1' },
    wall: 'G2',
    furniture: [
      ['pokalvitrine', 0, 0, 60, 18],
      ['bar', 196, 0, 124, 24],
      ['tisch', 36, 60, 52, 28],
      ['tisch', 36, 120, 52, 28],
      ['tisch', 232, 80, 52, 28],
    ],
    decor: [
      ['wimpel', 80, -14, 20, 12],
      ['wimpel', 110, -14, 20, 12],
      ['wimpel', 140, -14, 20, 12],
      ['dartscheibe', 170, -14, 12, 12],
      ['teppich', 28, 52, 68, 104],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [252, 42],
    extras: [[112, 40], [252, 140]],
  },
  'innen-sporthalle': {
    floor: { art: 'hallenboden', base: 'H4', muster: 'H3' },
    wall: 'B3',
    furniture: [
      ['turnkasten', 24, 40, 36, 24],
      ['bank', 240, 36, 64, 12],
      ['ballwagen', 284, 150, 24, 24],
    ],
    decor: [
      ['spielfeld', 14, 14, 292, 164],
      ['turnmatte', 22, 120, 62, 40],
      ['basketballkorb', 148, -14, 24, 12],
      ['sprossenwand', 8, -14, 60, 12],
      ['sprossenwand', 252, -14, 60, 12],
    ],
    npc: [160, 64],
    extras: [[60, 88], [54, 142]],
  },
  'innen-freibad': {
    floor: { art: 'kacheln', base: 'W4', muster: 'W3' },
    wall: 'W3',
    furniture: [
      ['spinde', 0, 0, 100, 18],
      ['automat', 292, 0, 24, 20],
      ['kiosk', 196, 34, 100, 26],
      ['bank', 6, 58, 16, 66],
      ['drehkreuz', 100, 140, 16, 16],
    ],
    decor: [
      ['rettungsring', 120, -14, 12, 12],
      ['preistafel', 206, -14, 80, 12],
      ['matte', 32, 60, 30, 60],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [56, 146],
    extras: [[250, 78], [160, 44]],
  },
  'innen-scheune': {
    floor: { art: 'stroh', base: 'E4', muster: 'E3' },
    wall: 'E2',
    furniture: [
      ['heu', 0, 0, 64, 40],
      ['heu', 0, 46, 40, 40],
      ['heu', 256, 0, 64, 40],
      ['heu', 280, 46, 40, 40],
      ['traktor', 108, 6, 92, 52],
      ['trog', 8, 152, 60, 16],
      ['kuh', 238, 118, 44, 24],
    ],
    decor: [
      ['strohhaufen', 70, 90, 40, 20],
      ['strohhaufen', 210, 70, 30, 16],
      ['huhn', 100, 140, 8, 8],
      ['huhn', 112, 150, 8, 8],
      ['werkzeugwand', 76, -14, 26, 12],
    ],
    npc: [64, 116],
    extras: [[232, 70], [226, 172]],
  },
  'innen-bauernhof': {
    floor: { art: 'dielen', base: 'E3', muster: 'E2' },
    wall: 'N7',
    furniture: [
      ['herd', 0, 0, 40, 28],
      ['kuechenzeile', 40, 0, 80, 18],
      ['esstisch', 40, 60, 72, 36],
      ['hofregal', 200, 0, 120, 18],
      ['kartoffelkiste', 210, 60, 28, 24],
      ['kartoffelkiste', 246, 60, 28, 24],
      ['theke', 240, 122, 64, 18],
    ],
    decor: [
      ['fenster', 140, -14, 36, 12],
      ['preistafel', 220, -14, 60, 12],
      ['teppich', 30, 50, 92, 56],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [272, 102],
    extras: [[142, 40], [60, 140]],
  },
  'innen-laden': {
    floor: { art: 'dielen', base: 'E3', muster: 'E2' },
    wall: 'A4',
    furniture: [
      ['regal', 0, 0, 320, 18],
      ['theke', 100, 46, 120, 22],
      ['regal', 0, 40, 18, 90],
      ['regal', 302, 40, 18, 90],
      ['fass', 40, 140, 22, 22],
      ['fass', 66, 140, 22, 22],
      ['kiste', 270, 150, 26, 26],
    ],
    decor: [
      ['preistafel', 130, -14, 60, 12],
      ['teppich', 96, 80, 128, 40],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [242, 62],
    extras: [[44, 92], [124, 100]],
  },
  // Schauplätze der Spezialmissionen (Räume aus dem Thread „Spezialmissionen ausbauen“; nur ein NPC, Platz für zwei weitere).
  'innen-labor': {
    floor: { art: 'fliesen', base: 'N8', muster: 'W4' },
    wall: 'W4',
    furniture: [
      ['werkbank', 0, 0, 120, 22],
      ['kuehlregal', 200, 0, 120, 16],
      ['lesetisch', 40, 64, 64, 28],
      ['lesetisch', 216, 64, 64, 28],
      ['aktenschrank', 0, 130, 30, 40],
      ['globus', 290, 150, 18, 18],
    ],
    decor: [
      ['tafel', 120, -15, 80, 13],
      ['warnlinie', 0, 26, 120, 4],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 50],
    extras: [[70, 110], [250, 110]],
  },
  'innen-eiskeller': {
    floor: { art: 'stein', base: 'N5', muster: 'N4' },
    wall: 'N4',
    furniture: [
      ['eistruhe', 0, 0, 60, 30],
      ['eistruhe', 260, 0, 60, 30],
      ['fass', 20, 60, 22, 22],
      ['fass', 46, 60, 22, 22],
      ['fass', 252, 60, 22, 22],
      ['fass', 278, 60, 22, 22],
      ['kiste', 6, 140, 30, 30],
      ['kiste', 284, 140, 30, 30],
    ],
    decor: [
      ['strohhaufen', 120, 20, 80, 24],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 70],
    extras: [[90, 110], [230, 110]],
  },
  'innen-alte-werkstatt': {
    floor: { art: 'estrich', base: 'S3', muster: 'S2' },
    wall: 'S2',
    furniture: [
      ['werkbank', 0, 0, 100, 22],
      ['werkzeugwagen', 110, 2, 26, 20],
      ['regal', 220, 0, 100, 18],
      ['oelfass', 8, 150, 20, 20],
      ['reifen', 288, 120, 30, 40],
      ['kiste', 250, 60, 28, 28],
      ['kiste', 40, 70, 28, 28],
    ],
    decor: [
      ['werkzeugwand', 140, -14, 60, 12],
      ['oelfleck', 100, 100, 24, 14],
      ['oelfleck', 200, 140, 18, 10],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 56],
    extras: [[90, 120], [230, 120]],
  },
  // GZ-E2: Räume der Gebäude, die vorher keinen Zweck hatten.
  'innen-pfarrhaus': {
    floor: { art: 'teppichboden', base: 'S3', muster: 'S2' },
    wall: 'N7',
    furniture: [
      ['buecherregal', 0, 0, 90, 16],
      ['aktenschrank', 280, 0, 40, 18],
      ['tisch', 30, 60, 80, 34],
      ['pult', 220, 40, 60, 22],
      ['pflanze', 300, 150, 16, 16],
      ['bank', 2, 120, 16, 56],
    ],
    decor: [
      ['kreuz', 154, -14, 12, 12],
      ['bild', 100, -14, 24, 12],
      ['fenster', 200, -14, 36, 12],
      ['teppich', 24, 50, 92, 54],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [250, 76],
    extras: [[70, 112], [250, 150]],
  },
  'innen-post': {
    floor: { art: 'fliesen', base: 'N8', muster: 'N7' },
    wall: 'A1',
    furniture: [
      ['postfach', 0, 0, 100, 16],
      ['schalter', 100, 36, 130, 22],
      ['kiste', 260, 0, 28, 28],
      ['kiste', 290, 0, 28, 28],
      ['tisch', 10, 100, 40, 60],
      ['automat', 290, 120, 26, 30],
    ],
    decor: [
      ['preistafel', 130, -14, 60, 12],
      ['uhr', 220, -14, 12, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [262, 52],
    extras: [[64, 80], [250, 140]],
  },
  'innen-druckerei': {
    floor: { art: 'hallenboden', base: 'N6', muster: 'N5' },
    wall: 'N7',
    furniture: [
      ['druckmaschine', 0, 0, 110, 40],
      ['druckmaschine', 200, 0, 120, 40],
      ['tisch', 40, 70, 70, 30],
      ['palette', 10, 130, 40, 40],
      ['hochregal', 290, 60, 30, 70],
      ['farben', 220, 140, 50, 22],
    ],
    decor: [
      ['warnlinie', 0, 44, 320, 4],
      ['bild', 140, -14, 40, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [155, 62],
    extras: [[70, 116], [250, 100]],
  },
  'innen-getraenkemarkt': {
    floor: { art: 'fliesen', base: 'N7', muster: 'N6' },
    wall: 'B3',
    furniture: [
      ['getraenkekisten', 0, 0, 140, 30],
      ['getraenkekisten', 180, 0, 140, 30],
      ['getraenkekisten', 0, 70, 30, 70],
      ['automat', 290, 70, 26, 30],
      ['kasse', 210, 110, 50, 26],
      ['einkaufswagen', 60, 150, 30, 20],
    ],
    decor: [
      ['preistafel', 130, -14, 60, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [240, 62],
    extras: [[300, 128], [80, 110]],
  },
  'innen-schreinerei': {
    floor: { art: 'estrich', base: 'H4', muster: 'H3' },
    wall: 'E3',
    furniture: [
      ['werkbank', 0, 0, 120, 22],
      ['bretter', 200, 0, 120, 20],
      ['werkbank', 30, 80, 80, 24],
      ['werkzeugwagen', 140, 2, 24, 20],
      ['kiste', 280, 60, 30, 30],
      ['hochregal', 0, 130, 24, 50],
    ],
    decor: [
      ['werkzeugwand', 210, -14, 60, 12],
      ['strohhaufen', 40, 108, 40, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [180, 50],
    extras: [[70, 126], [250, 120]],
  },
  'innen-fahrradladen': {
    floor: { art: 'estrich', base: 'N6', muster: 'N5' },
    wall: 'G4',
    furniture: [
      ['fahrrad', 10, 0, 40, 14],
      ['fahrrad', 60, 0, 40, 14],
      ['fahrrad', 220, 0, 40, 14],
      ['fahrrad', 270, 0, 40, 14],
      ['werkzeugwagen', 140, 4, 26, 20],
      ['reifen', 290, 90, 26, 40],
      ['theke', 30, 80, 90, 22],
      ['regal', 0, 120, 18, 60],
    ],
    decor: [
      ['werkzeugwand', 170, -14, 40, 12],
      ['oelfleck', 230, 60, 20, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [190, 50],
    extras: [[80, 126], [240, 110]],
  },
  'innen-gaertnerei': {
    floor: { art: 'fliesen', base: 'G4', muster: 'G3' },
    wall: 'W4',
    furniture: [
      ['pflanzentisch', 0, 0, 130, 24],
      ['pflanzentisch', 190, 0, 130, 24],
      ['pflanzentisch', 20, 70, 90, 24],
      ['pflanzentisch', 210, 70, 90, 24],
      ['saecke', 0, 140, 30, 36],
      ['kasse', 260, 140, 40, 24],
    ],
    decor: [
      ['fenster', 60, -14, 36, 12],
      ['fenster', 224, -14, 36, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 50],
    extras: [[62, 118], [236, 118]],
  },
  'innen-feuerwehr': {
    floor: { art: 'hallenboden', base: 'N6', muster: 'N5' },
    wall: 'R4',
    furniture: [
      ['feuerwehrauto', 10, 0, 70, 130],
      ['feuerwehrauto', 240, 0, 70, 130],
      ['spinde', 100, 0, 100, 16],
      ['bank', 100, 50, 16, 50],
    ],
    decor: [
      ['fahrspur', 10, 130, 70, 62],
      ['fahrspur', 240, 130, 70, 62],
      ['uhr', 214, -14, 12, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 58],
    extras: [[204, 96], [124, 124]],
  },
  'innen-kletterhalle': {
    floor: { art: 'hallenboden', base: 'B3', muster: 'B2' },
    wall: 'N7',
    furniture: [
      ['automat', 0, 40, 26, 30],
      ['bank', 0, 110, 16, 60],
      ['spinde', 300, 90, 20, 80],
      ['kiste', 260, 40, 28, 28],
    ],
    decor: [
      ['kletterwand', 0, -14, 320, 12],
      ['turnmatte', 0, 0, 320, 30],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 56],
    extras: [[70, 100], [240, 110]],
  },
  'innen-spielzeugfabrik': {
    floor: { art: 'hallenboden', base: 'N7', muster: 'N6' },
    wall: 'A7',
    furniture: [
      ['regal', 0, 0, 200, 16],
      ['foerderband', 0, 30, 240, 20],
      ['kiste', 260, 0, 28, 28],
      ['kiste', 290, 0, 28, 28],
      ['palette', 10, 130, 40, 40],
      ['hochregal', 290, 64, 30, 90],
    ],
    decor: [
      ['warnlinie', 0, 54, 240, 4],
      ['bild', 210, -14, 30, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [266, 46],
    extras: [[80, 90], [224, 120]],
  },
  'innen-busdepot': {
    floor: { art: 'hallenboden', base: 'N5', muster: 'N4' },
    wall: 'N6',
    furniture: [
      ['bus', 0, 0, 60, 160],
      ['bus', 260, 0, 60, 160],
      ['spinde', 100, 0, 80, 16],
      ['kaffeeautomat', 200, 0, 26, 22],
      ['tisch', 100, 50, 50, 30],
    ],
    decor: [
      ['tafel', 120, -14, 60, 12],
      ['warnlinie', 70, 0, 4, 192],
      ['warnlinie', 246, 0, 4, 192],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [200, 58],
    extras: [[124, 106], [218, 124]],
  },
  'innen-solarfirma': {
    floor: { art: 'estrich', base: 'N6', muster: 'N5' },
    wall: 'W4',
    furniture: [
      ['solarmodul', 0, 0, 80, 40],
      ['solarmodul', 100, 0, 80, 40],
      ['werkbank', 220, 0, 100, 22],
      ['pult', 30, 80, 60, 24],
      ['aktenschrank', 290, 60, 30, 40],
      ['kiste', 260, 140, 30, 30],
    ],
    decor: [
      ['tafel', 220, -14, 60, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [200, 58],
    extras: [[60, 124], [250, 112]],
  },
  'innen-radiosender': {
    floor: { art: 'teppichboden', base: 'B3', muster: 'B2' },
    wall: 'N4',
    furniture: [
      ['mischpult', 100, 20, 120, 26],
      ['tisch', 30, 90, 70, 30],
      ['buecherregal', 0, 0, 80, 16],
      ['aktenschrank', 280, 0, 40, 18],
      ['pflanze', 300, 150, 16, 16],
      ['bank', 2, 140, 16, 40],
    ],
    decor: [
      ['onair', 140, -14, 40, 12],
      ['bild', 240, -14, 24, 12],
      ['teppich', 90, 10, 140, 46],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 62],
    extras: [[250, 84], [60, 138]],
  },
  'innen-stall': {
    floor: { art: 'stroh', base: 'E4', muster: 'E3' },
    wall: 'E3',
    furniture: [
      ['kuh', 0, 10, 40, 24],
      ['kuh', 0, 50, 40, 24],
      ['kuh', 280, 10, 40, 24],
      ['kuh', 280, 50, 40, 24],
      ['trog', 44, 0, 16, 80],
      ['trog', 260, 0, 16, 80],
      ['heu', 100, 0, 60, 30],
      ['saecke', 0, 140, 30, 36],
    ],
    decor: [
      ['huhn', 230, 150, 10, 8],
      ['fenster', 200, -14, 30, 12],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 56],
    extras: [[90, 112], [230, 112]],
  },
  'innen-anglerhuette': {
    floor: { art: 'dielen', base: 'H2', muster: 'H1' },
    wall: 'E2',
    furniture: [
      ['angel', 0, 0, 60, 16],
      ['eistruhe', 120, 0, 50, 26],
      ['tisch', 220, 10, 80, 30],
      ['bank', 0, 40, 16, 60],
      ['fass', 20, 120, 22, 22],
      ['kiste', 260, 140, 30, 30],
    ],
    decor: [
      ['rettungsring', 260, -14, 12, 12],
      ['bild', 60, -14, 30, 12],
      ['teppich', 200, 60, 80, 50],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [190, 60],
    extras: [[72, 90], [250, 104]],
  },
  'innen-foersterhuette': {
    floor: { art: 'dielen', base: 'E3', muster: 'E2' },
    wall: 'G2',
    furniture: [
      ['tisch', 20, 20, 80, 40],
      ['buecherregal', 220, 0, 100, 16],
      ['herd', 0, 120, 36, 28],
      ['bank', 300, 40, 16, 60],
      ['kiste', 260, 140, 30, 30],
    ],
    decor: [
      ['stadtplan', 120, -14, 56, 12],
      ['bild', 40, -14, 24, 12],
      ['teppich', 120, 40, 80, 50],
      ['laeufer', 136, 164, 48, 28],
    ],
    npc: [160, 50],
    extras: [[70, 100], [250, 104]],
  },
};

/** Rückfall für Räume ohne eigenes Design: leerer Raum mit Holzboden. */
export const LEERER_RAUM: RoomDesign = {
  floor: { art: 'dielen', base: 'H3', muster: 'H2' },
  wall: 'N6',
  furniture: [],
  decor: [['laeufer', 136, 164, 48, 28]],
  npc: [160, 60],
  extras: [[70, 100], [250, 100]],
};
