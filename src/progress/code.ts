// Spielstandscode (SP-2, S-E2, docs/spiel/SPIELSYSTEM.md 4): kurz, versioniert, mit Prüfsumme gegen Tippfehler, ohne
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
// Aufbau Version 5 (W2-2, W-E7, veränderliche Länge, Vierergruppen): die 84 Bit der Version 2 (Zahlenheim)
//   | Inhaltsbits 8 Bit: Zusatz (Begebenheiten und Medaillen), Spielfigur, Termstadt, Achsenburg, Wurzelburg,
//     Begebenheiten der Welten 2 bis 4 (IM-4), weitere Geschichten (GE-1), Ausstattung der Spielfigur (KS-1)
//   | Zusatz 16 Bit wie Version 3 (falls angekündigt) | Spielfigur 18 Bit (falls angekündigt)
//   | Begebenheiten der Welten 2 bis 4 je 6 Bit, zusammen 18 Bit (IM-4, falls angekündigt)
//   | weitere Geschichten 4 Welten × 5 Bit, zusammen 20 Bit (GE-1, falls angekündigt)
//   | Ausstattung 22 Bit (Kopf 4, Brille 3, Muster 4, Hals 3, Rücken 3, Hosenschnitt 2, Akzentfarbe 3; Reihenfolge
//     `AUSSTATTUNG_FELDER`) und 6 reservierte Bit, zusammen 28 Bit (KS-1, falls angekündigt; nur zusammen mit der Spielfigur)
//   | je angekündigter Welt ein Block: Lehrkräfte × 5 Bit | besondere Orte | Entdeckungsorte (Längen: `WELT_PLAETZE`)
//   CRC-16 über die Nutzdaten, Nullbits bis zur nächsten vollen Vierergruppe (20 Bit).
// Damit sind alle Inhaltsbits der Version 5 vergeben.
// Aufbau Version 6 (BS-2, sonst wie Version 5): nach den Inhaltsbits stehen
//   | 8 weitere Inhaltsbits (Bit 1: Medaillen der Welten 2 bis 4, immer gesetzt; 7 reservierte Nullbits)
//   | Medaillen 3 Welten × 4 Plätze × 2 Bit, zusammen 24 Bit (Reihenfolge `WELT_BELOHNUNGEN`)
//   Danach folgen die Blöcke der Version 5. Weltblöcke dürfen fehlen.
// Version 6 entsteht nur mit einer Medaille aus den Welten 2 bis 4.
// Version 5 entsteht nur bei Fortschritt außerhalb Zahlenheims, mit einer weiteren Geschichte oder mit Ausstattung; sonst bleibt der kürzere Code.
// Version 4 entsteht nur bei einer eigenen Spielfigur (abweichend von `STANDARD_FIGUR`); ältere Codes laden die Standardfigur.
// Version 3 entsteht nur, wenn eine Medaille oder eine erledigte Begebenheit vorliegt; sonst bleibt der kürzere Code der Version 2.
// Version 1 (bis 17.12.2026) bleibt lesbar: dieselben ersten 80 Bit, CRC über diese 10 Bytes, 4 reservierte Nullbits;
// Volltreffer gilt dort als nicht erreicht.
// Die CRC erkennt jeden Fehler in einem einzelnen Zeichen und jede Vertauschung zweier benachbarter Zeichen
// (Bündelfehler ≤ 16 Bit).

import { BELOHNUNG_PLAETZE, BELOHNUNGSSPIELE, WELT_BELOHNUNGEN, type BelohnungsId, type Medaille } from './belohnung';
import { AUSSTATTUNG_ANZAHL, AUSSTATTUNG_BITS, AUSSTATTUNG_BLOCK, AUSSTATTUNG_FELDER, eigeneFigur, hatAusstattung, normaleFigur, wahlWert, type WahlFeld, FIGUR_ANZAHL, FIGUR_BITS, FIGUR_FELDER, STANDARD_FIGUR, type FigurFeld, type FigurWahl } from './figur';
import {
  BLOCK_WELTEN,
  emptyProgress,
  MAX_XP,
  WELT_LISTEN,
  WELT_PLAETZE,
  weltBegonnen,
  WELT_BEGEBENHEITEN,
  begebenheitenVon,
  GESCHICHTEN_PLAETZE,
  WELT_GESCHICHTEN,
  ZAHLENHEIM_BEGEBENHEITEN,
  ZAHLENHEIM_PLACES,
  ZAHLENHEIM_TEACHERS,
  type BlockWelt,
  type ProgressState,
  type TeacherProgress,
} from './model';
import { WELT_IDS } from '../world/welten';

/** Höchste Codeversion (BS-2). Ohne Medaille der Welten 2 bis 4 Version 5, ohne Fortschritt in weiteren Welten Version 4, ohne eigene Figur Version 3, ohne Medaille und Begebenheit weiterhin Version 2. */
export const CODE_VERSION = 6;
/** Nutzdatenbits je Version (ohne Prüfsumme). */
const PAYLOAD_BITS: Readonly<Record<number, number>> = { 1: 80, 2: 84, 3: 100, 4: 122 };
/** Gesamtbits je Codelänge: 20 Zeichen (Version 1, 2), 24 Zeichen (Version 3) bzw. 28 Zeichen (Version 4). */
const BITS_KURZ = 100;
const BITS_LANG = 120;
const BITS_FIGUR = 140;
const VERSIONEN_JE_LAENGE: Readonly<Record<number, readonly number[]>> = { [BITS_KURZ]: [1, 2], [BITS_LANG]: [3], [BITS_FIGUR]: [4] };
const ZEICHEN_JE_LAENGE = [BITS_KURZ / 5, BITS_LANG / 5, BITS_FIGUR / 5];
/** Version 5: Vierergruppen zu 20 Bit; Inhaltsbits beginnen bei Bit 84, der Inhalt bei Bit 92. */
const BITS_GRUPPE = 20;
const INHALT_AB = 92;
/** BS-2: Version 6 schiebt weitere Inhaltsbits und die Medaillen der Welten 2 bis 4 vor den Inhalt. */
const BITS_WELT_MEDAILLEN = BLOCK_WELTEN.length * BELOHNUNG_PLAETZE * 2;
const BITS_V6 = 8 + BITS_WELT_MEDAILLEN;
/** Plätze der Medaillen in Codereihenfolge; nicht vergebene Plätze sind `undefined`. */
const MEDAILLEN_PLAETZE: readonly (BelohnungsId | undefined)[] = BLOCK_WELTEN.flatMap((w) => {
  const spiele: readonly BelohnungsId[] = WELT_BELOHNUNGEN[w];
  return Array.from({ length: BELOHNUNG_PLAETZE }, (_x, i) => spiele[i]);
});
/** IM-4: Begebenheiten der Welten 2 bis 4 in Codereihenfolge; Inhaltsbit 89. */
const WELTEN_BEGEBENHEITEN: readonly string[] = BLOCK_WELTEN.flatMap((w) => WELT_BEGEBENHEITEN[w]);
const BITS_BEGEBENHEITEN = WELTEN_BEGEBENHEITEN.length;
/** GE-1: Block der weiteren Geschichten; Inhaltsbit 90. Feste Plätze je Welt, damit neue Geschichten den Aufbau nicht ändern. */
const BITS_GESCHICHTEN = WELT_IDS.length * GESCHICHTEN_PLAETZE;
const blockBits = (w: BlockWelt): number => WELT_PLAETZE[w].teachers * 5 + WELT_PLAETZE[w].specialPlaces + WELT_PLAETZE[w].discoveryPlaces;
const gerundet = (bits: number): number => Math.ceil(bits / BITS_GRUPPE) * BITS_GRUPPE;
/** Zeichenzahl eines Codes der Version 5 bzw. 6 je Kombination der Inhaltsbits. */
const laengen = (v6: boolean): number[] =>
  Array.from({ length: 32 }, (_x, m) => m)
    // mindestens ein Weltblock, weitere Geschichten oder Ausstattung (diese nur mit Spielfigur)
    .flatMap((m) => [0, BITS_BEGEBENHEITEN].flatMap((beg) => [0, BITS_GESCHICHTEN].flatMap((ges) => (m & 2 ? [0, AUSSTATTUNG_BLOCK] : [0]).filter((aus) => v6 || m >= 4 || ges > 0 || aus > 0).map((aus) => gerundet(INHALT_AB + (v6 ? BITS_V6 : 0) + beg + ges + aus + (m & 1 ? 16 : 0) + (m & 2 ? 18 : 0) + BLOCK_WELTEN.reduce((n, w, i) => n + (m & (4 << i) ? blockBits(w) : 0), 0) + 16) / 5))));
const LAENGEN_V5_V6: ReadonlySet<number> = new Set([...laengen(false), ...laengen(true)]);
const laengeMoeglich = (n: number): boolean => ZEICHEN_JE_LAENGE.includes(n) || LAENGEN_V5_V6.has(n);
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
  return BELOHNUNGSSPIELE.some((id) => (state.medaillen?.[id] ?? 0) > 0) || begebenheitenVon(state, 'zahlenheim').length > 0;
}

function pushTeacher(bits: number[], t: TeacherProgress): void {
  bits.push(t.found ? 1 : 0, ...t.stars.map((s) => (s ? 1 : 0)), t.special ? 1 : 0);
}

function pushZusatz(bits: number[], state: ProgressState): void {
  for (const b of ZAHLENHEIM_BEGEBENHEITEN) bits.push(state.begebenheiten?.includes(b) ? 1 : 0);
  bits.push(0, 0); // reserviert
  for (const id of BELOHNUNGSSPIELE) pushBits(bits, state.medaillen?.[id] ?? 0, 2);
}

function pushFigur(bits: number[], state: ProgressState): void {
  const figur = state.figur ?? STANDARD_FIGUR;
  for (const f of FIGUR_FELDER) pushBits(bits, figur[f], FIGUR_BITS[f]);
}

function pushAusstattung(bits: number[], figur: FigurWahl): void {
  let n = 0;
  for (const f of AUSSTATTUNG_FELDER) {
    pushBits(bits, wahlWert(figur, f), AUSSTATTUNG_BITS[f]);
    n += AUSSTATTUNG_BITS[f];
  }
  pushBits(bits, 0, AUSSTATTUNG_BLOCK - n); // reserviert
}

function pushWelt(bits: number[], state: ProgressState, welt: BlockWelt): void {
  const listen = WELT_LISTEN[welt];
  const plaetze = WELT_PLAETZE[welt];
  for (let i = 0; i < plaetze.teachers; i++) {
    const id = listen.teachers[i];
    if (id) pushTeacher(bits, state.teachers[id]);
    else bits.push(0, 0, 0, 0, 0);
  }
  for (const art of ['specialPlaces', 'discoveryPlaces'] as const) {
    for (let i = 0; i < plaetze[art]; i++) {
      const ort = listen[art][i];
      bits.push(ort !== undefined && state.places.includes(ort) ? 1 : 0);
    }
  }
}

function payloadBits(state: ProgressState): number[] {
  const bits: number[] = [];
  const welten = BLOCK_WELTEN.filter((w) => weltBegonnen(state, w));
  const zusatz = brauchtVersion3(state);
  const figur = eigeneFigur(state.figur);
  const begebenheiten = WELTEN_BEGEBENHEITEN.some((b) => state.begebenheiten?.includes(b));
  const geschichten = (state.geschichten ?? []).length > 0;
  const ausstattung = hatAusstattung(state.figur);
  const weltMedaillen = MEDAILLEN_PLAETZE.some((id) => id !== undefined && (state.medaillen?.[id] ?? 0) > 0);
  const version = weltMedaillen ? 6 : welten.length > 0 || geschichten || ausstattung ? 5 : figur ? 4 : zusatz ? 3 : 2;
  pushBits(bits, version, 8);
  pushBits(bits, Math.max(0, Math.min(MAX_XP, Math.floor(state.xp))), 20);
  for (const id of ZAHLENHEIM_TEACHERS) pushTeacher(bits, state.teachers[id]);
  for (const p of ZAHLENHEIM_PLACES) bits.push(state.places.includes(p) ? 1 : 0);
  bits.push(state.volltreffer ? 1 : 0, 0, 0, 0);
  if (version >= 5) {
    bits.push(zusatz ? 1 : 0, figur ? 1 : 0, ...BLOCK_WELTEN.map((w) => (welten.includes(w) ? 1 : 0)), begebenheiten ? 1 : 0, geschichten ? 1 : 0, ausstattung ? 1 : 0);
    if (version === 6) {
      pushBits(bits, 0x80, 8);
      for (const id of MEDAILLEN_PLAETZE) pushBits(bits, id === undefined ? 0 : (state.medaillen?.[id] ?? 0), 2);
    }
    if (zusatz) pushZusatz(bits, state);
    if (figur) pushFigur(bits, state);
    if (begebenheiten) for (const b of WELTEN_BEGEBENHEITEN) bits.push(state.begebenheiten?.includes(b) ? 1 : 0);
    if (geschichten) for (const w of WELT_IDS) for (let i = 0; i < GESCHICHTEN_PLAETZE; i++) bits.push(state.geschichten!.includes(WELT_GESCHICHTEN[w][i] ?? '') ? 1 : 0);
    if (ausstattung) pushAusstattung(bits, normaleFigur(state.figur!));
    for (const w of welten) pushWelt(bits, state, w);
    return bits;
  }
  if (version >= 3) pushZusatz(bits, state);
  if (version === 4) {
    pushFigur(bits, state);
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

/** Spielstandscode ohne Gliederung (20 Zeichen, mit Medaillen 24 Zeichen, mit eigener Figur 28 Zeichen, mit weiteren Welten länger). */
export function encodeProgressRaw(state: ProgressState): string {
  const bits = payloadBits(state);
  pushBits(bits, payloadCrc(bits), 16);
  const version = readBits(bits, 0, 8);
  const total = version >= 5 ? gerundet(bits.length) : bits.length > BITS_LANG ? BITS_FIGUR : bits.length > BITS_KURZ ? BITS_LANG : BITS_KURZ;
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
 * O wird als 0, I und L werden als 1 gelesen (Crockford). Liefert die Codezeichen ohne Prüfung der Länge.
 */
export function normalizeCode(input: string): string {
  let s = input.toUpperCase().replace(/[\s\-_.]/g, '');
  if (s.startsWith('GMA') && laengeMoeglich(s.length - 3)) s = s.slice(3);
  return s.replace(/O/g, '0').replace(/[IL]/g, '1');
}

export function decodeProgress(input: string): DecodeResult {
  const s = normalizeCode(input);
  if (s.length === 0) return { ok: false, reason: 'empty', message: 'Bitte gib deinen Spielstandscode ein.' };
  if (!laengeMoeglich(s.length)) {
    // Das Präfix zählt nicht mit; normalizeCode entfernt es nur bei möglicher Länge.
    const n = /^\s*GMA[\s\-_.]/i.test(input) ? s.length - 3 : s.length;
    return { ok: false, reason: 'length', message: `Der Code ist nicht vollständig oder zu lang: Nach „GMA“ ${n === 1 ? 'steht 1 Zeichen' : `stehen ${n} Zeichen`}. Er besteht aus mindestens fünf Vierergruppen. Vergleiche ihn mit deiner Notiz.` };
  }
  const bits: number[] = [];
  for (const ch of s) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) return { ok: false, reason: 'chars', message: `Das Zeichen „${ch}“ kommt in Spielstandscodes nicht vor.` };
    pushBits(bits, v, 5);
  }
  const checksumError: DecodeResult = { ok: false, reason: 'checksum', message: 'Der Code stimmt nicht. Vergleiche ihn Gruppe für Gruppe mit deiner Notiz. Leicht zu verwechseln sind 8 und B, 5 und S sowie 2 und Z.' };
  const version = readBits(bits, 0, 8);
  if (version === 5 || version === 6) return decodeVersion5(bits, version === 6) ?? checksumError;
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
  const state = leseZahlenheim(payload, version);
  if (version < 3) return { ok: true, state };
  const mitZusatz = { ...state, ...leseZusatz(payload, 84) };
  if (version < 4) return { ok: true, state: mitZusatz };
  const figur = leseFigur(payload, 100);
  if (!figur || readBits(payload, 118, 4) !== 0) return checksumError;
  return { ok: true, state: { ...mitZusatz, figur } };
}

function leseLehrkraft(bits: readonly number[], pos: number): TeacherProgress {
  return { found: bits[pos] === 1, stars: [bits[pos + 1] === 1, bits[pos + 2] === 1, bits[pos + 3] === 1], special: bits[pos + 4] === 1 };
}

/** Bits 0 bis 83, in allen Versionen gleich (Version 1 ohne Auszeichnungen). */
function leseZahlenheim(bits: readonly number[], version: number): ProgressState {
  const teachers = { ...emptyProgress().teachers };
  ZAHLENHEIM_TEACHERS.forEach((id, i) => (teachers[id] = leseLehrkraft(bits, 28 + i * 5)));
  const places = ZAHLENHEIM_PLACES.filter((_p, i) => bits[68 + i] === 1);
  const state: ProgressState = { xp: readBits(bits, 8, 20), teachers, places };
  return version >= 2 && bits[80] === 1 ? { ...state, volltreffer: true } : state;
}

/** Begebenheiten und Medaillen (16 Bit). */
function leseZusatz(bits: readonly number[], pos: number): Pick<ProgressState, 'begebenheiten' | 'medaillen'> {
  const begebenheiten = ZAHLENHEIM_BEGEBENHEITEN.filter((_b, i) => bits[pos + i] === 1);
  const medaillen: Partial<Record<BelohnungsId, Medaille>> = {};
  BELOHNUNGSSPIELE.forEach((id, i) => {
    const m = readBits(bits, pos + 8 + i * 2, 2);
    if (m > 0) medaillen[id] = m as Medaille;
  });
  return { ...(begebenheiten.length > 0 ? { begebenheiten } : {}), ...(Object.keys(medaillen).length > 0 ? { medaillen } : {}) };
}

/** Spielfigur (18 Bit) oder null bei unzulässigen Auswahlnummern. */
function leseFigur(bits: readonly number[], pos: number): FigurWahl | null {
  const figur = {} as Record<FigurFeld, number>;
  for (const f of FIGUR_FELDER) {
    figur[f] = readBits(bits, pos, FIGUR_BITS[f]);
    pos += FIGUR_BITS[f];
    if (figur[f] >= FIGUR_ANZAHL[f]) return null;
  }
  return figur as FigurWahl;
}

/** KS-1: Ausstattung; Teile einer neueren Fassung (unbekannte Nummern) werden weggelassen, damit der Code ladbar bleibt. */
function leseAusstattung(bits: readonly number[], pos: number, figur: FigurWahl): FigurWahl {
  const out = { ...figur } as Record<WahlFeld, number>;
  for (const f of AUSSTATTUNG_FELDER) {
    const wert = readBits(bits, pos, AUSSTATTUNG_BITS[f]);
    pos += AUSSTATTUNG_BITS[f];
    out[f] = wert < AUSSTATTUNG_ANZAHL[f] ? wert : 0;
  }
  return normaleFigur(out);
}

/** Version 5 und 6; null, wenn Länge, Prüfsumme oder reservierte Bits nicht stimmen. */
function decodeVersion5(bits: readonly number[], v6: boolean): DecodeResult | null {
  if (readBits(bits, 81, 3) !== 0 || (v6 && readBits(bits, INHALT_AB, 8) !== 0x80)) return null;
  const mitZusatz = bits[84] === 1;
  const mitFigur = bits[85] === 1;
  const mitBegebenheiten = bits[89] === 1;
  const mitGeschichten = bits[90] === 1;
  const mitAusstattung = bits[91] === 1;
  if (mitAusstattung && !mitFigur) return null;
  const welten = BLOCK_WELTEN.filter((_w, i) => bits[86 + i] === 1);
  const laenge = INHALT_AB + (v6 ? BITS_V6 : 0) + (mitZusatz ? 16 : 0) + (mitFigur ? 18 : 0) + (mitBegebenheiten ? BITS_BEGEBENHEITEN : 0) + (mitGeschichten ? BITS_GESCHICHTEN : 0) + (mitAusstattung ? AUSSTATTUNG_BLOCK : 0) + welten.reduce((n, w) => n + blockBits(w), 0);
  if ((!v6 && welten.length === 0 && !mitGeschichten && !mitAusstattung) || gerundet(laenge + 16) !== bits.length) return null;
  if (readBits(bits, laenge, 16) !== payloadCrc(bits.slice(0, laenge)) || bits.slice(laenge + 16).some((b) => b !== 0)) return null;

  let state = leseZahlenheim(bits, 5);
  let pos = INHALT_AB + (v6 ? BITS_V6 : 0);
  if (mitZusatz) {
    if (readBits(bits, pos + ZAHLENHEIM_BEGEBENHEITEN.length, 8 - ZAHLENHEIM_BEGEBENHEITEN.length) !== 0) return null;
    state = { ...state, ...leseZusatz(bits, pos) };
    pos += 16;
  }
  if (mitFigur) {
    const figur = leseFigur(bits, pos);
    if (!figur) return null;
    state = { ...state, figur };
    pos += 18;
  }
  if (mitBegebenheiten) {
    const start = pos;
    state = { ...state, begebenheiten: [...(state.begebenheiten ?? []), ...WELTEN_BEGEBENHEITEN.filter((_b, i) => bits[start + i] === 1)] };
    pos += BITS_BEGEBENHEITEN;
  }
  if (mitGeschichten) {
    const start = pos;
    // Nicht vergebene Plätze werden überlesen (wie bei Orten): Codes neuerer Fassungen bleiben ladbar.
    const geschichten = WELT_IDS.flatMap((w, k) => WELT_GESCHICHTEN[w].filter((_g, i) => bits[start + k * GESCHICHTEN_PLAETZE + i] === 1));
    if (geschichten.length > 0) state = { ...state, geschichten };
    pos += BITS_GESCHICHTEN;
  }
  if (mitAusstattung) {
    state = { ...state, figur: leseAusstattung(bits, pos, state.figur!) };
    pos += AUSSTATTUNG_BLOCK;
  }
  if (v6) {
    const medaillen: Partial<Record<BelohnungsId, Medaille>> = { ...state.medaillen };
    // Nicht vergebene Plätze werden überlesen: Codes neuerer Fassungen bleiben ladbar.
    MEDAILLEN_PLAETZE.forEach((id, i) => {
      const m = readBits(bits, INHALT_AB + 8 + i * 2, 2);
      if (id !== undefined && m > 0) medaillen[id] = m as Medaille;
    });
    if (Object.keys(medaillen).length > 0) state = { ...state, medaillen };
  }
  const teachers = { ...state.teachers };
  const places = [...state.places];
  for (const w of welten) {
    const listen = WELT_LISTEN[w];
    const plaetze = WELT_PLAETZE[w];
    // Nicht vergebene Plätze werden überlesen: Ein Code aus einer neueren Fassung mit mehr Orten bleibt ladbar.
    listen.teachers.forEach((id, i) => (teachers[id] = leseLehrkraft(bits, pos + i * 5)));
    pos += plaetze.teachers * 5;
    places.push(...listen.specialPlaces.filter((_p, i) => bits[pos + i] === 1));
    pos += plaetze.specialPlaces;
    places.push(...listen.discoveryPlaces.filter((_p, i) => bits[pos + i] === 1));
    pos += plaetze.discoveryPlaces;
  }
  return { ok: true, state: { ...state, teachers, places } };
}
