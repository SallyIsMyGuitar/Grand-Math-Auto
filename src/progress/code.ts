// Spielstandscode (SP-2, S-E2, SPIELSYSTEM.md 4): kurz, versioniert, mit Prüfsumme gegen Tippfehler, ohne
// Manipulationsschutz und ohne personenbezogene Daten (N89). Reine Funktionen, unabhängig von Phaser und DOM.
//
// Aufbau Version 2 (100 Bit, 20 Zeichen Crockford-Base32, Darstellung GMA-XXXX-XXXX-XXXX-XXXX-XXXX):
//   Version 8 Bit | XP 20 Bit | 8 Lehrkräfte × (entdeckt 1, Sterne 3, Spezialmission 1) | 12 Orte × 1 Bit
//   | Auszeichnungen 4 Bit (Bit 1: Volltreffer, 3 reservierte Nullbits)                                    = 84 Bit Nutzdaten
//   CRC-16/CCITT-FALSE über die Nutzdaten, mit 4 Nullbits auf 11 Bytes aufgefüllt                         = 16 Bit
//
// Aufbau Version 3 (BS-E1, 120 Bit, 24 Zeichen, Darstellung GMA-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX): die 84 Bit der Version 2
//   | Begebenheiten 8 Bit (BE-4: 6 Begebenheiten, 2 reservierte Nullbits) | Belohnungsspiele 4 × 2 Bit (0 keine, 1 Bronze,
//   2 Silber, 3 Gold)                                                                                     = 100 Bit Nutzdaten
//   CRC-16 über die Nutzdaten (Nullbits auf 13 Bytes)                                                     = 16 Bit
//   4 Nullbits bis zur vollen Zeichenzahl.
// Aufbau Version 4 (FA-1, 140 Bit, 28 Zeichen, Darstellung mit sieben Vierergruppen): die 100 Bit der Version 3
//   | Spielfigur 18 Bit (Geschlecht 1, Frisur 3, Haut 2, Haar 3, Oberteil 3, Hose 3, Schuhe 3; Reihenfolge `FIGUR_FELDER`)
//   | 4 reservierte Nullbits                                                                                = 122 Bit Nutzdaten
//   CRC-16 über die Nutzdaten (Nullbits auf 16 Bytes)                                                     = 16 Bit
//   2 Nullbits bis zur vollen Zeichenzahl.
// Version 4 entsteht nur bei einer eigenen Spielfigur (abweichend von `STANDARD_FIGUR`); ältere Codes laden die Standardfigur.
// Version 3 entsteht nur, wenn eine Medaille oder eine erledigte Begebenheit vorliegt; sonst bleibt der kürzere Code der Version 2.
// Version 1 (bis 17.12.2026) bleibt lesbar: dieselben ersten 80 Bit, CRC über diese 10 Bytes, 4 reservierte Nullbits;
// Volltreffer gilt dort als nicht erreicht.
// Die CRC erkennt jeden Fehler in einem einzelnen Zeichen und jede Vertauschung zweier benachbarter Zeichen
// (Bündelfehler ≤ 16 Bit).

import { BELOHNUNGSSPIELE, type BelohnungsId, type Medaille } from './belohnung';
import { eigeneFigur, FIGUR_ANZAHL, FIGUR_BITS, FIGUR_FELDER, STANDARD_FIGUR, type FigurFeld, type FigurWahl } from './figur';
import { emptyProgress, MAX_XP, ZAHLENHEIM_BEGEBENHEITEN, ZAHLENHEIM_PLACES, ZAHLENHEIM_TEACHERS, type ProgressState, type TeacherProgress } from './model';

/** Höchste Codeversion (FA-1). Ohne eigene Figur Version 3, ohne Medaille und Begebenheit weiterhin Version 2. */
export const CODE_VERSION = 4;
/** Nutzdatenbits je Version (ohne Prüfsumme). */
const PAYLOAD_BITS: Readonly<Record<number, number>> = { 1: 80, 2: 84, 3: 100, 4: 122 };
/** Gesamtbits je Codelänge: 20 Zeichen (Version 1, 2), 24 Zeichen (Version 3) bzw. 28 Zeichen (Version 4). */
const BITS_KURZ = 100;
const BITS_LANG = 120;
const BITS_FIGUR = 140;
const VERSIONEN_JE_LAENGE: Readonly<Record<number, readonly number[]>> = { [BITS_KURZ]: [1, 2], [BITS_LANG]: [3], [BITS_FIGUR]: [4] };
const ZEICHEN_JE_LAENGE = [BITS_KURZ / 5, BITS_LANG / 5, BITS_FIGUR / 5];
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export type DecodeResult =
  | { readonly ok: true; readonly state: ProgressState }
  | { readonly ok: false; readonly reason: 'empty' | 'length' | 'chars' | 'checksum' | 'version'; readonly message: string };

function pushBits(bits: number[], value: number, width: number): void {
  for (let i = width - 1; i >= 0; i--) bits.push(Math.floor(value / 2 ** i) % 2);
}

function readBits(bits: readonly number[], from: number, width: number): number {
  let v = 0;
  for (let i = 0; i < width; i++) v = v * 2 + bits[from + i]!;
  return v;
}

function bytesOf(bits: readonly number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < bits.length; i += 8) out.push(readBits(bits, i, 8));
  return out;
}

/** CRC-16/CCITT-FALSE (Polynom 0x1021, Startwert 0xFFFF). */
export function crc16(bytes: readonly number[]): number {
  let crc = 0xffff;
  for (const b of bytes) {
    crc ^= b << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc;
}

function brauchtVersion3(state: ProgressState): boolean {
  return BELOHNUNGSSPIELE.some((id) => (state.medaillen?.[id] ?? 0) > 0) || (state.begebenheiten?.length ?? 0) > 0;
}

function payloadBits(state: ProgressState): number[] {
  const bits: number[] = [];
  const version = eigeneFigur(state.figur) ? 4 : brauchtVersion3(state) ? 3 : 2;
  pushBits(bits, version, 8);
  pushBits(bits, Math.max(0, Math.min(MAX_XP, Math.floor(state.xp))), 20);
  for (const id of ZAHLENHEIM_TEACHERS) {
    const t = state.teachers[id];
    bits.push(t.found ? 1 : 0, ...t.stars.map((s) => (s ? 1 : 0)), t.special ? 1 : 0);
  }
  for (const p of ZAHLENHEIM_PLACES) bits.push(state.places.includes(p) ? 1 : 0);
  bits.push(state.volltreffer ? 1 : 0, 0, 0, 0);
  if (version >= 3) {
    for (const b of ZAHLENHEIM_BEGEBENHEITEN) bits.push(state.begebenheiten?.includes(b) ? 1 : 0);
    bits.push(0, 0); // reserviert
    for (const id of BELOHNUNGSSPIELE) pushBits(bits, state.medaillen?.[id] ?? 0, 2);
  }
  if (version === 4) {
    const figur = state.figur ?? STANDARD_FIGUR;
    for (const f of FIGUR_FELDER) pushBits(bits, figur[f], FIGUR_BITS[f]);
    bits.push(0, 0, 0, 0); // reserviert
  }
  return bits;
}

/** CRC über Nutzdaten, mit Nullbits auf volle Bytes aufgefüllt. */
function payloadCrc(payload: readonly number[]): number {
  const padded = [...payload];
  while (padded.length % 8) padded.push(0);
  return crc16(bytesOf(padded));
}

/** Spielstandscode ohne Gliederung (20 Zeichen, mit Medaillen 24 Zeichen, mit eigener Figur 28 Zeichen). */
export function encodeProgressRaw(state: ProgressState): string {
  const bits = payloadBits(state);
  pushBits(bits, payloadCrc(bits), 16);
  const total = bits.length > BITS_LANG ? BITS_FIGUR : bits.length > BITS_KURZ ? BITS_LANG : BITS_KURZ;
  while (bits.length < total) bits.push(0);
  let out = '';
  for (let i = 0; i < total; i += 5) out += ALPHABET[readBits(bits, i, 5)];
  return out;
}

/** Spielstandscode zur Anzeige: GMA-XXXX-XXXX-XXXX-XXXX-XXXX (Version 3: sechs, Version 4: sieben Vierergruppen). */
export function encodeProgress(state: ProgressState): string {
  const raw = encodeProgressRaw(state);
  return `GMA-${raw.match(/.{4}/g)!.join('-')}`;
}

/**
 * Normalisiert eine Eingabe: Groß-/Kleinschreibung, Leerzeichen, Bindestriche und das Präfix GMA sind beliebig;
 * O wird als 0, I und L werden als 1 gelesen (Crockford). Liefert die 20 Codezeichen oder null bei falscher Länge.
 */
export function normalizeCode(input: string): string {
  let s = input.toUpperCase().replace(/[\s\-_.]/g, '');
  if (s.startsWith('GMA') && ZEICHEN_JE_LAENGE.includes(s.length - 3)) s = s.slice(3);
  return s.replace(/O/g, '0').replace(/[IL]/g, '1');
}

export function decodeProgress(input: string): DecodeResult {
  const s = normalizeCode(input);
  if (s.length === 0) return { ok: false, reason: 'empty', message: 'Bitte gib deinen Spielstandscode ein.' };
  if (!ZEICHEN_JE_LAENGE.includes(s.length)) {
    return { ok: false, reason: 'length', message: 'Der Code hat nicht die richtige Länge. Er besteht aus 20, 24 oder 28 Zeichen nach „GMA“.' };
  }
  const bits: number[] = [];
  for (const ch of s) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) return { ok: false, reason: 'chars', message: `Das Zeichen „${ch}“ kommt in Spielstandscodes nicht vor.` };
    pushBits(bits, v, 5);
  }
  const checksumError: DecodeResult = { ok: false, reason: 'checksum', message: 'Der Code stimmt nicht. Prüfe ihn Zeichen für Zeichen.' };
  const version = readBits(bits, 0, 8);
  const passend = VERSIONEN_JE_LAENGE[bits.length] ?? [];
  const payloadLength = passend.includes(version) ? PAYLOAD_BITS[version] : undefined;
  if (payloadLength === undefined) {
    // Unbekannte Version: nur melden, wenn die Prüfsumme in einem bekannten Aufbau stimmt (sonst eher ein Tippfehler).
    const plausible = passend.some((v) => {
      const n = PAYLOAD_BITS[v]!;
      return readBits(bits, n, 16) === payloadCrc(bits.slice(0, n));
    });
    if (!plausible) return checksumError;
    return { ok: false, reason: 'version', message: 'Dieser Code stammt aus einer anderen Spielversion und kann nicht geladen werden.' };
  }
  const payload = bits.slice(0, payloadLength);
  const crc = readBits(bits, payloadLength, 16);
  const rest = bits.slice(payloadLength + 16);
  if (crc !== payloadCrc(payload) || rest.some((b) => b !== 0)) return checksumError;
  if (version >= 2 && readBits(payload, 81, 3) !== 0) return checksumError;
  if (version >= 3 && readBits(payload, 84 + ZAHLENHEIM_BEGEBENHEITEN.length, 8 - ZAHLENHEIM_BEGEBENHEITEN.length) !== 0) return checksumError;
  const xp = readBits(payload, 8, 20);
  let pos = 28;
  const base = emptyProgress();
  const teachers = { ...base.teachers };
  for (const id of ZAHLENHEIM_TEACHERS) {
    const b = payload.slice(pos, pos + 5);
    pos += 5;
    const t: TeacherProgress = { found: b[0] === 1, stars: [b[1] === 1, b[2] === 1, b[3] === 1], special: b[4] === 1 };
    teachers[id] = t;
  }
  const places = ZAHLENHEIM_PLACES.filter((_p, i) => payload[pos + i] === 1);
  pos += ZAHLENHEIM_PLACES.length;
  const volltreffer = version >= 2 && payload[pos] === 1;
  const state: ProgressState = volltreffer ? { xp, teachers, places, volltreffer } : { xp, teachers, places };
  if (version < 3) return { ok: true, state };
  const begebenheiten = ZAHLENHEIM_BEGEBENHEITEN.filter((_b, i) => payload[84 + i] === 1);
  const mitBeg: ProgressState = begebenheiten.length > 0 ? { ...state, begebenheiten } : state;
  const medaillen: Partial<Record<BelohnungsId, Medaille>> = {};
  BELOHNUNGSSPIELE.forEach((id, i) => {
    const m = readBits(payload, 92 + i * 2, 2);
    if (m > 0) medaillen[id] = m as Medaille;
  });
  const mitMedaillen: ProgressState = Object.keys(medaillen).length > 0 ? { ...mitBeg, medaillen } : mitBeg;
  if (version < 4) return { ok: true, state: mitMedaillen };
  let fpos = 100;
  const figur = {} as Record<FigurFeld, number>;
  for (const f of FIGUR_FELDER) {
    figur[f] = readBits(payload, fpos, FIGUR_BITS[f]);
    fpos += FIGUR_BITS[f];
    if (figur[f] >= FIGUR_ANZAHL[f]) return checksumError;
  }
  if (readBits(payload, fpos, 4) !== 0) return checksumError;
  return { ok: true, state: { ...mitMedaillen, figur: figur as FigurWahl } };
}
