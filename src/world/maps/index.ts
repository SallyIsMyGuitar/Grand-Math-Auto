import diedorfTest from './diedorf-test.json';
import zahlenheim from './zahlenheim.json';
import { loadWorld } from '../loadWorld';
import type { WorldMap } from '../worldMap';

/** Eintrag des Kartenregisters (ZH-02). Die Karte wird bei jedem Start frisch gebaut (Collider sind veränderlich). */
export interface MapEntry {
  /** Wert des URL-Parameters `welt` (klein geschrieben). */
  key: string;
  load(): WorldMap;
}

/**
 * Standardwelt des öffentlichen Builds. **Übergangsstand Paket 1 (F1, geändert 11.12.2026):** Zielzustand ist Zahlenheim als
 * Standardwelt unter der bestehenden URL, ohne URL-Parameter und ohne zusätzlichen öffentlichen Link; Diedorf bleibt dann
 * ausschließlich interne Testfixture. Die Umstellung dieser Konstante erfolgt erst mit dem freigegebenen Zahlenheim-
 * Kartenprototyp aus Paket 2 – Paket 1 liefert keine unvollständige Zahlenheim-Karte als öffentlichen Standard aus.
 * Die endgültige Weltenauswahl (K-A) bleibt offen.
 */
export const DEFAULT_MAP_KEY = 'diedorf';

/**
 * Produktive Karten. `zahlenheim` ist in Paket 1 nur der technische Kartenrahmen (Weltgröße und Spielerstart,
 * keine Straßen, Gelände oder Gebäude); der Straßenplan folgt mit Paket 2 nach Übergabe der Leveldesign-Daten.
 */
export const MAP_REGISTRY: readonly MapEntry[] = [
  { key: 'diedorf', load: () => loadWorld(diedorfTest) },
  { key: 'zahlenheim', load: () => loadWorld(zahlenheim) },
];

export interface MapSelection {
  /** Gewählter Registerschlüssel (nach Rückfall). */
  key: string;
  /** Roher Parameterwert, `null` wenn nicht angegeben. */
  requested: string | null;
  /** Nutzerlesbarer Hinweis bei Rückfall auf die Standardwelt, sonst `null`. */
  notice: string | null;
  load(): WorldMap;
}

const MAX_PARAM_LENGTH = 40;

/**
 * Bestimmt die Welt aus dem URL-Suchstring (`?welt=…`). Unbekannte, leere, mehrfach angegebene oder übermäßig lange
 * Werte führen kontrolliert zur Standardwelt (mit Hinweis); es wird nie geworfen.
 */
export function resolveMapSelection(search: string, registry: readonly MapEntry[] = MAP_REGISTRY): MapSelection {
  const fallback = registry.find((e) => e.key === DEFAULT_MAP_KEY);
  if (!fallback) throw new Error(`Standardwelt "${DEFAULT_MAP_KEY}" fehlt im Kartenregister`);
  const choose = (entry: MapEntry, requested: string | null, notice: string | null): MapSelection => ({ key: entry.key, requested, notice, load: entry.load });

  let values: string[];
  try {
    values = new URLSearchParams(search).getAll('welt');
  } catch {
    values = [];
  }
  if (values.length === 0) return choose(fallback, null, null);

  const first = values[0] ?? '';
  const shown = first.length > MAX_PARAM_LENGTH ? `${first.slice(0, MAX_PARAM_LENGTH)}…` : first;
  const fail = (why: string): MapSelection => choose(fallback, first, `${why} Es wird die Welt „Diedorf (Testkarte)“ geladen.`);
  if (values.length > 1) return fail('Der Parameter „welt“ ist mehrfach angegeben.');
  const key = first.trim().toLowerCase();
  if (key.length === 0) return fail('Der Parameter „welt“ ist leer.');
  if (first.length > MAX_PARAM_LENGTH) return fail(`Der Wert „${shown}“ ist zu lang.`);
  const entry = registry.find((e) => e.key === key);
  if (!entry) return fail(`Unbekannte Welt „${shown}“.`);
  return choose(entry, first, null);
}

/**
 * Kartenwahl eines Builds. Der URL-Parameter `welt` ist **nur für interne Tests** gedacht und wird nur im instrumentierten
 * E2E-Build ausgewertet (`urlSelection = true`); im öffentlichen Build wird die URL vollständig ignoriert (kein Parameter,
 * kein Hinweis) und stets die Standardwelt geladen.
 */
export function selectMap(search: string, registry: readonly MapEntry[], urlSelection: boolean): MapSelection {
  return resolveMapSelection(urlSelection ? search : '', registry);
}
