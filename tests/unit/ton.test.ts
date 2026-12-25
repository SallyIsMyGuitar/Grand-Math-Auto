import { describe, expect, it, vi } from 'vitest';
import { GameCore } from '../../src/game/core';
import { emptyProgress, ProgressStore, ZAHLENHEIM_PLACES } from '../../src/progress';
import { BelohnungsSteuerung } from '../../src/belohnung/steuerung';
import { spielVerdrahten } from '../../src/spielverdrahtung';
import { klangFuer, SCHRITTLAENGE, tonAnbinden } from '../../src/ton/anbindung';
import { ALLE_KLAENGE, berechnen } from '../../src/ton/geraeusche';
import { lautheit, SPITZE } from '../../src/ton/geraeusche/werkzeug';
import { Getriebe } from '../../src/ton/motor';
import { raumklang, schauplatz } from '../../src/ton/schauplatz';
import { TON_ARTEN, TON_SCHLUESSEL, TonEinstellungen } from '../../src/ton/einstellungen';
import { EINZELKLAENGE, RANG, SAMMELZEIT_MS, SCHLEIFEN, stufe, type Einzelklang, type KlangName } from '../../src/ton/klaenge';
import { Tonwerk } from '../../src/ton/tonwerk';
import { Ausgabe } from '../../src/ton/ausgabe';
import { Musik } from '../../src/ton/musik';
import * as klang from '../../src/ton/klangerzeuger';
import { mischen } from '../../src/ton/mischpult';
import { PARTITUREN, type Stueck } from '../../src/ton/partituren';
import { akkord, frequenz, lage, linieLesen, rasterTakt, taste } from '../../src/ton/satz';
import { weltSelection } from '../../src/world/maps';

const ablage = (start: Record<string, string> = {}) => {
  const m = new Map(Object.entries(start));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
/** Gespeicherte Wahl „beides an“; die Vorgabe ist aus (TO-5). */
const AN = { [TON_SCHLUESSEL]: '' };
const RUHE = { axisX: 0, axisY: 0, steer: 0, action1Pressed: false, action2Pressed: false, action3Pressed: false, action1Held: false, action2Held: false, action3Held: false, throttleReleaseCount: 0, brakeReleaseCount: 0 };

/** Nachbildung der benötigten Web-Audio-Teile: zählt eingeplante Quellen. */
function falscherKontext() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const zaehler = { quellen: 0 };
  const knoten = () => {
    const k = { connect: (z: unknown) => z, disconnect() {}, start: () => void zaehler.quellen++, stop() {}, gain: param(), frequency: param(), playbackRate: param(), pan: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), buffer: null, loop: false, onended: null, context: { currentTime: 0 } };
    return k;
  };
  const ctx = {
    state: 'suspended', currentTime: 0, sampleRate: 100, destination: {},
    resume: async () => void (ctx.state = 'running'), suspend: async () => void (ctx.state = 'suspended'),
    createGain: knoten, createBufferSource: knoten, createStereoPanner: knoten, createConvolver: knoten, createDynamicsCompressor: knoten,
    createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
  };
  return { ctx: ctx as unknown as AudioContext, zaehler };
}

describe('Toneinstellungen (TO-1)', () => {
  const zustand = (s: ReturnType<typeof ablage>) => TON_ARTEN.map((art) => new TonEinstellungen(s).an(art));
  it('Vorgabe aus (TO-5); die eigene Wahl bleibt je Tonart im Tab erhalten', () => {
    const s = ablage();
    const e = new TonEinstellungen(s);
    const h = vi.fn();
    e.onChange(h);
    expect(zustand(s)).toEqual([false, false]);
    e.setzen('geraeusche', true);
    e.setzen('geraeusche', true);
    expect(h).toHaveBeenCalledTimes(1);
    expect(zustand(s)).toEqual([false, true]);
    e.setzen('musik', true);
    expect(zustand(s)).toEqual([true, true]);
    e.setzen('geraeusche', false);
    expect(zustand(s)).toEqual([true, false]);
  });
  it('vor TO-5 gespeicherte Wahl gilt weiter', () => {
    expect(zustand(ablage({ [TON_SCHLUESSEL]: 'musik:aus' }))).toEqual([false, true]);
    expect(zustand(ablage({ [TON_SCHLUESSEL]: '' }))).toEqual([true, true]);
  });
  it('gesperrter Speicher stört nicht', () => {
    const wirft = () => { throw new Error('gesperrt'); };
    const e = new TonEinstellungen({ getItem: wirft, setItem: wirft });
    expect(e.an('geraeusche')).toBe(false);
    e.setzen('geraeusche', true);
    expect(e.an('geraeusche')).toBe(true);
  });
});

describe('Klänge (TO-4)', () => {
  const schleifen = new Set<string>(SCHLEIFEN);
  const spitze = (x: Float32Array): number => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  it.each(ALLE_KLAENGE)('%s: sauber, nicht übersteuert, ohne Knacken', (name) => {
    const fassungen = berechnen(name);
    for (const kanaele of fassungen) {
      expect(lautheit(kanaele)).toBeGreaterThan(0.015);
      expect(lautheit(kanaele)).toBeLessThan(0.2);
      for (const x of kanaele) {
        const s = spitze(x);
        expect(Number.isFinite(s)).toBe(true);
        expect(s).toBeLessThanOrEqual(SPITZE);
        expect(x.length / klang.RATE).toBeLessThan(schleifen.has(name) ? 15 : 6);
        if (schleifen.has(name)) {
          // Der Sprung an der Naht ist nicht größer als die größten Schritte im Klang selbst.
          let schritt = 0;
          for (let i = 1; i < x.length; i++) schritt = Math.max(schritt, Math.abs(x[i]! - x[i - 1]!));
          expect(Math.abs(x[0]! - x[x.length - 1]!)).toBeLessThanOrEqual(schritt);
        } else {
          expect(Math.abs(x[0]!)).toBeLessThan(0.1 * s);
          expect(Math.abs(x[x.length - 1]!)).toBeLessThan(0.01 * s);
        }
      }
    }
    // Fassungen unterscheiden sich wirklich.
    if (fassungen.length > 1) expect(fassungen[0]![0]!.slice(0, 2000)).not.toEqual(fassungen[1]![0]!.slice(0, 2000));
  });
  it('Schritte bleiben hinter Erfolgsklängen zurück', () => {
    const laut = (n: KlangName): number => lautheit(berechnen(n)[0]!);
    expect(laut('schrittStein') * 3).toBeLessThan(laut('richtig'));
    expect(laut('richtig')).toBeLessThan(laut('geschafft'));
  });
  it('kein Klang für falsche Antworten; nur Meldenswertes klingt', () => {
    expect([...EINZELKLAENGE].some((k) => /falsch|fehler/i.test(k))).toBe(false);
    expect(klangFuer({ kind: 'xp', amount: 10 })).toBeNull();
    expect(klangFuer({ kind: 'gesamtauszeichnung' })).toBe('auszeichnung');
  });
  it('Serien steigen bis zur Oktave und bleiben dann oben', () => {
    expect(stufe(0)).toBe(1);
    expect(stufe(1)).toBeGreaterThan(1);
    expect(stufe(5)).toBeCloseTo(2);
    expect(stufe(20)).toBeCloseTo(2);
  });
});

describe('Tonwerk (TO-1, TO-4)', () => {
  const alle = (empfangen: (name: KlangName, p: AudioBuffer) => void) => {
    for (const k of ALLE_KLAENGE) for (let i = 0; i < 3; i++) empfangen(k, { duration: 1, nr: i } as unknown as AudioBuffer);
    return Promise.resolve();
  };
  const bereit = async (start: Record<string, string> = AN) => {
    const { ctx, zaehler } = falscherKontext();
    const e = new TonEinstellungen(ablage(start));
    const ausgabe = new Ausgabe(e, () => ctx);
    const rechnen = vi.fn(alle);
    const ton = new Tonwerk(e, ausgabe, rechnen);
    ausgabe.freischalten();
    ton.laden();
    await Promise.resolve();
    return { ton, zaehler, rechnen, e };
  };
  it('ohne Bedienung und bei ausgeschaltetem Ton entsteht kein AudioContext, und es wird nichts berechnet', () => {
    const erzeugen = vi.fn(() => falscherKontext().ctx);
    const rechnen = vi.fn(alle);
    const e = new TonEinstellungen(ablage({ [TON_SCHLUESSEL]: 'musik:aus,geraeusche:aus' }));
    const ausgabe = new Ausgabe(e, erzeugen);
    const ton = new Tonwerk(e, ausgabe, rechnen);
    ton.spieleWelt('schrittStein');
    ausgabe.freischalten();
    ton.laden();
    expect(erzeugen).not.toHaveBeenCalled();
    e.setzen('geraeusche', true);
    ausgabe.freischalten();
    ton.laden();
    ton.laden();
    expect(erzeugen).toHaveBeenCalledTimes(1);
    expect(rechnen).toHaveBeenCalledTimes(1);
  });
  it('gleichzeitige Meldungen ergeben einen Klang mit dem höchsten Rang', async () => {
    const { ton, zaehler } = await bereit();
    vi.useFakeTimers();
    for (const k of ['richtig', 'auszeichnung', 'stern'] as const) ton.spiele(k);
    vi.advanceTimersByTime(SAMMELZEIT_MS);
    expect(zaehler.quellen).toBe(1);
    vi.useRealTimers();
  });
  it('Schleifen: ein Schlüssel, eine Quelle; unhörbar heißt beendet', async () => {
    const { ton, zaehler } = await bereit();
    ton.schleife('wind', 'wind', { laut: 0 });
    expect(zaehler.quellen).toBe(0);
    for (let i = 0; i < 5; i++) ton.schleife('wind', 'wind', { laut: 0.5 });
    expect(zaehler.quellen).toBe(1);
    ton.schleife('wind', 'wind', { laut: 0 });
    ton.schleife('wind', 'wind', { laut: 0.5 });
    expect(zaehler.quellen).toBe(2);
  });
  it('höchstens 24 Weltgeräusche zugleich', async () => {
    const { ton, zaehler } = await bereit();
    for (let i = 0; i < 60; i++) ton.spieleWelt('schrittStein');
    expect(zaehler.quellen).toBe(24);
  });
  it('fehlende Tonausgabe lässt das Spiel stumm weiterlaufen', () => {
    const erzeugen = vi.fn(() => { throw new Error('kein Ton'); });
    const e = new TonEinstellungen(ablage(AN));
    const ausgabe = new Ausgabe(e, erzeugen);
    ausgabe.freischalten();
    ausgabe.freischalten();
    const ton = new Tonwerk(e, ausgabe, alle);
    ton.laden();
    ton.schleife('motor:leer', 'traktorLeer', { laut: 1 });
    ton.weltPuls();
    expect(erzeugen).toHaveBeenCalledTimes(1);
  });
  it('Schritte, Türen und Vögel haben keinen Rang und klingen sofort', () => {
    for (const k of ['schrittStein', 'tuer', 'autotuer', 'stoss', 'amsel'] as const) expect(RANG[k]).toBeUndefined();
  });
});

describe('Schauplätze und Motor (TO-4)', () => {
  const platz = (welt: string) => {
    const core = new GameCore(weltSelection(welt)!.load(), { traffic: false });
    return { core, ort: schauplatz(core.map, core.interiors) };
  };
  it('Untergrund: Straße, Markt, Wiese, Feldweg und Ufer', () => {
    const { core, ort } = platz('zahlenheim');
    const spec = core.map.spec!;
    const mitte = (r: { x: number; y: number; w: number; h: number }) => [r.x + r.w / 2, r.y + r.h / 2] as const;
    expect(ort.untergrund(...mitte(spec.plazas!.find((p) => p.id === 'markt')!.rect))).toBe('stein');
    expect(ort.untergrund(...mitte(spec.plazas!.find((p) => p.id === 'fussballplatz')!.rect))).toBe('gras');
    const weg = spec.roads!.find((r) => r.id === 'so-aussichtsweg')!;
    const laengs = (weg.from + weg.to) / 2;
    expect(ort.untergrund(weg.axis === 'h' ? laengs : weg.at, weg.axis === 'h' ? weg.at : laengs)).toBe('kies');
  });
  it.each(['zahlenheim', 'termstadt', 'achsenburg', 'wurzelburg'])('%s: Wasser, Wald, Brunnen und Kirche sind zu hören', (welt) => {
    const { core, ort } = platz(welt);
    const arten = new Set(ort.quellen.map((q) => q.art));
    expect(arten).toContain('brunnen');
    expect(arten).toContain('blaetter');
    expect(arten.has('wellen') || arten.has('fluss')).toBe(true);
    expect(ort.kirchen).toHaveLength(1);
    const kirche = core.interiors.find((i) => /kirche/.test(i.id))!;
    expect(raumklang(kirche).hall).toBeGreaterThan(0.8);
  });
  it('Getriebe: Drehzahl steigt, fällt beim Schalten und endet im Leerlauf', () => {
    const g = new Getriebe(3);
    const verlauf: number[] = [];
    for (let i = 0; i <= 60; i++) verlauf.push(g.schritt(0.05, i / 60, 1).drehzahl);
    const abfaelle = verlauf.filter((d, i) => i > 0 && d < verlauf[i - 1]! - 0.02).length;
    expect(abfaelle).toBeGreaterThanOrEqual(2);
    expect(Math.max(...verlauf)).toBeLessThan(1.5);
    for (let i = 0; i < 60; i++) verlauf.push(g.schritt(0.05, 0, 0).drehzahl);
    expect(verlauf.at(-1)).toBeCloseTo(0.46, 1);
  });
});

describe('Anbindung an das Spiel (TO-1, TO-4)', () => {
  const aufbau = (traffic = false) => {
    const core = new GameCore(weltSelection('zahlenheim')!.load(), { traffic });
    const progress = new ProgressStore(emptyProgress());
    const { missions, spezial } = spielVerdrahten(core, progress);
    const belohnung = new BelohnungsSteuerung(core, progress);
    const gespielt: string[] = [];
    const welt: string[] = [];
    const schleifen = new Map<string, number>();
    const ton = {
      spiele: (k: Einzelklang) => void gespielt.push(k),
      spieleWelt: (k: Einzelklang) => void welt.push(k),
      schleife: (s: string, _k: string, a: { laut?: number }) => void schleifen.set(s, a.laut ?? 1),
      schleifeAus: (s: string) => void schleifen.delete(s),
      weltPuls: vi.fn(), weltStille: vi.fn(), raumklang: vi.fn(),
    };
    const musik = { pausieren: vi.fn(), zuruecknehmen: vi.fn() };
    const loesen = tonAnbinden({ core, missions, progress, spezial, belohnung }, ton, musik, () => 0.5);
    return { core, missions, progress, gespielt, welt, schleifen, ton, musik, loesen };
  };
  it('Schritte folgen der Strecke und dem Untergrund; im Stand ist kein Schritt zu hören', () => {
    const { core, welt } = aufbau();
    const schritte = () => welt.filter((k) => k.startsWith('schritt'));
    for (let i = 0; i < 60; i++) core.step(1 / 60, RUHE);
    expect(schritte()).toEqual([]);
    const x = core.player.x;
    for (let i = 0; i < 60; i++) core.step(1 / 60, { ...RUHE, axisX: 1 });
    expect(schritte()).toEqual(Array(Math.floor((core.player.x - x) / SCHRITTLAENGE)).fill('schrittStein'));
    expect(schritte().length).toBeGreaterThan(0);
  });
  it('Fahren: Tür, Anlasser, dann der Motor; nach dem Aussteigen ist er aus', () => {
    const { core, welt, schleifen } = aufbau();
    const v = core.vehicles.find((f) => f.kind === 'kleinwagen')!;
    core.player.x = v.x;
    core.player.y = v.y;
    core.mode = 'driving';
    core.activeVehicleId = v.id;
    for (let i = 0; i < 90; i++) core.step(1 / 60, RUHE);
    expect(welt.slice(0, 2)).toEqual(['autotuer', 'anlasser']);
    expect(schleifen.get('motor:leer')).toBeGreaterThan(0.5);
    for (let i = 0; i < 20; i++) core.step(1 / 60, { ...RUHE, action2Held: true });
    expect(schleifen.get('motor:last')).toBeGreaterThan(0.5);
    core.mode = 'onFoot';
    core.activeVehicleId = null;
    core.step(1 / 60, RUHE);
    expect(schleifen.has('motor:leer')).toBe(false);
    expect(welt.at(-1)).toBe('autotuer');
  });
  it('Am Marktbrunnen plätschert es und Menschen reden; der Verkehr ist zu hören', () => {
    const { core, schleifen, ton } = aufbau(true);
    let autos = 0;
    for (let i = 0; i < 600; i++) {
      core.step(1 / 60, RUHE);
      if ([...schleifen.keys()].some((k) => k.startsWith('auto:'))) autos++;
    }
    expect(ton.weltPuls).toHaveBeenCalledTimes(600);
    expect(schleifen.get('brunnen')).toBeGreaterThan(0);
    expect(schleifen.get('menge')).toBeGreaterThan(0);
    const auto = core.traffic!.cars[0]!;
    core.player.x = auto.x + 60;
    core.player.y = auto.y + 60;
    for (let i = 0; i < 12; i++) core.step(1 / 60, RUHE);
    expect([...schleifen.keys()].filter((k) => k.endsWith(':leer')).length).toBeGreaterThan(0);
    expect([...schleifen.keys()].filter((k) => k.startsWith('auto:')).length).toBeLessThanOrEqual(6);
  });
  it('Innenraum: Tür, Nachhall, und die Welt draußen verstummt', () => {
    const { core, welt, schleifen, ton } = aufbau(true);
    for (let i = 0; i < 12; i++) core.step(1 / 60, RUHE);
    expect(schleifen.has('wind')).toBe(true);
    core.enterInterior(core.doors.find((d) => d.interiorId === 'innen-kirche')!);
    for (let i = 0; i < 12; i++) core.step(1 / 60, RUHE);
    expect(welt).toContain('tuerSchwer');
    expect(ton.raumklang).toHaveBeenLastCalledWith(0.85);
    expect(schleifen.has('wind')).toBe(false);
    expect([...schleifen.keys()].some((k) => k.startsWith('auto:'))).toBe(false);
    core.leaveInterior();
    core.step(1 / 60, RUHE);
    expect(ton.raumklang).toHaveBeenLastCalledWith(0);
  });
  it('Musik schweigt während der Aufgaben und tritt hinter große Erfolge zurück', () => {
    const { missions, musik, progress } = aufbau();
    expect(missions.accept('frau-bruchmann').ok).toBe(true);
    expect(musik.pausieren).toHaveBeenLastCalledWith(true);
    missions.update({ status: 'idle' });
    expect(musik.pausieren).toHaveBeenLastCalledWith(false);
    expect(musik.zuruecknehmen).not.toHaveBeenCalled();
    progress.discoverPlace(ZAHLENHEIM_PLACES[0]!);
    expect(musik.zuruecknehmen).toHaveBeenCalled();
  });
  it('Fortschritt und Spielmechaniken klingen; nach dem Lösen ist alles still', () => {
    const { core, progress, gespielt, ton, loesen } = aufbau();
    progress.discoverPlace(ZAHLENHEIM_PLACES[0]!);
    core.klang('einsammeln');
    expect(gespielt).toEqual(expect.arrayContaining(['entdeckt', 'einsammeln']));
    loesen();
    const n = gespielt.length;
    progress.discoverPlace(ZAHLENHEIM_PLACES[1]!);
    core.klang('einsammeln');
    expect(gespielt.length).toBe(n);
    expect(ton.weltStille).toHaveBeenCalled();
  });
});

describe('Partituren (TO-3)', () => {
  it.each(Object.keys(PARTITUREN) as Stueck[])('%s: Takte gehen auf, Bass und Melodie passen zum Akkord', (name) => {
    for (const [teil, t] of Object.entries(PARTITUREN[name].teile)) {
      const harmonie = t.harmonie.split(' ').map(akkord);
      for (const raster of [...Object.values(t.akkorde), ...Object.values(t.schlagzeug)]) harmonie.forEach((_, i) => rasterTakt(raster, i));
      for (const [linie, noten] of Object.entries(t.linien)) {
        const takte = linieLesen(noten); // wirft bei falscher Taktlänge
        expect(takte, `${teil} ${linie}`).toHaveLength(harmonie.length);
        takte.forEach((takt, i) => {
          const a = harmonie[i]!;
          const klassen = a.toene.map((x) => (a.grundton + x) % 12);
          const ort = `${teil} ${linie} Takt ${i + 1}`;
          if (/bass/.test(linie) && takt[0]) expect(klassen, ort).toContain(takt[0].taste % 12);
          // Lange Töne reiben sich nicht mit dem Akkord (kein Halbton über einem Akkordton).
          for (const n of takt) if (n.laenge >= 4 && !klassen.includes(n.taste % 12)) expect(klassen, ort).not.toContain((n.taste + 11) % 12);
        });
      }
    }
  });
  it('Schreibweise: Kammerton, Vorzeichen, Fehler', () => {
    expect(frequenz(taste('a4'))).toBe(440);
    expect(taste('bb4')).toBe(70);
    expect(akkord('Cm9')).toEqual({ grundton: 0, toene: [0, 3, 7, 10, 14] });
    expect(() => taste('h4')).toThrow();
    expect(() => akkord('Cxyz')).toThrow();
    expect(() => linieLesen('c4.4 d4.4')).toThrow('8 statt 16');
  });
  it('Akkordlagen bleiben in der Mitte und wechseln mit kleinen Schritten', () => {
    let vorige: number[] | null = null;
    for (const a of ['Dm9', 'G13', 'Cmaj9', 'A7#9']) {
      const l = lage(akkord(a), 62, vorige);
      expect(Math.min(...l)).toBeGreaterThanOrEqual(50);
      expect(Math.max(...l)).toBeLessThanOrEqual(76);
      if (vorige) for (const x of l) expect(Math.min(...vorige.map((v) => Math.abs(v - x)))).toBeLessThanOrEqual(4);
      vorige = l;
    }
  });
});

describe('Klangerzeugung (TO-3)', () => {
  /** Stärkster Grundton im Umkreis von 40 Cent, in Cent Abweichung. */
  const verstimmung = (x: Float32Array, f0: number): number => {
    const ab = Math.round(0.05 * klang.RATE);
    const n = Math.round(0.4 * klang.RATE);
    let beste = -1;
    let ergebnis = 0;
    for (let c = -40; c <= 40; c += 4) {
      const w = (2 * Math.PI * f0 * 2 ** (c / 1200)) / klang.RATE;
      let re = 0;
      let im = 0;
      for (let i = 0; i < n; i++) {
        const h = x[ab + i]! * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
        re += h * Math.cos(w * i);
        im += h * Math.sin(w * i);
      }
      if (re * re + im * im > beste) {
        beste = re * re + im * im;
        ergebnis = c;
      }
    }
    return ergebnis;
  };
  it.each(['epiano', 'klavier', 'vibraphon', 'orgel', 'westerngitarre', 'slapbass', 'kontrabass'] as const)('%s ist gestimmt', (name) => {
    for (const nr of name.endsWith('bass') ? [36, 45] : [55, 67, 79]) {
      const f = frequenz(nr);
      expect(Math.abs(verstimmung(klang[name](f, Math.round(0.6 * klang.RATE), 0.8, 5), f)), `${nr}`).toBeLessThanOrEqual(4);
    }
  });
  it.each(klang.SCHLAGWERK)('%s beginnt und endet ohne Knacken', (art) => {
    const x = klang.schlag(art);
    expect(x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeCloseTo(1);
    expect(Math.abs(x[x.length - 1]!)).toBeLessThan(0.05);
  });
  it.each(Object.keys(PARTITUREN) as Stueck[])('%s: Abmischung ohne Übersteuern, nahtlos, in beiden Kanälen gleich laut', (name) => {
    const p = PARTITUREN[name];
    const { links, rechts } = mischen(p);
    const n = links.length;
    expect(n / klang.RATE).toBeGreaterThan(60);
    expect(n / klang.RATE).toBeLessThan(95);
    let [ql, qr, spitze, sprung] = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      ql += links[i]! ** 2;
      qr += rechts[i]! ** 2;
      spitze = Math.max(spitze, Math.abs(links[i]!), Math.abs(rechts[i]!));
      if (i > 0) sprung = Math.max(sprung, Math.abs(links[i]! - links[i - 1]!));
    }
    expect(Math.sqrt((ql + qr) / 2 / n)).toBeCloseTo(p.pegel, 3);
    expect(spitze).toBeLessThan(0.6);
    expect(Math.abs(10 * Math.log10(ql / qr))).toBeLessThan(1.5);
    // Der Übergang vom Ende zum Anfang ist nicht rauer als das Stück selbst.
    expect(Math.abs(links[0]! - links[n - 1]!)).toBeLessThanOrEqual(sprung);
  }, 30_000);
});

describe('Musik (TO-2)', () => {
  const aufbau = (start: Record<string, string> = AN) => {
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
    rechnen.mockRejectedValueOnce(new Error('kein Worker'));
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
