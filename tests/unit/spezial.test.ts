import { describe, expect, it } from 'vitest';
import {
  MissionController,
  SpezialMotor,
  SUCH_RADIUS,
  suchVersatz,
  ZIEL_RADIUS,
  zugangsRezepte,
  evaluateMission,
  type Ortsangabe,
  type SpezialMeldung,
  type Spezialmission,
  type Zielpunkt,
} from '../../src/missions';
import { raumZielpunkt } from '../../src/missions/spezial';
import { getGenerator } from '../../src/math/registry';

const ORTE: Record<string, { x: number; y: number }> = { kiosk: { x: 100, y: 100 }, baeckerei: { x: 600, y: 100 }, park: { x: 600, y: 600 } };
const LEHRKRAFT = { x: 0, y: 0 };
const RAEUME = [{ id: 'innen-test', people: [{ provider: { id: 'npc-test', x: 5000, y: 300 } }], doors: [{ outside: { x: 400, y: 380 } }] }];
const aufloesen = (a: Ortsangabe): Zielpunkt | null =>
  'ort' in a ? (ORTE[a.ort] ?? null) : 'lehrkraft' in a ? LEHRKRAFT : 'npc' in a ? raumZielpunkt(RAEUME, a.npc) : a;

const MISSION: Spezialmission = {
  id: 'test',
  lehrkraft: 'frau-bruchmann',
  titel: 'Testmission',
  einleitung: 'Los geht es.',
  abschluss: 'Geschafft.',
  offered: true,
  schritte: [
    { id: 'l', art: 'liefern', auftrag: 'Hol das Paket am Kiosk.', abholen: { ort: 'kiosk' }, abholName: 'Kiosk', ziel: { ort: 'baeckerei' }, zielName: 'Bäckerei' },
    { id: 's', art: 'suchen', auftrag: 'Such den Schlüssel im Park.', gegenstand: 'Schlüssel', ziel: { ort: 'park' }, zielName: 'Park' },
    { id: 'e', art: 'erkunden', auftrag: 'Schau dir den Kiosk an.', ziel: { ort: 'kiosk' }, zielName: 'Kiosk' },
    { id: 'r', art: 'raetsel', auftrag: 'Löse das Rätsel am Park.', ziel: { ort: 'park' }, zielName: 'Park', aufgaben: { pool: [{ generatorId: 'M06-FRAC-01', generatorLevel: 1 }], anzahl: 2 } },
    { id: 'm', art: 'mathematik', auftrag: 'Geh zurück zu Frau Bruchmann.', ziel: { lehrkraft: true }, zielName: 'Frau Bruchmann', aufgaben: { pool: [{ generatorId: 'M06-FRAC-02', generatorLevel: 1 }], anzahl: 3 } },
  ],
};

function motor(): { m: SpezialMotor; log: SpezialMeldung[] } {
  const m = new SpezialMotor([MISSION, { ...MISSION, id: 'x', lehrkraft: 'herr-ziffer', offered: false }], aufloesen);
  const log: SpezialMeldung[] = [];
  m.onMeldung((e) => log.push(e));
  return { m, log };
}

describe('SpezialMotor (SP-6)', () => {
  it('bietet nur freigegebene Missionen an', () => {
    const { m } = motor();
    expect(m.angebot('frau-bruchmann')?.id).toBe('test');
    expect(m.angebot('herr-ziffer')).toBeNull();
  });

  it('Liefern: erst Abholen, dann Abgeben, jeweils beim Hinkommen', () => {
    const { m, log } = motor();
    expect(m.starten(MISSION)).toBe(true);
    expect(m.starten(MISSION)).toBe(false);
    expect(m.ziele.aktuell).toEqual([expect.objectContaining({ art: 'abholen', x: 100, y: 100 })]);
    m.update(600, 100); // Abgabeort zuerst: zählt nicht
    expect(m.schrittIndex).toBe(0);
    m.update(100 + ZIEL_RADIUS - 1, 100);
    expect(log.at(-1)).toMatchObject({ art: 'abgeholt' });
    expect(m.ziele.aktuell).toEqual([expect.objectContaining({ art: 'abgeben', x: 600, y: 100 })]);
    m.update(600, 100 + ZIEL_RADIUS);
    expect(m.schrittIndex).toBe(1);
  });

  it('Suchen: Suchkreis versetzt, Gegenstand sichtbar, Fund am Gegenstand', () => {
    const { m } = motor();
    m.starten(MISSION);
    m.update(100, 100);
    m.update(600, 100);
    const [z] = m.ziele.aktuell;
    const v = suchVersatz('s');
    expect(z).toMatchObject({ art: 'suchen', radius: SUCH_RADIUS, x: 600 + v.x, y: 600 + v.y });
    expect(Math.hypot(v.x, v.y)).toBeLessThan(SUCH_RADIUS);
    expect(m.gegenstaende).toEqual([{ x: 600, y: 600, name: 'Schlüssel' }]);
    m.update(z!.x, z!.y); // Mitte des Suchkreises genügt nicht
    expect(m.schrittIndex).toBe(1);
    m.update(600, 600);
    expect(m.schrittIndex).toBe(2);
    expect(m.gegenstaende).toEqual([]);
  });

  it('Rätsel und Mathematik: Aufgaben starten beim Hineinkommen, nach Abbruch erst nach erneutem Hineinkommen; Abschluss am Ende', () => {
    const { m, log } = motor();
    m.starten(MISSION);
    for (const [x, y] of [[100, 100], [600, 100], [600, 600], [100, 100]] as const) m.update(x, y);
    expect(m.schrittIndex).toBe(3);
    m.update(600, 600);
    const auftrag = log.at(-1);
    expect(auftrag).toMatchObject({ art: 'aufgaben', providerId: 'spezial:test', definition: { zweck: 'spezial', taskCount: 2, stage: 1, awardsStar: false } });
    // Abbruch: Overlay geschlossen, Welt läuft wieder – kein sofortiger Neustart am selben Platz.
    m.update(600, 600);
    m.update(600, 600);
    expect(log.filter((e) => e.art === 'aufgaben')).toHaveLength(1);
    expect(log.filter((e) => e.art === 'aufgaben_abgebrochen')).toHaveLength(1);
    m.update(300, 300);
    m.update(600, 600);
    expect(log.filter((e) => e.art === 'aufgaben')).toHaveLength(2);
    m.aufgabenErledigt();
    expect(m.schrittIndex).toBe(4);
    m.update(0, 0);
    expect(log.at(-1)).toMatchObject({ art: 'aufgaben', definition: { taskCount: 3 } });
    m.aufgabenErledigt();
    expect(log.at(-1)).toMatchObject({ art: 'abgeschlossen' });
    expect(m.aktiv).toBeNull();
    expect(m.ziele.aktuell).toEqual([]);
  });

  it('Abbruch leert die Ziele und meldet', () => {
    const { m, log } = motor();
    m.starten(MISSION);
    m.abbrechen();
    expect(m.aktiv).toBeNull();
    expect(m.ziele.aktuell).toEqual([]);
    expect(log.at(-1)).toMatchObject({ art: 'abgebrochen' });
  });
});

describe('Innenräume und Zwischendialoge (SM-E1, SM-E4)', () => {
  const RAUM: Spezialmission = {
    ...MISSION,
    id: 'raum',
    schritte: [
      {
        id: 'abholen', art: 'liefern', auftrag: 'Hol das Paket bei der Person ab.', abholen: { npc: 'npc-test' }, abholName: 'Raum', ziel: { ort: 'kiosk' }, zielName: 'Kiosk',
        abholGespraech: { sprecher: 'Person', text: 'Hier, bitte.' }, gespraech: { sprecher: 'Kiosk', text: 'Danke!' },
      },
      { id: 'r', art: 'raetsel', auftrag: 'Rätsel im Raum.', ziel: { npc: 'npc-test' }, zielName: 'Raum', aufgaben: { pool: [{ generatorId: 'M06-FRAC-01', generatorLevel: 1 }], anzahl: 2 }, gespraech: { sprecher: 'Person', text: 'Los geht es.' } },
      { id: 's', art: 'suchen', auftrag: 'Such im Raum.', gegenstand: 'Brief', ziel: { npc: 'npc-test' }, zielName: 'Raum' },
    ],
  };

  it('Ziel bei einer Person im Raum: Marke vor der Außentür, erreicht erst im Raum, Raum als offen gemeldet', () => {
    const m = new SpezialMotor([RAUM], aufloesen);
    m.starten(RAUM);
    expect(m.ziele.aktuell).toEqual([expect.objectContaining({ art: 'abholen', x: 400, y: 380 })]);
    expect(m.zielRaeume).toEqual(['innen-test']);
    expect(m.zielpunkt).toMatchObject({ x: 5000, y: 300, raum: 'innen-test' });
    m.update(400, 380); // vor der Tür: noch nicht abgeholt
    expect(m.offenesGespraech).toBeNull();
    m.update(5000, 300 + ZIEL_RADIUS - 1);
    expect(m.offenesGespraech).toMatchObject({ sprecher: 'Person' });
  });

  it('Zwischendialog hält den Schritt an; erst „Weiter“ holt ab, gibt ab, startet Aufgaben; nach Abbruch kein zweites Gespräch', () => {
    const m = new SpezialMotor([RAUM], aufloesen);
    const log: SpezialMeldung[] = [];
    m.onMeldung((e) => log.push(e));
    m.starten(RAUM);
    m.update(5000, 300);
    expect(log.at(-1)).toMatchObject({ art: 'gespraech', gespraech: { text: 'Hier, bitte.' } });
    m.update(0, 0);
    m.update(5000, 300);
    expect(log.filter((e) => e.art === 'abgeholt')).toHaveLength(0);
    m.gespraechGelesen();
    expect(log.at(-1)).toMatchObject({ art: 'abgeholt' });
    m.update(100, 100);
    expect(log.at(-1)).toMatchObject({ art: 'gespraech', gespraech: { text: 'Danke!' } });
    m.gespraechGelesen();
    expect(m.schrittIndex).toBe(1);
    m.update(5000, 300);
    expect(log.at(-1)).toMatchObject({ art: 'gespraech', gespraech: { text: 'Los geht es.' } });
    m.gespraechGelesen();
    expect(log.at(-1)).toMatchObject({ art: 'aufgaben' });
    // Aufgaben abgebrochen, erneut hineinkommen: kein zweites Gespräch, direkt die Aufgaben.
    m.update(5000, 300);
    m.update(0, 0);
    m.update(5000, 300);
    expect(log.filter((e) => e.art === 'gespraech')).toHaveLength(3);
    expect(log.at(-1)).toMatchObject({ art: 'aufgaben' });
    m.aufgabenErledigt();
    expect(m.gegenstaende).toEqual([{ x: 5020, y: 306, name: 'Brief' }]);
    expect(m.ziele.aktuell).toEqual([expect.objectContaining({ art: 'suchen', x: 400, y: 380, titel: 'Suchen: Brief' })]);
    expect(m.ziele.aktuell[0]!.radius).toBeUndefined();
    expect(m.zielpunkt).toBeNull();
  });
});

describe('Aufgabenschritte und Zugangsrätsel im MissionController', () => {
  it('startPrepared erzeugt die Aufgaben; Zweck bringt keine XP und keinen Stern', () => {
    const { m, log } = motor();
    m.starten(MISSION);
    for (const [x, y] of [[100, 100], [600, 100], [600, 600], [100, 100], [600, 600]] as const) m.update(x, y);
    const e = log.at(-1)!;
    if (e.art !== 'aufgaben') throw new Error('kein Aufgabenschritt');
    const c = new MissionController();
    const r = c.startPrepared(e.providerId, e.definition);
    expect(r.ok).toBe(true);
    if (c.state.status !== 'active') throw new Error('nicht aktiv');
    expect(c.state.mission.zweck).toBe('spezial');
    expect(c.state.mission.tasks).toHaveLength(2);
    const ev = evaluateMission(c.state.mission);
    expect(ev).toMatchObject({ xp: 0, star: false, starAvailable: false });
  });

  it('Zugangsrätsel: feste Größe 3, drei verschiedene freigegebene Familien, ohne Stern', () => {
    for (const r of zugangsRezepte) {
      expect(r).toMatchObject({ fixedSize: 3, stage: 1, zweck: 'zugang', awardsStar: false, distinctGenerators: true, offered: true });
      expect(new Set(r.pool.map((p) => p.generatorId)).size).toBe(3);
      for (const p of r.pool) expect(getGenerator(p.generatorId)).toBeTruthy();
      const c = new MissionController({ recipes: zugangsRezepte });
      const res = c.accept(r.providerId, { size: 10 });
      expect(res.ok).toBe(true);
      if (c.state.status !== 'active') throw new Error('nicht aktiv');
      expect(c.state.mission.tasks).toHaveLength(3);
      expect(new Set(c.state.mission.tasks.map((t) => t.task.generatorId)).size).toBe(3);
    }
  });
});
