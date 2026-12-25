// SP-2: Spielstandscode (S-E2, docs/spiel/SPIELSYSTEM.md 4.2).
import { describe, expect, it } from 'vitest';
import {
  crc16,
  decodeProgress,
  emptyProgress,
  encodeProgress,
  encodeProgressRaw,
  MAX_XP,
  ZAHLENHEIM_PLACES,
  ZAHLENHEIM_TEACHERS,
  type ProgressState,
  type TeacherProgress,
} from '../../src/progress';

/** Deterministischer Pseudozufall (mulberry32). */
function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomState(r: () => number): ProgressState {
  const base = emptyProgress();
  const teachers = { ...base.teachers };
  for (const id of ZAHLENHEIM_TEACHERS) {
    const t: TeacherProgress = { found: r() < 0.5, stars: [r() < 0.5, r() < 0.5, r() < 0.5], special: r() < 0.5 };
    teachers[id] = t;
  }
  const state: ProgressState = { xp: Math.floor(r() * (MAX_XP + 1)), teachers, places: ZAHLENHEIM_PLACES.filter(() => r() < 0.5) };
  return r() < 0.5 ? { ...state, volltreffer: true } : state;
}

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

describe('Spielstandscode', () => {
  it('Format GMA-XXXX-XXXX-XXXX-XXXX-XXXX', () => {
    expect(encodeProgress(emptyProgress())).toMatch(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){5}$/);
  });
  it('Hin- und Rückweg für leeren, vollen und 2000 zufällige Stände', () => {
    const r = rng(7);
    const full: ProgressState = {
      xp: MAX_XP,
      teachers: { ...emptyProgress().teachers, ...Object.fromEntries(ZAHLENHEIM_TEACHERS.map((id) => [id, { found: true, stars: [true, true, true], special: true }])) },
      places: [...ZAHLENHEIM_PLACES],
    };
    for (const s of [emptyProgress(), full, ...Array.from({ length: 2000 }, () => randomState(r))]) {
      const d = decodeProgress(encodeProgress(s));
      expect(d).toEqual({ ok: true, state: s });
    }
  });
  it('Eingabe tolerant: klein, ohne Präfix und Bindestriche, Leerzeichen, O/I/L', () => {
    const s = randomState(rng(3));
    const code = encodeProgress(s);
    const raw = encodeProgressRaw(s);
    for (const input of [code.toLowerCase(), raw, ` ${raw.slice(0, 10)} ${raw.slice(10)} `, raw.replace(/0/g, 'O').replace(/1/g, 'l')]) {
      expect(decodeProgress(input)).toEqual({ ok: true, state: s });
    }
  });
  it('jeder Einzelzeichenfehler wird erkannt', () => {
    const r = rng(11);
    for (let k = 0; k < 40; k++) {
      const raw = encodeProgressRaw(randomState(r));
      for (let i = 0; i < raw.length; i++) {
        for (const ch of ALPHABET) {
          if (ch === raw[i]) continue;
          const bad = raw.slice(0, i) + ch + raw.slice(i + 1);
          expect(decodeProgress(bad).ok).toBe(false);
        }
      }
    }
  });
  it('jede Vertauschung benachbarter verschiedener Zeichen wird erkannt', () => {
    const r = rng(13);
    for (let k = 0; k < 200; k++) {
      const raw = encodeProgressRaw(randomState(r));
      for (let i = 0; i + 1 < raw.length; i++) {
        if (raw[i] === raw[i + 1]) continue;
        const bad = raw.slice(0, i) + raw[i + 1] + raw[i] + raw.slice(i + 2);
        expect(decodeProgress(bad).ok).toBe(false);
      }
    }
  });
  it('verständliche Fehler für leer, Länge, Zeichen', () => {
    expect(decodeProgress('  ')).toMatchObject({ ok: false, reason: 'empty' });
    expect(decodeProgress('GMA-1234')).toMatchObject({ ok: false, reason: 'length' });
    expect(decodeProgress('U'.repeat(20))).toMatchObject({ ok: false, reason: 'chars' });
  });
  it('enthält keine Namen oder Zeitangaben: gleicher Stand ergibt denselben Code', () => {
    const s = randomState(rng(5));
    expect(encodeProgress(s)).toBe(encodeProgress(JSON.parse(JSON.stringify(s)) as ProgressState));
  });
});

describe('Tab-Sicherung (S-E3)', () => {
  function fakeStorage(): Storage {
    const m = new Map<string, string>();
    return {
      get length() {
        return m.size;
      },
      clear: () => m.clear(),
      getItem: (k: string) => m.get(k) ?? null,
      key: (i: number) => [...m.keys()][i] ?? null,
      removeItem: (k: string) => void m.delete(k),
      setItem: (k: string, v: string) => void m.set(k, v),
    };
  }

  it('schreibt nur den Code, stellt Stand und gesicherten Stand wieder her, warnt beim Verlassen', async () => {
    const { ProgressStore, sitzungVerbinden, sitzungWiederherstellen, SITZUNG_SCHLUESSEL } = await import('../../src/progress');
    const storage = fakeStorage();
    (globalThis as { sessionStorage?: Storage }).sessionStorage = storage;
    try {
      const listeners = new Map<string, (e: unknown) => void>();
      const win = { addEventListener: (t: string, f: (e: unknown) => void) => listeners.set(t, f), removeEventListener: (t: string) => listeners.delete(t) } as unknown as Window;
      const a = new ProgressStore();
      const off = sitzungVerbinden(a, win);
      a.discoverPlace('ort-besonderer-labor');
      expect(storage.getItem(SITZUNG_SCHLUESSEL)).toMatch(/^[0-9A-HJKMNP-TV-Z]{20}$/);
      expect(storage.length).toBe(2);
      let prevented = false;
      listeners.get('beforeunload')!({ preventDefault: () => (prevented = true), returnValue: undefined });
      expect(prevented).toBe(true);
      a.markSaved();
      a.discoverPlace('ort-entdeckung-weiher');

      const b = new ProgressStore();
      expect(sitzungWiederherstellen(b)).toBe(true);
      expect(b.state).toEqual(a.state);
      expect(b.gesicherterStand.places).toEqual(['ort-besonderer-labor']);
      expect(b.unsaved).toBe(true);
      a.markSaved();
      prevented = false;
      listeners.get('beforeunload')!({ preventDefault: () => (prevented = true), returnValue: undefined });
      expect(prevented).toBe(false);
      off();
      expect(listeners.has('beforeunload')).toBe(false);
    } finally {
      delete (globalThis as { sessionStorage?: Storage }).sessionStorage;
    }
  });

  it('ohne Speicher oder mit ungültigem Inhalt: nichts wiederhergestellt', async () => {
    const { ProgressStore, sitzungWiederherstellen, SITZUNG_SCHLUESSEL } = await import('../../src/progress');
    expect(sitzungWiederherstellen(new ProgressStore())).toBe(false);
    const storage = fakeStorage();
    storage.setItem(SITZUNG_SCHLUESSEL, 'kaputt');
    (globalThis as { sessionStorage?: Storage }).sessionStorage = storage;
    try {
      expect(sitzungWiederherstellen(new ProgressStore())).toBe(false);
    } finally {
      delete (globalThis as { sessionStorage?: Storage }).sessionStorage;
    }
  });
});

/** Code im Aufbau Version 1 (bis 17.12.2026), unabhängig von der Implementierung nachgebaut. */
function encodeV1(state: ProgressState): string {
  const bits: number[] = [];
  const push = (v: number, w: number): void => {
    for (let i = w - 1; i >= 0; i--) bits.push(Math.floor(v / 2 ** i) % 2);
  };
  push(1, 8);
  push(state.xp, 20);
  for (const id of ZAHLENHEIM_TEACHERS) {
    const t = state.teachers[id];
    bits.push(t.found ? 1 : 0, ...t.stars.map((x) => (x ? 1 : 0)), t.special ? 1 : 0);
  }
  for (const p of ZAHLENHEIM_PLACES) bits.push(state.places.includes(p) ? 1 : 0);
  const bytes: number[] = [];
  for (let i = 0; i < 80; i += 8) bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  push(crc16(bytes), 16);
  push(0, 4);
  let out = '';
  for (let i = 0; i < 100; i += 5) out += ALPHABET[parseInt(bits.slice(i, i + 5).join(''), 2)];
  return out;
}

describe('Spielstandscode Version 2 (FB-E1 Volltreffer)', () => {
  it('Codes der Version 1 bleiben lesbar, Volltreffer dort nicht erreicht', () => {
    const r = rng(21);
    for (let k = 0; k < 500; k++) {
      const { volltreffer: _v, ...s } = randomState(r);
      const d = decodeProgress(encodeV1(s));
      expect(d).toEqual({ ok: true, state: s });
    }
  });
  it('Volltreffer übersteht den Hin- und Rückweg; Code bleibt 20 Zeichen lang', () => {
    const s: ProgressState = { ...emptyProgress(), xp: 30, volltreffer: true };
    expect(encodeProgressRaw(s)).toHaveLength(20);
    expect(encodeProgressRaw(s)).not.toBe(encodeProgressRaw({ ...s, volltreffer: false }));
    expect(decodeProgress(encodeProgress(s))).toEqual({ ok: true, state: s });
  });
  it('Version 2 mit Volltreffer: jeder Einzelzeichenfehler wird erkannt', () => {
    const raw = encodeProgressRaw({ ...emptyProgress(), xp: 30, volltreffer: true });
    for (let i = 0; i < raw.length; i++) {
      for (const ch of ALPHABET) {
        if (ch === raw[i]) continue;
        expect(decodeProgress(raw.slice(0, i) + ch + raw.slice(i + 1)).ok).toBe(false);
      }
    }
  });
});

describe('Spielstandscode Version 3 (BS-E1 Medaillen)', () => {
  it('ohne Medaille bleibt der Code bei Version 2 (20 Zeichen)', () => {
    expect(encodeProgressRaw({ ...emptyProgress(), xp: 5000 })).toHaveLength(20);
    expect(encodeProgressRaw({ ...emptyProgress(), xp: 5000, medaillen: {} })).toHaveLength(20);
  });
  it('Medaillen überstehen den Hin- und Rückweg; Code hat 24 Zeichen und sechs Vierergruppen', () => {
    const r = rng(33);
    for (let k = 0; k < 300; k++) {
      const s = randomState(r);
      const medaillen: ProgressState['medaillen'] = { 'zeitfahren-ortsrunde': 3, 'parcours-acker': 1, ...(r() < 0.5 ? { 'zeitfahren-parkrunde': 2 as const } : {}) };
      const mit: ProgressState = { ...s, medaillen };
      expect(encodeProgressRaw(mit)).toHaveLength(24);
      expect(encodeProgress(mit)).toMatch(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){6}$/);
      expect(decodeProgress(encodeProgress(mit))).toEqual({ ok: true, state: mit });
    }
  });
  it('Version 3: jeder Einzelzeichenfehler wird erkannt', () => {
    const raw = encodeProgressRaw({ ...emptyProgress(), xp: 4321, medaillen: { 'zeitfahren-feldwegrunde': 2 } });
    for (let i = 0; i < raw.length; i++) {
      for (const ch of ALPHABET) {
        if (ch === raw[i]) continue;
        expect(decodeProgress(raw.slice(0, i) + ch + raw.slice(i + 1)).ok).toBe(false);
      }
    }
  });
  it('Länge 24 mit Präfix GMA und Trennstrichen wird gelesen, 22 Zeichen nicht', () => {
    const s: ProgressState = { ...emptyProgress(), xp: 1200, medaillen: { 'zeitfahren-ortsrunde': 1 } };
    const raw = encodeProgressRaw(s);
    expect(decodeProgress(`gma ${raw.toLowerCase()}`)).toEqual({ ok: true, state: s });
    expect(decodeProgress(raw.slice(0, 22))).toMatchObject({ ok: false, reason: 'length' });
  });
});
