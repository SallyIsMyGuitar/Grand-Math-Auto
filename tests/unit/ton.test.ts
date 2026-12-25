import { describe, expect, it, vi } from 'vitest';
import { GameCore } from '../../src/game/core';
import { emptyProgress, ProgressStore, ZAHLENHEIM_PLACES } from '../../src/progress';
import { BelohnungsSteuerung } from '../../src/belohnung/steuerung';
import { spielVerdrahten } from '../../src/spielverdrahtung';
import { klangFuer, SCHRITTLAENGE, tonAnbinden } from '../../src/ton/anbindung';
import { TON_SCHLUESSEL, TonEinstellungen } from '../../src/ton/einstellungen';
import { KLAENGE, RANG, SAMMELZEIT_MS, type KlangName } from '../../src/ton/klaenge';
import { Tonwerk } from '../../src/ton/tonwerk';
import { Ausgabe } from '../../src/ton/ausgabe';
import { Musik } from '../../src/ton/musik';
import { PARTITUREN, type Stueck } from '../../src/ton/partituren';
import { akkord, frequenz, melodieTakte, setzen } from '../../src/ton/satz';
import { weltSelection } from '../../src/world/maps';

const ablage = (start: Record<string, string> = {}) => {
  const m = new Map(Object.entries(start));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const RUHE = { axisX: 0, axisY: 0, steer: 0, action1Pressed: false, action2Pressed: false, action3Pressed: false, action1Held: false, action2Held: false, action3Held: false, throttleReleaseCount: 0, brakeReleaseCount: 0 };

/** Nachbildung der benötigten Web-Audio-Teile: zählt eingeplante Quellen. */
function falscherKontext() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const zaehler = { quellen: 0 };
  const knoten = () => {
    const k = { connect: (z: unknown) => z, disconnect() {}, start: () => void zaehler.quellen++, stop() {}, gain: param(), frequency: param(), detune: param(), Q: param(), type: '', buffer: null, loop: false, onended: null, context: { currentTime: 0 } };
    return k;
  };
  const ctx = {
    state: 'suspended', currentTime: 0, sampleRate: 100, destination: {},
    resume: async () => void (ctx.state = 'running'), suspend: async () => void (ctx.state = 'suspended'),
    createGain: knoten, createOscillator: knoten, createBiquadFilter: knoten, createBufferSource: knoten,
    createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
  };
  return { ctx: ctx as unknown as AudioContext, zaehler };
}

describe('Toneinstellungen (TO-1)', () => {
  it('Vorgabe an; Ausschalten bleibt im Tab erhalten', () => {
    const s = ablage();
    const e = new TonEinstellungen(s);
    const h = vi.fn();
    e.onChange(h);
    expect(e.an('geraeusche')).toBe(true);
    e.setzen('geraeusche', false);
    e.setzen('geraeusche', false);
    expect(h).toHaveBeenCalledTimes(1);
    expect(s.getItem(TON_SCHLUESSEL)).toBe('geraeusche:aus');
    expect(new TonEinstellungen(s).an('geraeusche')).toBe(false);
  });
  it('gesperrter Speicher stört nicht', () => {
    const wirft = () => { throw new Error('gesperrt'); };
    const e = new TonEinstellungen({ getItem: wirft, setItem: wirft });
    e.setzen('geraeusche', false);
    expect(e.an('geraeusche')).toBe(false);
  });
});

describe('Klänge (TO-1)', () => {
  it.each(Object.keys(KLAENGE) as KlangName[])('%s ist kurz und leise genug', (name) => {
    for (const t of KLAENGE[name]) {
      expect(t.dauer).toBeGreaterThan(0);
      expect(t.ab + t.dauer).toBeLessThanOrEqual(2);
      expect(t.hz).toBeGreaterThan(50);
    }
    // Auch wenn alle Teilklänge zugleich ihre Spitze erreichen, übersteuert nichts.
    const spitze = Math.max(...KLAENGE[name].map((a) => KLAENGE[name].filter((b) => b.ab <= a.ab && b.ab + b.dauer > a.ab).reduce((s, b) => s + b.laut, 0)));
    expect(spitze).toBeLessThanOrEqual(0.6);
  });
  it('kein Klang für falsche Antworten; nur Meldenswertes klingt', () => {
    expect(Object.keys(KLAENGE).some((k) => /falsch|fehler/i.test(k))).toBe(false);
    expect(klangFuer({ kind: 'xp', amount: 10 })).toBeNull();
    expect(klangFuer({ kind: 'gesamtauszeichnung' })).toBe('auszeichnung');
  });
});

describe('Tonwerk (TO-1)', () => {
  it('ohne Bedienung und bei ausgeschaltetem Ton entsteht kein AudioContext', () => {
    const erzeugen = vi.fn(() => falscherKontext().ctx);
    const e = new TonEinstellungen(ablage({ [TON_SCHLUESSEL]: 'musik:aus,geraeusche:aus' }));
    const ausgabe = new Ausgabe(e, erzeugen);
    new Tonwerk(e, ausgabe).spiele('schritt');
    ausgabe.freischalten();
    expect(erzeugen).not.toHaveBeenCalled();
    e.setzen('geraeusche', true);
    ausgabe.freischalten();
    expect(erzeugen).toHaveBeenCalledTimes(1);
  });
  it('gleichzeitige Meldungen ergeben einen Klang mit dem höchsten Rang', async () => {
    vi.useFakeTimers();
    const { ctx, zaehler } = falscherKontext();
    const e = new TonEinstellungen(ablage());
    const ausgabe = new Ausgabe(e, () => ctx);
    const ton = new Tonwerk(e, ausgabe);
    ausgabe.freischalten();
    await Promise.resolve();
    for (const k of ['richtig', 'auszeichnung', 'stern'] as const) ton.spiele(k);
    vi.advanceTimersByTime(SAMMELZEIT_MS);
    expect(zaehler.quellen).toBe(KLAENGE.auszeichnung.length);
    vi.useRealTimers();
  });
  it('fehlende Tonausgabe lässt das Spiel stumm weiterlaufen', () => {
    const erzeugen = vi.fn(() => { throw new Error('kein Ton'); });
    const e = new TonEinstellungen(ablage());
    const ausgabe = new Ausgabe(e, erzeugen);
    ausgabe.freischalten();
    ausgabe.freischalten();
    new Tonwerk(e, ausgabe).fahren('traktor', 50);
    expect(erzeugen).toHaveBeenCalledTimes(1);
  });
  it('Schritte, Türen und Vögel haben keinen Rang und klingen sofort', () => {
    for (const k of ['schritt', 'schrittInnen', 'tuer', 'autotuer', 'stoss', 'vogelA'] as const) expect(RANG[k]).toBeUndefined();
  });
});

describe('Anbindung an das Spiel (TO-1)', () => {
  const aufbau = () => {
    const core = new GameCore(weltSelection('zahlenheim')!.load(), { traffic: false });
    const progress = new ProgressStore(emptyProgress());
    const { missions, spezial } = spielVerdrahten(core, progress);
    const belohnung = new BelohnungsSteuerung(core, progress);
    const gespielt: string[] = [];
    const ton = { spiele: (k: KlangName) => void gespielt.push(k), fahren: vi.fn(), motorAus: vi.fn() };
    const musik = { pausieren: vi.fn() };
    const loesen = tonAnbinden({ core, missions, progress, spezial, belohnung }, ton, musik, () => 0.5);
    return { core, missions, progress, gespielt, ton, musik, loesen };
  };
  it('Schritte folgen der Strecke; im Stand ist es still', () => {
    const { core, gespielt } = aufbau();
    for (let i = 0; i < 60; i++) core.step(1 / 60, RUHE);
    expect(gespielt).toEqual([]);
    const x = core.player.x;
    for (let i = 0; i < 60; i++) core.step(1 / 60, { ...RUHE, axisX: 1 });
    expect(gespielt).toEqual(Array(Math.floor((core.player.x - x) / SCHRITTLAENGE)).fill('schritt'));
    expect(gespielt.length).toBeGreaterThan(0);
  });
  it('Motor läuft nur beim Fahren', () => {
    const { core, gespielt, ton } = aufbau();
    const v = core.vehicles.find((f) => f.kind === 'kleinwagen')!;
    core.player.x = v.x;
    core.player.y = v.y;
    core.mode = 'driving';
    core.activeVehicleId = v.id;
    core.step(1 / 60, RUHE);
    expect(gespielt).toEqual(['autotuer']);
    expect(ton.fahren).toHaveBeenCalledWith('kleinwagen', 0);
  });
  it('Musik schweigt während der Aufgaben', () => {
    const { missions, musik } = aufbau();
    expect(missions.accept('frau-bruchmann').ok).toBe(true);
    expect(musik.pausieren).toHaveBeenLastCalledWith(true);
    missions.update({ status: 'idle' });
    expect(musik.pausieren).toHaveBeenLastCalledWith(false);
  });
  it('Fortschritt klingt; nach dem Lösen ist alles still', () => {
    const { progress, gespielt, ton, loesen } = aufbau();
    const ort = ZAHLENHEIM_PLACES[0]!;
    progress.discoverPlace(ort);
    expect(gespielt).toContain('entdeckt');
    loesen();
    const n = gespielt.length;
    progress.discoverPlace(ZAHLENHEIM_PLACES[1]!);
    expect(gespielt.length).toBe(n);
    expect(ton.motorAus).toHaveBeenCalled();
  });
});

describe('Partituren (TO-2)', () => {
  it.each(Object.keys(PARTITUREN) as Stueck[])('%s: Takte gehen auf, Betontes passt zum Akkord', (name) => {
    const p = PARTITUREN[name];
    for (const muster of [p.bass, p.begleitung, p.schlagzeug]) expect(muster).toHaveLength(p.takt);
    for (const [teil, { akkorde, melodie }] of Object.entries(p.teile)) {
      const takte = melodieTakte(melodie);
      const namen = akkorde.split(' ');
      expect(takte, teil).toHaveLength(namen.length);
      takte.forEach((t, i) => {
        expect(t.reduce((s, x) => s + x.laenge, 0), `${teil} Takt ${i + 1}`).toBe(p.takt);
        // Der erste Ton jedes Takts gehört zum Akkord (auch Septime, None und Sexte sind erlaubt, kein Halbton daneben).
        if (t[0]!.name === '-') return;
        const abstand = (((Math.round(12 * Math.log2(frequenz(t[0]!.name) / frequenz('c4'))) - akkord(namen[i]!)[0]) % 12) + 12) % 12;
        expect([1, 6, 8, 11], `${teil} Takt ${i + 1}`).not.toContain(abstand);
      });
    }
    const satz = setzen(p);
    expect(satz.dauer).toBeGreaterThan(45);
    expect(satz.dauer).toBeLessThan(100);
    expect(Math.max(...satz.toene.map((t) => t.ab + t.dauer))).toBeLessThan(satz.dauer + 1);
    for (const t of satz.toene) expect(t.hz).toBeGreaterThan(50);
  });
  it('Töne: Kammerton, Vorzeichen, unbekannte Namen', () => {
    expect(frequenz('a4')).toBe(440);
    expect(frequenz('bb4')).toBeCloseTo(466.16, 1);
    expect(akkord('F#m')).toEqual([6, 9, 13, 18]);
    expect(() => frequenz('h4')).toThrow();
  });
});

describe('Musik (TO-2)', () => {
  const aufbau = (start: Record<string, string> = {}) => {
    const e = new TonEinstellungen(ablage(start));
    const ausgabe = new Ausgabe(e, () => falscherKontext().ctx);
    const rechnen = vi.fn(async (_: Stueck) => ({ duration: 60 }) as AudioBuffer);
    const musik = new Musik(e, ausgabe, rechnen);
    const bedienen = () => {
      ausgabe.freischalten();
      musik.abgleichen();
    };
    return { e, rechnen, musik, bedienen };
  };
  const ruhe = () => new Promise((r) => setTimeout(r));

  it('spielt erst nach einer Bedienung und wechselt mit der Welt', async () => {
    const { musik, rechnen, bedienen } = aufbau();
    musik.setzen('titel');
    await ruhe();
    expect(rechnen).not.toHaveBeenCalled();
    bedienen();
    await ruhe();
    expect(musik.hoerbar).toBe('titel');
    musik.setzen('termstadt');
    expect(musik.hoerbar).toBeNull(); // bis das neue Stück fertig ist
    await ruhe();
    expect(musik.hoerbar).toBe('termstadt');
  });
  it('schneller Wechsel während der Berechnung: Nur das zuletzt gewählte Stück erklingt', async () => {
    const { musik, rechnen, bedienen } = aufbau();
    musik.setzen('titel');
    bedienen();
    musik.setzen('achsenburg');
    musik.setzen('wurzelburg');
    await ruhe();
    expect(musik.hoerbar).toBe('wurzelburg');
    expect(rechnen.mock.calls.map(([s]) => s)).toEqual(['titel', 'wurzelburg']);
  });
  it('ausgeschaltet wird nichts berechnet; Einschalten holt das Stück nach', async () => {
    const { e, musik, rechnen, bedienen } = aufbau({ [TON_SCHLUESSEL]: 'musik:aus' });
    musik.setzen('titel');
    bedienen();
    await ruhe();
    expect(rechnen).not.toHaveBeenCalled();
    e.setzen('musik', true);
    await ruhe();
    expect(musik.hoerbar).toBe('titel');
    e.setzen('musik', false);
    expect(musik.hoerbar).toBeNull();
  });
  it('schweigt bei Aufgaben und läuft danach ohne neue Berechnung weiter', async () => {
    const { musik, rechnen, bedienen } = aufbau();
    musik.setzen('zahlenheim');
    bedienen();
    await ruhe();
    musik.pausieren(true);
    expect(musik.hoerbar).toBeNull();
    musik.pausieren(false);
    expect(musik.hoerbar).toBe('zahlenheim');
    expect(rechnen).toHaveBeenCalledTimes(1);
  });
  it('scheitert die Berechnung, bleibt es still; der nächste Wechsel versucht es erneut', async () => {
    const { musik, rechnen, bedienen } = aufbau();
    rechnen.mockRejectedValueOnce(new Error('kein OfflineAudioContext'));
    musik.setzen('titel');
    bedienen();
    await ruhe();
    expect(musik.hoerbar).toBeNull();
    expect(rechnen).toHaveBeenCalledTimes(1);
    musik.setzen('titel');
    await ruhe();
    expect(musik.hoerbar).toBe('titel');
  });
});
