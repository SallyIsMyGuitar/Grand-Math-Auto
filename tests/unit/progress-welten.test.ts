// W2-2: Fortschritt je Welt (N39, W-E7) und Codeversion 5.
import { describe, expect, it } from 'vitest';
import { getTeacher, TEACHERS, TERMSTADT_TEACHER_CHARACTERS, validateCharacterCatalog } from '../../src/characters';
import { accessoryOnly } from '../../src/characters/figure';
import {
  decodeProgress,
  discoverTeacher,
  emptyProgress,
  encodeProgress,
  encodeProgressRaw,
  personVon,
  recordMission,
  stageUnlocked,
  starCount,
  WELT_LISTEN,
  WELT_PLAETZE,
  type ProgressState,
} from '../../src/progress';
import { LEHRKRAFT_AUSSEHEN } from '../../src/scenes/glatt/figurAussehen';
import { MAP_REGISTRY } from '../../src/world/maps';

const TERMSTADT = WELT_LISTEN.termstadt.teachers;
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** Reproduzierbarer Stand mit Fortschritt in beiden Welten. */
function stand(saat: number): ProgressState {
  let a = saat;
  const wahr = (): boolean => ((a = (a * 1103515245 + 12345) % 2147483648), a / 2147483648 < 0.5);
  const base = emptyProgress();
  const teachers = { ...base.teachers };
  for (const id of [...WELT_LISTEN.zahlenheim.teachers, ...TERMSTADT]) teachers[id] = { found: wahr(), stars: [wahr(), wahr(), wahr()], special: wahr() };
  teachers[TERMSTADT[0]!] = { ...teachers[TERMSTADT[0]!], found: true };
  return {
    xp: a % 40000,
    teachers,
    places: WELT_LISTEN.zahlenheim.discoveryPlaces.filter(wahr),
    ...(wahr() ? { volltreffer: true } : {}),
    ...(wahr() ? { begebenheiten: ['minka', 'drachen'] } : {}),
    ...(wahr() ? { figur: { geschlecht: 1, frisur: 3, haut: 1, haar: 2, oberteil: 4, hose: 5, schuhe: 6 } } : {}),
  };
}

describe('Fortschritt je Welt', () => {
  it('Sterne derselben Person zählen je Welt getrennt, XP gemeinsam', () => {
    const s = recordMission(emptyProgress(), { providerId: 'termstadt-herr-ziffer', stage: 1, xp: 50, star: true });
    expect(s.state.xp).toBe(50);
    expect([starCount(s.state), starCount(s.state, 'termstadt')]).toEqual([0, 1]);
    expect(stageUnlocked(s.state, 'termstadt-herr-ziffer', 2)).toBe(true);
    expect(stageUnlocked(s.state, 'herr-ziffer', 2)).toBe(false);
    // Spezialmissionen gibt es in Termstadt noch nicht (W2-8): kein Hinweis darauf.
    expect(s.events.map((e) => e.kind)).toEqual(['xp', 'star']);
  });

  it('jede Kennung gehört zu genau einer Welt, die reservierten Plätze reichen', () => {
    const alle = Object.values(WELT_LISTEN).flatMap((w) => [...w.teachers, ...w.specialPlaces, ...w.discoveryPlaces]);
    expect(new Set(alle).size).toBe(alle.length);
    for (const [welt, p] of Object.entries(WELT_PLAETZE)) {
      const l = WELT_LISTEN[welt as keyof typeof WELT_PLAETZE];
      for (const art of ['teachers', 'specialPlaces', 'discoveryPlaces'] as const) expect(l[art].length, `${welt} ${art}`).toBeLessThanOrEqual(p[art]);
    }
  });
});

describe('Codeversion 5', () => {
  it('ohne Fortschritt in weiteren Welten bleibt der kurze Code', () => {
    expect(encodeProgressRaw(emptyProgress())).toHaveLength(20);
    expect(encodeProgressRaw(discoverTeacher(emptyProgress(), 'herr-ziffer').state)).toHaveLength(20);
  });

  it('Hin- und Rückweg für 500 Stände, Vierergruppen', () => {
    for (let i = 1; i <= 500; i++) {
      const s = stand(i);
      const code = encodeProgress(s);
      expect(code).toMatch(/^GMA(-[0-9A-HJKMNP-TV-Z]{4}){10,12}$/);
      expect(decodeProgress(code)).toEqual({ ok: true, state: s });
    }
  });

  it('jeder einzelne Zeichenfehler und jede Vertauschung benachbarter Zeichen wird erkannt', () => {
    const raw = encodeProgressRaw(stand(11));
    for (let i = 0; i < raw.length; i++) {
      for (const ch of ALPHABET) if (ch !== raw[i]) expect(decodeProgress(raw.slice(0, i) + ch + raw.slice(i + 1)).ok, `${i} ${ch}`).toBe(false);
      if (i > 0 && raw[i] !== raw[i - 1]) expect(decodeProgress(raw.slice(0, i - 1) + raw[i] + raw[i - 1] + raw.slice(i + 1)).ok, `${i}`).toBe(false);
    }
  });
});

describe('Lehrkräfte Termstadts', () => {
  it('Katalog gültig, deckt die Weltliste ab, wiederkehrende Personen behalten Name und Aussehen', () => {
    expect(validateCharacterCatalog(TERMSTADT_TEACHER_CHARACTERS)).toEqual([]);
    expect(TERMSTADT_TEACHER_CHARACTERS.map((t) => t.id).sort()).toEqual([...TERMSTADT].sort());
    for (const t of TEACHERS) {
      const w = getTeacher(`termstadt-${t.id}`)!;
      expect([w.displayName, w.look]).toEqual([t.displayName, t.look]);
      expect(w.greeting, t.id).not.toBe(t.greeting);
    }
  });

  it('jede Person hat eine Figur mit eigenem Kennzeichen und steht in der Karte', () => {
    for (const t of TERMSTADT_TEACHER_CHARACTERS) {
      expect(LEHRKRAFT_AUSSEHEN[personVon(t.id)]?.kennzeichen, t.id).toBe(t.look.accessory);
      expect(accessoryOnly(t.look.accessory).length).toBeGreaterThan(0);
    }
    expect(new Set(TERMSTADT_TEACHER_CHARACTERS.map((t) => t.look.accessory)).size).toBe(12);
    const karte = MAP_REGISTRY.find((m) => m.key === 'termstadt')!.load();
    expect(karte.data.providers.filter((p) => p.kind === 'teacher').map((p) => p.id).sort()).toEqual([...TERMSTADT].sort());
  });
});
