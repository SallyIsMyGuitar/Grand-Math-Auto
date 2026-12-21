// NB-1: „Neu beginnen“ – Fortschritt leer, Tab-Sicherung und Tutorial-Merker gelöscht, keine Rückfrage beim Neuladen.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { emptyProgress, ProgressStore, SITZUNG_GESICHERT_SCHLUESSEL, SITZUNG_SCHLUESSEL, sitzungLoeschen, sitzungVerbinden, sitzungWiederherstellen } from '../../src/progress';
import { HINWEISE_SCHLUESSEL, merkerLoeschen, standLesen, standSchreiben, TUTORIAL_SCHLUESSEL } from '../../src/tutorial/merker';
import { spielNeuBeginnen } from '../../src/ui/neuBeginnen';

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

describe('Neu beginnen (NB-1)', () => {
  let storage: Storage;
  beforeEach(() => {
    storage = fakeStorage();
    (globalThis as { sessionStorage?: Storage }).sessionStorage = storage;
  });
  afterEach(() => {
    delete (globalThis as { sessionStorage?: Storage }).sessionStorage;
  });

  it('leert Fortschritt, Tab-Sicherung und Tutorial-Merker, lädt neu und warnt nicht beim Verlassen', () => {
    const listeners = new Map<string, (e: unknown) => void>();
    const win = { addEventListener: (t: string, f: (e: unknown) => void) => listeners.set(t, f), removeEventListener: (t: string) => listeners.delete(t) } as unknown as Window;
    const store = new ProgressStore();
    sitzungVerbinden(store, win);
    store.discoverPlace('ort-besonderer-labor');
    store.discoverTeacher('frau-bruchmann');
    standSchreiben('fertig');
    storage.setItem(HINWEISE_SCHLUESSEL, 'buch,karte');
    expect(store.unsaved).toBe(true);
    expect(storage.getItem(SITZUNG_SCHLUESSEL)).not.toBeNull();

    let neuGeladen = 0;
    spielNeuBeginnen(store, () => {
      neuGeladen++;
      // Zum Zeitpunkt des Neuladens ist alles weg und die Seite darf ohne Rückfrage verlassen werden.
      expect(storage.length).toBe(0);
      let prevented = false;
      listeners.get('beforeunload')!({ preventDefault: () => (prevented = true), returnValue: undefined });
      expect(prevented).toBe(false);
    });

    expect(neuGeladen).toBe(1);
    expect(store.state).toEqual(emptyProgress());
    expect(store.unsaved).toBe(false);
    for (const k of [SITZUNG_SCHLUESSEL, SITZUNG_GESICHERT_SCHLUESSEL, TUTORIAL_SCHLUESSEL, HINWEISE_SCHLUESSEL]) expect(storage.getItem(k)).toBeNull();
    // Nach dem Neuladen: nichts wiederherzustellen, Tutorial gilt als nie gestartet.
    expect(sitzungWiederherstellen(new ProgressStore())).toBe(false);
    expect(standLesen()).toBeNull();
  });

  it('lässt fremde Schlüssel stehen und verträgt fehlenden Speicher', () => {
    storage.setItem('anderes', 'x');
    sitzungLoeschen();
    merkerLoeschen();
    expect(storage.getItem('anderes')).toBe('x');
    delete (globalThis as { sessionStorage?: Storage }).sessionStorage;
    expect(() => {
      sitzungLoeschen();
      merkerLoeschen();
    }).not.toThrow();
  });
});
