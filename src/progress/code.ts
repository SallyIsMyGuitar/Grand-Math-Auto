// Spielstandscode (SP-2, S-E2, SPIELSYSTEM.md 4): kurz, versioniert, mit Prüfsumme gegen Tippfehler, ohne
// Manipulationsschutz und ohne personenbezogene Daten (N89). Reine Funktionen, unabhängig von Phaser und DOM.
//
// Aufbau Version 1 (100 Bit, 20 Zeichen Crockford-Base32, Darstellung GMA-XXXX-XXXX-XXXX-XXXX-XXXX):
//   Version 8 Bit | XP 20 Bit | 8 Lehrkräfte × (entdeckt 1, Sterne 3, Spezialmission 1) | 12 Orte × 1 Bit   = 80 Bit Nutzdaten
//   CRC-16/CCITT-FALSE über die 10 Nutzdatenbytes                                                         = 16 Bit
//   4 reservierte Nullbits                                                                                = 4 Bit
// Die CRC erkennt jeden Fehler in einem einzelnen Zeichen und jede Vertauschung zweier benachbarter Zeichen
// (Bündelfehler ≤ 16 Bit).

import { emptyProgress, MAX_XP, ZAHLENHEIM_PLACES, ZAHLENHEIM_TEACHERS, type ProgressState, type TeacherProgress } from './model';

export const CODE_VERSION = 1;
const PAYLOAD_BITS = 80;
const TOTAL_BITS = 100;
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

function payloadBits(state: ProgressState): number[] {
  const bits: number[] = [];
  pushBits(bits, CODE_VERSION, 8);
  pushBits(bits, Math.max(0, Math.min(MAX_XP, Math.floor(state.xp))), 20);
  for (const id of ZAHLENHEIM_TEACHERS) {
    const t = state.teachers[id];
    bits.push(t.found ? 1 : 0, ...t.stars.map((s) => (s ? 1 : 0)), t.special ? 1 : 0);
  }
  for (const p of ZAHLENHEIM_PLACES) bits.push(state.places.includes(p) ? 1 : 0);
  return bits;
}

/** Spielstandscode ohne Gliederung (20 Zeichen). */
export function encodeProgressRaw(state: ProgressState): string {
  const bits = payloadBits(state);
  pushBits(bits, crc16(bytesOf(bits)), 16);
  pushBits(bits, 0, 4);
  let out = '';
  for (let i = 0; i < TOTAL_BITS; i += 5) out += ALPHABET[readBits(bits, i, 5)];
  return out;
}

/** Spielstandscode zur Anzeige: GMA-XXXX-XXXX-XXXX-XXXX-XXXX. */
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
  if (s.startsWith('GMA') && s.length === 23) s = s.slice(3);
  return s.replace(/O/g, '0').replace(/[IL]/g, '1');
}

export function decodeProgress(input: string): DecodeResult {
  const s = normalizeCode(input);
  if (s.length === 0) return { ok: false, reason: 'empty', message: 'Bitte gib deinen Spielstandscode ein.' };
  if (s.length !== TOTAL_BITS / 5) {
    return { ok: false, reason: 'length', message: 'Der Code hat nicht die richtige Länge. Er besteht aus 20 Zeichen nach „GMA“.' };
  }
  const bits: number[] = [];
  for (const ch of s) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) return { ok: false, reason: 'chars', message: `Das Zeichen „${ch}“ kommt in Spielstandscodes nicht vor.` };
    pushBits(bits, v, 5);
  }
  const payload = bits.slice(0, PAYLOAD_BITS);
  const crc = readBits(bits, PAYLOAD_BITS, 16);
  const reserved = readBits(bits, PAYLOAD_BITS + 16, 4);
  if (crc !== crc16(bytesOf(payload)) || reserved !== 0) {
    return { ok: false, reason: 'checksum', message: 'Der Code stimmt nicht. Prüfe ihn Zeichen für Zeichen.' };
  }
  if (readBits(payload, 0, 8) !== CODE_VERSION) {
    return { ok: false, reason: 'version', message: 'Dieser Code stammt aus einer anderen Spielversion und kann nicht geladen werden.' };
  }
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
  return { ok: true, state: { xp, teachers, places } };
}
