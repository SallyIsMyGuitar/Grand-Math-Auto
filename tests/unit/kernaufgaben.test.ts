// QM-D1: Jede Spezialmission und jede Geschichte enthält mindestens eine Kernaufgabe mit den Zahlen der Handlung; das
// entscheidende Ergebnis steht vor der Aufgabe nirgends und wird in der Auflösung genannt.
import { describe, expect, it } from 'vitest';
import { validateTaskAnswer } from '../../src/math';
import { ALLE_SPEZIALMISSIONEN } from '../../src/spielverdrahtung';
import { KERNAUFGABEN, kernaufgabe } from '../../src/missions/kernaufgaben';
import { szenenZeilen, type Spezialmission } from '../../src/missions/spezial';

const text = (m: Parameters<typeof szenenZeilen>[0]) => szenenZeilen(m).map((z) => z.text);
const norm = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ').replace(/−/g, '-');
/** Steht die Schreibweise als eigenständige Angabe im Text? „80 m“ trifft nicht „180 m“ und nicht „80 mm“. */
const enthaelt = (t: string, wort: string) => {
  const w = norm(wort).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\d,])${w}(?![\\p{L}\\d]|,\\d)`, 'u').test(norm(t));
};

const kerneVon = (m: Spezialmission) => m.schritte.flatMap((s, i) => (s.aufgaben?.pool ?? []).flatMap((e) => (e.kern ? [{ schritt: i, id: e.kern }] : [])));

/** Alles, was man bis einschließlich zur Aufgabenstellung und zum ersten Hinweis der Kernaufgabe gelesen hat. */
function vorher(m: Spezialmission, schritt: number, id: string): string[] {
  const t = [m.titel, m.einleitung];
  for (const s of m.schritte.slice(0, schritt + 1)) {
    t.push(s.auftrag, s.zielName, s.gegenstand ?? '', ...text(s.abholGespraech), ...text(s.gespraech));
    for (const e of s.aufgaben?.pool ?? []) {
      if (!e.kern) continue;
      const a = kernaufgabe(e.kern, 'x');
      t.push(a.prompt, a.hint1.text);
      if (e.kern === id) return t;
      t.push(a.hint2.text, ...a.solution.map((h) => h.text));
    }
  }
  return t;
}

describe.each(['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg'])('Kernaufgaben %s', (welt) => {
  const missionen = ALLE_SPEZIALMISSIONEN.filter((m) => (/^(termstadt|achsenburg|wurzelburg)-/.exec(m.lehrkraft)?.[1] ?? 'zahlenheim') === welt);

  it.each(missionen.map((m) => [m.id, m] as const))('%s: Kernaufgabe vorhanden, Ergebnis nicht vorab verraten', (_id, m) => {
    const kerne = kerneVon(m);
    expect(kerne.length).toBeGreaterThan(0);
    for (const { schritt, id } of kerne) {
      const k = KERNAUFGABEN[id]!;
      expect(k.geheim.length, id).toBeGreaterThan(0);
      for (const g of k.geheim) for (const t of vorher(m, schritt, id)) expect(enthaelt(t, g), `${id}: „${g}“ steht in „${t}“`).toBe(false);
    }
    const nachher = [...text(m.finale), m.abschluss, m.rueckblick ?? ''].join(' ');
    expect(kerne.some(({ id }) => KERNAUFGABEN[id]!.geheim.some((g) => enthaelt(nachher, g))), `${m.id}: Auflösung nennt das Ergebnis`).toBe(true);
    for (const s of m.schritte) if (s.aufgaben) expect(s.aufgaben.pool.filter((e) => e.kern).length).toBeLessThanOrEqual(s.aufgaben.anzahl);
  });

  it('vollständig, bewertbar und für jeden Seed gleich', () => {
    for (const { id } of missionen.flatMap(kerneVon)) {
      const t = kernaufgabe(id, 'a');
      expect(t.hint1.text.length > 0 && t.hint2.text.length > 0, id).toBe(true);
      expect(t.solution.length, id).toBeGreaterThan(0);
      expect(validateTaskAnswer('unsinn', t).state, id).toBe('invalid_input');
      expect(kernaufgabe(id, 'b').prompt).toBe(t.prompt);
    }
  });
});

it('jede Kernaufgabe wird genau einmal verwendet', () => {
  const benutzt = ALLE_SPEZIALMISSIONEN.flatMap(kerneVon).map((k) => k.id).sort();
  expect(benutzt).toEqual(Object.keys(KERNAUFGABEN).sort());
});
