// SV-3: Langer Spielverlauf ohne Browser. 6000 zufällige Fortschritte in allen vier Welten; Sichern, Weiterspielen, Neuladen
// (Tab-Sicherung) und Laden des Codes in einem neuen Tab wechseln sich ab. Nach jedem Schritt muss der Stand erhalten sein.
import { afterEach, beforeEach, expect, it } from 'vitest';
import {
  BELOHNUNGSSPIELE,
  decodeProgress,
  encodeProgress,
  FIGUR_ANZAHL,
  FIGUR_FELDER,
  ProgressStore,
  sitzungVerbinden,
  sitzungWiederherstellen,
  WELT_LISTEN,
  ZAHLENHEIM_BEGEBENHEITEN,
  type FigurWahl,
  type Medaille,
} from '../../src/progress';

let storage: Map<string, string>;
beforeEach(() => {
  storage = new Map();
  (globalThis as { sessionStorage?: unknown }).sessionStorage = {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => void storage.set(k, v),
    removeItem: (k: string) => void storage.delete(k),
  };
});
afterEach(() => {
  delete (globalThis as { sessionStorage?: unknown }).sessionStorage;
});

it('kein Fortschritt geht über 6000 Schritte mit Sichern, Neuladen und Laden verloren', () => {
  let a = 20261222;
  const r = (): number => {
    a = (Math.imul(a, 1664525) + 1013904223) | 0;
    return (a >>> 0) / 4294967296;
  };
  const eins = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!;
  const welten = Object.values(WELT_LISTEN);
  const verbinden = (): ProgressStore => {
    const s = new ProgressStore();
    sitzungWiederherstellen(s);
    ab = sitzungVerbinden(s, null);
    return s;
  };
  let ab = (): void => undefined;
  let store = verbinden();
  let neuGeladen = 0;
  let neuerTab = 0;
  for (let i = 0; i < 6000; i++) {
    const welt = eins(welten);
    const art = Math.floor(r() * 10);
    if (art === 0) store.discoverTeacher(eins(welt.teachers));
    else if (art === 1) store.discoverPlace(eins([...welt.specialPlaces, ...welt.discoveryPlaces]));
    else if (art === 2) store.completeSpecialMission(eins(welt.teachers));
    else if (art === 3) store.completeBegebenheit(eins(ZAHLENHEIM_BEGEBENHEITEN));
    else if (art === 4) store.recordMedal(eins(BELOHNUNGSSPIELE), Math.ceil(r() * 3) as Medaille);
    else if (art === 5) store.setFigur(Object.fromEntries(FIGUR_FELDER.map((f) => [f, Math.floor(r() * FIGUR_ANZAHL[f])])) as unknown as FigurWahl);
    else if (art === 8) store.recordMission({ providerId: eins(welt.teachers), stage: eins([1, 2, 3] as const), xp: 30, star: r() < 0.7 });
    else if (art === 6) store.markSaved();
    else if (art === 7) {
      const { state, unsaved } = store;
      ab();
      store = verbinden();
      expect(store.state).toEqual(state);
      expect(store.unsaved).toBe(unsaved);
      neuGeladen++;
    } else if (r() < 0.3) {
      const { state } = store;
      const code = encodeProgress(state);
      ab();
      storage.clear();
      store = verbinden();
      const d = decodeProgress(code);
      if (!d.ok) throw new Error(d.message);
      store.replace(d.state);
      expect(store.state).toEqual(state);
      expect(store.unsaved).toBe(false);
      neuerTab++;
    }
  }
  ab();
  expect(neuGeladen).toBeGreaterThan(400);
  expect(neuerTab).toBeGreaterThan(100);
  expect(Object.values(store.state.teachers).filter((t) => t.special).length).toBeGreaterThan(20);
});
