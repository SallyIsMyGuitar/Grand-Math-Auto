// Räume von Achsenburg und Wurzelburg (W3-6, W4-6) im Normrahmen von `rooms.ts`. Übernommene Raumtypen aus Zahlenheim
// (`innen-…`) erhalten je Stadt eigene Böden und Wandfarben, damit jede Stadt ihren eigenen Ton behält.
import { ROOM_DESIGNS, type RoomDesign } from './rooms';

const LAEUFER = ['laeufer', 136, 164, 48, 28] as const;

export const RAEUME_WELT34: Readonly<Record<string, RoomDesign>> = {
  'raum-burgsaal': {
    floor: { art: 'stein', base: 'S4', muster: 'S3' },
    wall: 'N6',
    furniture: [['pult', 134, 4, 52, 20], ['ritter', 100, 4, 16, 18], ['ritter', 204, 4, 16, 18], ['ritter', 4, 150, 16, 18], ['ritter', 300, 150, 16, 18], ['saeule', 60, 40, 16, 16], ['saeule', 244, 40, 16, 16], ['saeule', 60, 110, 16, 16], ['saeule', 244, 110, 16, 16], ['esstisch', 4, 56, 36, 70], ['esstisch', 280, 56, 36, 70]],
    decor: [['wimpel', 60, -14, 20, 12], ['wimpel', 240, -14, 20, 12], ['buntglas', 118, -14, 22, 12], ['buntglas', 180, -14, 22, 12], ['laeufer', 140, 28, 40, 164]],
    npc: [160, 44],
    extras: [[96, 90], [226, 150]],
  },
  'raum-verlies': {
    floor: { art: 'stein', base: 'N5', muster: 'N4' },
    wall: 'N4',
    furniture: [['kiste', 6, 6, 30, 26], ['fass', 44, 8, 24, 24], ['saeule', 90, 60, 18, 18], ['saeule', 212, 60, 18, 18], ['wurzel', 230, 2, 86, 20], ['bank', 4, 120, 16, 60], ['laterne', 154, 4, 12, 12], ['laterne', 296, 160, 12, 12]],
    decor: [LAEUFER],
    npc: [160, 60],
    extras: [[60, 100], [250, 110]],
  },
  'raum-seilbahn': {
    floor: { art: 'kacheln', base: 'N8', muster: 'W4' },
    wall: 'W2',
    furniture: [['schalter', 20, 30, 90, 22], ['drehkreuz', 200, 60, 14, 30], ['drehkreuz', 240, 60, 14, 30], ['schaltschrank', 250, 0, 66, 18], ['bank', 2, 116, 16, 60], ['bank', 302, 116, 16, 60], ['automat', 130, 0, 26, 18]],
    decor: [['uhr', 190, -14, 12, 12], ['stadtplan', 40, -14, 56, 12], ['warnlinie', 196, 100, 120, 4], LAEUFER],
    npc: [64, 70],
    extras: [[230, 130], [80, 150]],
  },
  'raum-bahnhof': {
    floor: { art: 'fliesen', base: 'N7', muster: 'N6' },
    wall: 'E4',
    furniture: [['schalter', 20, 30, 100, 22], ['kiosk', 226, 24, 80, 26], ['bank', 60, 92, 60, 14], ['bank', 206, 92, 60, 14], ['zeitungsstand', 286, 120, 26, 18], ['automat', 4, 130, 18, 28]],
    decor: [['uhr', 154, -14, 12, 12], ['stadtplan', 40, -14, 56, 12], ['preistafel', 210, -14, 80, 12], LAEUFER],
    npc: [70, 70],
    extras: [[250, 130], [60, 140]],
  },
  'raum-hotel': {
    floor: { art: 'teppichboden', base: 'R2', muster: 'R4' },
    wall: 'N8',
    furniture: [['theke', 100, 34, 120, 22], ['postfach', 110, 0, 100, 16], ['pflanze', 6, 6, 18, 18], ['pflanze', 296, 6, 18, 18], ['tischrund', 30, 96, 28, 28], ['bank', 4, 132, 60, 16], ['tischrund', 262, 96, 28, 28], ['bank', 256, 132, 60, 16]],
    decor: [['bild', 40, -14, 30, 12], ['bild', 250, -14, 30, 12], ['teppich', 120, 70, 80, 60], LAEUFER],
    npc: [160, 76],
    extras: [[90, 116], [236, 160]],
  },
  'raum-sternwarte': {
    floor: { art: 'dielen', base: 'H2', muster: 'H1' },
    wall: 'B2',
    furniture: [['fernrohr', 130, 20, 60, 40], ['buecherregal', 0, 0, 90, 16], ['globus', 280, 10, 22, 22], ['pult', 20, 80, 56, 22], ['kiste', 280, 130, 28, 28]],
    decor: [['stadtplan', 220, -14, 56, 12], ['teppich', 110, 14, 100, 60], LAEUFER],
    npc: [160, 82],
    extras: [[60, 130], [250, 90]],
  },
  'raum-weinkeller': {
    floor: { art: 'stein', base: 'S3', muster: 'S2' },
    wall: 'S2',
    furniture: [['fass', 6, 4, 34, 34], ['fass', 46, 4, 34, 34], ['fass', 86, 4, 34, 34], ['fass', 200, 4, 34, 34], ['fass', 240, 4, 34, 34], ['fass', 280, 4, 34, 34], ['hofregal', 4, 70, 16, 90], ['hofregal', 300, 70, 16, 90], ['tischrund', 60, 96, 30, 30], ['laterne', 154, 4, 12, 12]],
    decor: [LAEUFER],
    npc: [160, 48],
    extras: [[108, 110], [254, 110]],
  },
  'raum-kelter': {
    floor: { art: 'dielen', base: 'E3', muster: 'E2' },
    wall: 'E4',
    furniture: [['fass', 130, 24, 60, 60], ['fass', 10, 10, 30, 30], ['fass', 10, 48, 30, 30], ['kartoffelkiste', 270, 10, 44, 28], ['kartoffelkiste', 270, 48, 44, 28], ['bank', 4, 130, 60, 16]],
    decor: [['bild', 40, -14, 30, 12], ['fenster', 230, -14, 36, 12], LAEUFER],
    npc: [226, 70],
    extras: [[90, 100], [250, 130]],
  },
  'raum-bude': {
    floor: { art: 'dielen', base: 'E4', muster: 'E3' },
    wall: 'A7',
    furniture: [['theke', 70, 44, 180, 24], ['regal', 0, 0, 130, 16], ['regal', 190, 0, 130, 16], ['ballwagen', 6, 130, 36, 24], ['kiste', 284, 130, 28, 28]],
    decor: [['wimpel', 40, -14, 20, 12], ['wimpel', 90, -14, 20, 12], ['wimpel', 210, -14, 20, 12], ['wimpel', 260, -14, 20, 12], ['preistafel', 130, -14, 60, 12], LAEUFER],
    npc: [160, 90],
    extras: [[60, 110], [250, 100]],
  },
  'raum-spiegel': {
    floor: { art: 'fliesen', base: 'N8', muster: 'B2' },
    wall: 'W2',
    furniture: [['spiegel', 0, 0, 100, 10], ['spiegel', 220, 0, 100, 10], ['spiegel', 0, 24, 10, 120], ['spiegel', 310, 24, 10, 120], ['spiegel', 70, 60, 10, 70], ['spiegel', 240, 60, 10, 70], ['spiegel', 110, 34, 100, 10]],
    decor: [LAEUFER],
    npc: [160, 70],
    extras: [[40, 110], [284, 90]],
  },
  'raum-messe': {
    floor: { art: 'hallenboden', base: 'B3', muster: 'N5' },
    wall: 'N7',
    furniture: [['theke', 14, 24, 80, 20], ['theke', 226, 24, 80, 20], ['theke', 14, 100, 80, 20], ['theke', 226, 100, 80, 20], ['pflanze', 112, 4, 16, 16], ['pflanze', 192, 4, 16, 16], ['mischpult', 130, 30, 60, 22]],
    decor: [['teppich', 6, 14, 96, 44], ['teppich', 218, 14, 96, 44], ['wimpel', 40, -14, 20, 12], ['wimpel', 260, -14, 20, 12], ['onair', 140, -14, 40, 12], LAEUFER],
    npc: [160, 74],
    extras: [[54, 74], [262, 140]],
  },
  'raum-turm': {
    floor: { art: 'stein', base: 'N6', muster: 'N5' },
    wall: 'S4',
    furniture: [['saeule', 138, 12, 44, 44], ['schaltschrank', 4, 0, 60, 18], ['pult', 230, 20, 60, 22], ['kiste', 6, 130, 30, 28], ['laterne', 300, 4, 12, 12], ['bank', 256, 140, 56, 14]],
    decor: [['fenster', 90, -14, 24, 12], ['fenster', 206, -14, 24, 12], ['uhr', 280, -14, 12, 12], LAEUFER],
    npc: [214, 72],
    extras: [[80, 90], [276, 110]],
  },
  'raum-fliesen': {
    floor: { art: 'kacheln', base: 'W4', muster: 'W2' },
    wall: 'N8',
    furniture: [['hochregal', 0, 0, 110, 20], ['hochregal', 210, 0, 110, 20], ['palette', 20, 50, 40, 36], ['palette', 72, 50, 40, 36], ['palette', 208, 50, 40, 36], ['palette', 260, 50, 40, 36], ['kasse', 250, 140, 50, 20]],
    decor: [['buntglas', 130, -14, 22, 12], ['buntglas', 168, -14, 22, 12], ['warnlinie', 0, 24, 110, 4], ['warnlinie', 210, 24, 110, 4], LAEUFER],
    npc: [160, 44],
    extras: [[60, 120], [230, 112]],
  },
  'raum-buehne': {
    floor: { art: 'dielen', base: 'H3', muster: 'H2' },
    wall: 'R2',
    furniture: [['mischpult', 6, 20, 60, 22], ['spinde', 250, 0, 66, 18], ['kiste', 6, 120, 34, 30], ['bank', 260, 120, 54, 14], ['saeule', 100, 6, 16, 16], ['saeule', 204, 6, 16, 16]],
    decor: [['teppich', 90, 26, 140, 60], ['wimpel', 60, -14, 20, 12], ['onair', 140, -14, 40, 12], LAEUFER],
    npc: [160, 56],
    extras: [[70, 96], [250, 90]],
  },
  'raum-wurzel-1': {
    floor: { art: 'stroh', base: 'E2', muster: 'E3' },
    wall: 'E2',
    furniture: [['wurzel', 0, 0, 130, 22], ['wurzel', 190, 0, 130, 22], ['wurzel', 0, 60, 70, 18], ['wurzel', 250, 60, 70, 18], ['wurzel', 0, 130, 50, 20], ['wurzel', 270, 130, 50, 20], ['laterne', 154, 4, 12, 12], ['laterne', 60, 96, 12, 12], ['laterne', 248, 96, 12, 12]],
    decor: [LAEUFER],
    npc: [160, 50],
    extras: [[100, 112], [220, 112]],
  },
  'raum-wurzel-2': {
    floor: { art: 'stein', base: 'S3', muster: 'S2' },
    wall: 'S2',
    furniture: [['taufstein', 134, 16, 52, 52], ['wurzel', 0, 0, 90, 20], ['wurzel', 230, 0, 90, 20], ['tropfstein', 10, 60, 24, 24], ['tropfstein', 286, 60, 24, 24], ['wurzel', 0, 140, 60, 18], ['laterne', 100, 6, 12, 12], ['laterne', 208, 6, 12, 12]],
    decor: [LAEUFER],
    npc: [220, 70],
    extras: [[80, 90], [250, 130]],
  },
  'raum-wurzel-3': {
    floor: { art: 'dielen', base: 'H2', muster: 'H1' },
    wall: 'E2',
    furniture: [['buecherregal', 0, 0, 80, 16], ['wurzel', 86, 0, 60, 24], ['buecherregal', 240, 0, 80, 16], ['wurzel', 176, 0, 58, 20], ['buecherregal', 0, 50, 14, 90], ['buecherregal', 306, 50, 14, 90], ['lesetisch', 60, 70, 50, 28], ['wurzel', 230, 120, 60, 18], ['laterne', 154, 4, 12, 12]],
    decor: [LAEUFER],
    npc: [160, 56],
    extras: [[90, 120], [250, 80]],
  },
  'raum-hoehle': {
    floor: { art: 'stein', base: 'B3', muster: 'B2' },
    wall: 'B2',
    furniture: [['tropfstein', 6, 6, 30, 30], ['tropfstein', 50, 2, 20, 20], ['tropfstein', 90, 10, 26, 26], ['tropfstein', 210, 6, 30, 30], ['tropfstein', 280, 14, 32, 32], ['tropfstein', 10, 100, 26, 26], ['tropfstein', 280, 110, 28, 28], ['laterne', 154, 4, 12, 12]],
    decor: [LAEUFER],
    npc: [160, 56],
    extras: [[80, 100], [240, 100]],
  },
  'raum-steinmetz': {
    floor: { art: 'estrich', base: 'N6', muster: 'N5' },
    wall: 'S4',
    furniture: [['werkbank', 0, 0, 120, 22], ['saeule', 180, 10, 26, 26], ['saeule', 220, 10, 26, 26], ['saeule', 260, 10, 26, 26], ['palette', 20, 60, 40, 36], ['pult', 240, 80, 56, 24], ['kiste', 6, 130, 30, 30]],
    decor: [['werkzeugwand', 20, -14, 80, 12], LAEUFER],
    npc: [140, 52],
    extras: [[90, 110], [220, 130]],
  },
  'raum-umspannwerk': {
    floor: { art: 'kacheln', base: 'N7', muster: 'N5' },
    wall: 'B3',
    furniture: [['schaltschrank', 0, 0, 100, 18], ['schaltschrank', 110, 0, 100, 18], ['schaltschrank', 220, 0, 100, 18], ['mischpult', 110, 50, 100, 24], ['schaltschrank', 0, 60, 18, 80], ['schaltschrank', 302, 60, 18, 80]],
    decor: [['onair', 40, -14, 40, 12], ['warnlinie', 0, 24, 320, 4], LAEUFER],
    npc: [160, 90],
    extras: [[60, 90], [252, 100]],
  },
  'raum-gondel': {
    floor: { art: 'hallenboden', base: 'A4', muster: 'N8' },
    wall: 'A1',
    furniture: [['schalter', 110, 30, 100, 22], ['bank', 20, 20, 60, 14], ['bank', 20, 60, 60, 14], ['bank', 240, 20, 60, 14], ['bank', 240, 60, 60, 14], ['schaltschrank', 0, 120, 18, 60], ['drehkreuz', 260, 120, 14, 30]],
    decor: [['fenster', 30, -14, 40, 12], ['fenster', 140, -14, 40, 12], ['fenster', 250, -14, 40, 12], LAEUFER],
    npc: [160, 76],
    extras: [[70, 104], [224, 110]],
  },
  'raum-geisterbahn': {
    floor: { art: 'dielen', base: 'N5', muster: 'N4' },
    wall: 'N4',
    furniture: [['ritter', 20, 6, 16, 18], ['kerze', 60, 8, 10, 10], ['kerze', 250, 8, 10, 10], ['ritter', 284, 6, 16, 18], ['kiste', 6, 90, 40, 24], ['spiegel', 280, 80, 10, 60], ['tropfstein', 90, 30, 20, 20], ['tropfstein', 210, 30, 20, 20]],
    decor: [['fahrspur', 110, 60, 4, 132], ['fahrspur', 206, 60, 4, 132], ['bild', 140, -14, 40, 12], LAEUFER],
    npc: [160, 48],
    extras: [[80, 100], [244, 110]],
  },
  'raum-boot': {
    floor: { art: 'dielen', base: 'H4', muster: 'H3' },
    wall: 'W2',
    furniture: [['boot', 20, 36, 100, 34], ['boot', 200, 36, 100, 34], ['werkbank', 100, 0, 120, 20], ['fass', 6, 120, 24, 24], ['bretter', 250, 130, 64, 24]],
    decor: [['rettungsring', 40, -14, 12, 12], ['rettungsring', 270, -14, 12, 12], ['fenster', 60, -14, 30, 12], LAEUFER],
    npc: [160, 48],
    extras: [[70, 104], [220, 110]],
  },
  'raum-vermessung': {
    floor: { art: 'dielen', base: 'H3', muster: 'H2' },
    wall: 'G3',
    furniture: [['lesetisch', 110, 36, 100, 40], ['aktenschrank', 0, 0, 60, 18], ['aktenschrank', 260, 0, 60, 18], ['fernrohr', 20, 70, 44, 30], ['globus', 280, 60, 22, 22], ['pflanze', 296, 160, 16, 16]],
    decor: [['stadtplan', 110, -14, 100, 12], ['teppich', 100, 28, 120, 60], LAEUFER],
    npc: [160, 98],
    extras: [[84, 100], [240, 110]],
  },
  'raum-glaserei': {
    floor: { art: 'estrich', base: 'N7', muster: 'N6' },
    wall: 'W4',
    furniture: [['spiegel', 0, 0, 90, 10], ['spiegel', 230, 0, 90, 10], ['werkbank', 100, 40, 120, 26], ['spiegel', 10, 60, 10, 70], ['spiegel', 300, 60, 10, 70], ['farben', 40, 140, 60, 20]],
    decor: [['buntglas', 110, -14, 22, 12], ['buntglas', 149, -14, 22, 12], ['buntglas', 188, -14, 22, 12], LAEUFER],
    npc: [160, 86],
    extras: [[70, 100], [250, 110]],
  },
  'raum-museum': {
    floor: { art: 'stein', base: 'N7', muster: 'S4' },
    wall: 'R2',
    furniture: [['vitrine', 20, 30, 70, 22], ['vitrine', 230, 30, 70, 22], ['pokalvitrine', 120, 0, 80, 16], ['ritter', 100, 40, 16, 18], ['ritter', 204, 40, 16, 18], ['vitrine', 20, 100, 70, 22], ['globus', 280, 100, 24, 24], ['kasse', 250, 150, 40, 18]],
    decor: [['bild', 30, -14, 40, 12], ['bild', 250, -14, 40, 12], ['laeufer', 140, 20, 40, 172]],
    npc: [160, 56],
    extras: [[54, 76], [230, 110]],
  },
};

const TON = {
  achsenburg: { wall: 'N8', dielen: ['N7', 'N6'], stein: ['N8', 'W4'] },
  wurzelburg: { wall: 'E3', dielen: ['H2', 'H1'], stein: ['S3', 'S2'] },
} as const;

/** Raum eines Orts: eigener Raum der Welten 3/4 oder ein Raumtyp aus Zahlenheim im Ton der Stadt. */
export function raumFuer(welt: keyof typeof TON, raum: string): RoomDesign | undefined {
  const eigen = RAEUME_WELT34[raum];
  if (eigen) return eigen;
  const d = ROOM_DESIGNS[raum];
  if (!d) return undefined;
  const ton = TON[welt];
  const [base, muster] = d.floor.art === 'stein' || d.floor.art === 'fliesen' || d.floor.art === 'kacheln' ? ton.stein : d.floor.art === 'dielen' ? ton.dielen : [d.floor.base, d.floor.muster];
  return { ...d, wall: ton.wall, floor: { art: d.floor.art, base, muster } };
}
