import { describe, expect, it } from 'vitest';
import { GameCore, NO_INPUT, type InputFrame } from '../../src/game/core';
import { BEGEBENHEITEN, Begebenheiten, BEGEBENHEIT_RADIUS } from '../../src/leben/begebenheiten';
import { completeBegebenheit, decodeProgress, emptyProgress, encodeProgress, ZAHLENHEIM_BEGEBENHEITEN } from '../../src/progress';
import { buildPedestrianGrid, pedestrianCanStandAt, pedestrianReach } from '../../src/world/analysis/pedestrian';
import { resolveMapSelection } from '../../src/world/maps';

const DT = 1 / 60;

const welt = resolveMapSelection('').load();
const spec = welt.spec!;
const reach = pedestrianReach(welt, spec.playerStart, buildPedestrianGrid(welt, 8));
const core = new GameCore(welt, {});
const tueren = (core as unknown as { doors: { outside: { x: number; y: number } }[] }).doors.map((d) => d.outside);

describe('BE-4 Begebenheiten: Katalog', () => {
  it('sechs Begebenheiten in Codereihenfolge', () => {
    expect(BEGEBENHEITEN.map((b) => b.id)).toEqual([...ZAHLENHEIM_BEGEBENHEITEN]);
  });

  it('Personen und Ziele stehen frei, sind zu Fuß erreichbar und nicht an Türen oder Lehrkräften', () => {
    for (const b of BEGEBENHEITEN) {
      for (const [was, p] of [['Person', b.person], ['Ziel', b.ziel]] as const) {
        expect(pedestrianCanStandAt(reach, p), `${b.id} ${was} (${p.x},${p.y})`).toBe(true);
        for (const t of tueren) expect(Math.hypot(t.x - p.x, t.y - p.y), `${b.id} ${was} an Tür`).toBeGreaterThan(48);
        for (const l of core.providers) expect(Math.hypot(l.x - p.x, l.y - p.y), `${b.id} ${was} bei ${l.id}`).toBeGreaterThan(60);
      }
      expect(Math.hypot(b.ziel.x - b.person.x, b.ziel.y - b.person.y), `${b.id} Weg`).toBeGreaterThan(300);
    }
  });
});

describe('BE-4 Begebenheiten: Ablauf', () => {
  it('suchen: ansprechen, Ziel, zurück, Dank', () => {
    const s = new Begebenheiten();
    const b = BEGEBENHEITEN[0]!;
    expect(s.satz(b.id)).toBe(b.bitte);
    s.angesprochen(b.id);
    expect(s.zustand(b.id)).toBe('laeuft');
    expect(s.ziele.aktuell).toEqual([expect.objectContaining({ x: b.ziel.x, y: b.ziel.y })]);
    s.update(b.ziel.x + BEGEBENHEIT_RADIUS + 5, b.ziel.y);
    expect(s.zustand(b.id)).toBe('laeuft');
    s.update(b.ziel.x, b.ziel.y);
    expect(s.zustand(b.id)).toBe('gefunden');
    expect(s.ziele.aktuell[0]).toMatchObject({ x: b.person.x, y: b.person.y });
    expect(s.satz(b.id)).toBe(b.dank);
    s.angesprochen(b.id);
    expect(s.zustand(b.id)).toBe('erledigt');
    expect(s.ziele.aktuell).toEqual([]);
    expect(s.takeMeldungen().map((m) => m.art)).toEqual(['start', 'ziel', 'erledigt']);
    expect(s.satz(b.id)).toBe(b.nachher);
  });

  it('bringen: endet am Ziel; mehrere gleichzeitig möglich', () => {
    const s = new Begebenheiten();
    s.angesprochen('paket');
    s.angesprochen('drachen');
    expect(s.ziele.aktuell).toHaveLength(2);
    const p = BEGEBENHEITEN.find((b) => b.id === 'paket')!;
    s.update(p.ziel.x, p.ziel.y);
    expect(s.zustand('paket')).toBe('erledigt');
    expect(s.zustand('drachen')).toBe('laeuft');
  });

  it('erledigte aus dem Fortschritt bleiben erledigt', () => {
    const s = new Begebenheiten();
    s.angesprochen('ball');
    s.erledigteSetzen(['ball', 'brief']);
    expect(s.zustand('ball')).toBe('erledigt');
    expect(s.zustand('brief')).toBe('erledigt');
    expect(s.ziele.aktuell).toEqual([]);
    s.angesprochen('brief');
    expect(s.zustand('brief')).toBe('erledigt');
  });
});

describe('BE-4 Begebenheiten: Fortschritt und Spielstandscode', () => {
  it('20 XP einmalig, Ereignis, Codereihenfolge', () => {
    const a = completeBegebenheit(emptyProgress(), 'drachen');
    expect(a.state.xp).toBe(20);
    expect(a.events).toContainEqual({ kind: 'begebenheit', id: 'drachen' });
    const b = completeBegebenheit(a.state, 'minka');
    expect(b.state.begebenheiten).toEqual(['minka', 'drachen']);
    expect(completeBegebenheit(b.state, 'minka').events).toEqual([]);
    expect(completeBegebenheit(b.state, 'unbekannt').events).toEqual([]);
  });

  it('Code: ohne Begebenheit Version 2 (20 Zeichen), mit Begebenheit Version 3, verlustfrei', () => {
    expect(encodeProgress(emptyProgress()).replace(/[^0-9A-Z]/g, '')).toHaveLength(23);
    let s = emptyProgress();
    for (const id of ['strolch', 'brief', 'drachen']) s = completeBegebenheit(s, id).state;
    const code = encodeProgress(s);
    expect(code.replace(/-/g, '')).toHaveLength(27);
    const r = decodeProgress(code);
    expect(r.ok && r.state.begebenheiten).toEqual(['strolch', 'brief', 'drachen']);
    expect(r.ok && r.state.xp).toBe(60);
  });
});

describe('BE-4 Begebenheiten im Spielkern', () => {
  const frame = (o: Partial<InputFrame> = {}): InputFrame => ({ ...NO_INPUT, ...o });
  const ansprechen = (c: GameCore, x: number, y: number): string | undefined => {
    c.player.x = x - 24;
    c.player.y = y;
    const ziel = c.getInteractionTarget();
    if (ziel?.kind !== 'provider') return undefined;
    c.step(DT, frame({ action1Pressed: true }));
    c.takeInteraction();
    return ziel.provider.greeting;
  };

  it('nur mit Verkehr bzw. Option (wie das übrige Leben)', () => {
    expect(new GameCore(welt, {}).begebenheiten).toBeNull();
    expect(new GameCore(welt, { traffic: true }).begebenheiten).not.toBeNull();
    expect(new GameCore(welt, { traffic: true, begebenheiten: false }).begebenheiten).toBeNull();
  });

  it('Lena ansprechen, zur Linde gehen, zurück: erledigt', () => {
    const c = new GameCore(welt, { begebenheiten: true });
    const b = BEGEBENHEITEN[0]!;
    expect(ansprechen(c, b.person.x, b.person.y)).toBe(b.bitte);
    expect(c.begebenheiten!.zustand('minka')).toBe('laeuft');
    c.player.x = b.ziel.x;
    c.player.y = b.ziel.y;
    c.step(DT, NO_INPUT);
    expect(c.begebenheiten!.zustand('minka')).toBe('gefunden');
    expect(ansprechen(c, b.person.x, b.person.y)).toBe(b.dank);
    expect(c.begebenheiten!.zustand('minka')).toBe('erledigt');
    expect(c.begebenheiten!.takeMeldungen().map((m) => m.art)).toEqual(['start', 'ziel', 'erledigt']);
  });
});
