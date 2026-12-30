// P2: Begrüßung in den Welten 2 bis 4, Gebäude in Auftragstexten, Meldungen in „Mission geschafft!“.
import { describe, expect, it } from 'vitest';
import { GameCore } from '../../src/game/core';
import { mitGebaeude, nenntGebaeude, SpezialMotor } from '../../src/missions/spezial';
import { completeSpecialMission, discoverPlace, discoverTeacher, emptyProgress, ProgressStore, recordMission, WELT_LISTEN, type ProgressState } from '../../src/progress';
import { ALLE_SPEZIALMISSIONEN, spielVerdrahten } from '../../src/spielverdrahtung';
import { erstesZielErreicht, weltNeu, WILLKOMMEN } from '../../src/tutorial/willkommen';
import { ereignisseTeilen } from '../../src/ui/einblendungen';
import { erfolgDauer, MISSION_ERFOLG_DAUER_MS } from '../../src/ui/missionErfolg';
import { weltSelection } from '../../src/world/maps';
import { WELT_IDS, type WeltId } from '../../src/world/welten';

const kern = (w: WeltId, mia = true): GameCore => new GameCore(weltSelection(w)!.load(), { mia });

describe('Begrüßung und erstes Ziel', () => {
  it('Zahlenheim behält Mia, die übrigen Welten begrüßen; ohne Einführung keines von beiden', () => {
    for (const w of WELT_IDS) {
      const c = kern(w);
      expect([w, !!c.mia, c.begruessung]).toEqual([w, w === 'zahlenheim', w === 'zahlenheim' ? null : w]);
      expect(kern(w, false).begruessung).toBeNull();
    }
  });

  it('höchstens zwei Sätze; das Ziel ist die nächste Lehrkraft am Startpunkt', () => {
    for (const w of WELT_IDS.filter((x) => x !== 'zahlenheim')) {
      const t = WILLKOMMEN[w]!;
      expect(t.text.match(/[.!?](?=\s|$)/g)!.length, w).toBeLessThanOrEqual(2);
      const c = kern(w);
      const s = c.map.data.spawn;
      const naechste = c.providers.filter((p) => p.kind === 'teacher').sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]!;
      expect(naechste.id).toBe(t.lehrkraft);
      expect(naechste.x, `${w}: „links“`).toBeLessThan(s.x - 100);
      expect(t.text).toContain(naechste.displayName);
      expect(t.ziel).toContain(naechste.displayName);
    }
  });

  it('nur bei leerem Fortschritt der Welt; Fortschritt in anderen Welten zählt nicht', () => {
    const leer = emptyProgress();
    const andere = discoverTeacher(leer, 'frau-bruchmann').state;
    const ort = discoverPlace(leer, WELT_LISTEN.wurzelburg.discoveryPlaces[0]!).state;
    const gefunden = discoverTeacher(leer, 'wurzelburg-herr-ziffer').state;
    expect([leer, andere, ort, gefunden].map((s) => weltNeu(s, 'wurzelburg'))).toEqual([true, true, false, false]);
    expect([leer, andere, ort, gefunden].map((s) => erstesZielErreicht(s, 'wurzelburg'))).toEqual([false, false, false, true]);
  });
});

describe('Auftragstext nennt das Gebäude', () => {
  it('erkennt gebeugte Namen und ergänzt sonst den Ort', () => {
    expect(nenntGebaeude('Tüftler Herr Rost in der Alten Werkstatt hilft.', 'Alte Werkstatt')).toBe(true);
    expect(nenntGebaeude('Frag Stadionwartin Frau Anpfiff.', 'Stadion')).toBe(false);
    expect(mitGebaeude('Frag Technikerin Frau Volt nach dem Riemen.', 'Umspannwerk')).toBe('Frag Technikerin Frau Volt nach dem Riemen. Ort: Umspannwerk.');
    expect(mitGebaeude('Geh ins Rathaus.', 'Rathaus')).toBe('Geh ins Rathaus.');
    expect(mitGebaeude('Geh zu Frau Volt.', undefined)).toBe('Geh zu Frau Volt.');
  });

  it('gilt für jeden Schritt aller Missionen und Geschichten, dessen Ziel in einem Gebäude liegt', () => {
    let inGebaeuden = 0;
    for (const w of WELT_IDS) {
      const core = kern(w);
      const { spezial, loesen } = spielVerdrahten(core, new ProgressStore());
      for (const m of ALLE_SPEZIALMISSIONEN.filter((x) => (WELT_LISTEN[w].teachers as readonly string[]).includes(x.lehrkraft))) {
        expect(spezial.starten(m)).toBe(true);
        for (let i = 0; spezial.aktiv && !spezial.imFinale && i < 60; i++) {
          const z = spezial.naviZiel!;
          if (z.raum) {
            const name = core.interiors.find((r) => r.id === z.raum)!.label;
            expect(nenntGebaeude(spezial.aktuellerAuftrag!, name), `${m.id}: ${spezial.aktuellerAuftrag}`).toBe(true);
            inGebaeuden++;
          }
          weiterspielen(spezial, core);
        }
        spezial.abbrechen();
      }
      loesen();
    }
    expect(inGebaeuden).toBeGreaterThan(140);
  }, 30_000);
});

/** Springt zum aktuellen Ziel und erledigt, was dort ansteht, bis der Schritt oder das Ziel wechselt. */
function weiterspielen(sp: SpezialMotor, core: GameCore): void {
  const s = sp.aktiv!.schritte[sp.schrittIndex]!;
  const ziel = sp.zielpunkt ?? sp.gegenstaende[0]!;
  const person = 'npc' in s.ziel && s.art === 'suchen' ? core.interiorProviders.find((p) => 'npc' in s.ziel && p.id === s.ziel.npc)! : ziel;
  sp.update(-9999, -9999);
  sp.update(person.x, person.y);
  while (sp.offenesGespraech) sp.gespraechGelesen();
  sp.aufgabenErledigt();
}

describe('Meldungen in „Mission geschafft!“', () => {
  const nachStern = (xp: number): { state: ProgressState; events: ReturnType<typeof recordMission>['events'] } =>
    recordMission(emptyProgress(), { providerId: 'frau-bruchmann', stage: 1, xp, star: true });

  it('Stern, Freischaltung und Rang eines Auftrags gehören dazu, der Rang einer Entdeckung nicht', () => {
    const auftrag = ereignisseTeilen(nachStern(5000).events);
    expect(auftrag.erfolg.map((e) => e.kind)).toEqual(['star', 'special_unlocked', 'rank']);
    expect(auftrag.rest.map((e) => e.kind)).not.toContain('rank');
    const spezial = ereignisseTeilen(completeSpecialMission({ ...nachStern(10).state, xp: 4990 }, 'frau-bruchmann').events);
    expect(spezial.erfolg.every((e) => e.kind === 'rank')).toBe(true);
    const ort = discoverPlace({ ...emptyProgress(), xp: 95 }, WELT_LISTEN.zahlenheim.specialPlaces[0]!);
    expect(ort.events.map((e) => e.kind)).toContain('rank');
    expect(ereignisseTeilen(ort.events)).toEqual({ erfolg: [], rest: [...ort.events] });
  });

  it('steht mit Zeilen länger, höchstens 8 s', () => {
    expect(erfolgDauer()).toBe(MISSION_ERFOLG_DAUER_MS);
    expect(erfolgDauer([{ text: 'x'.repeat(40) }])).toBe(MISSION_ERFOLG_DAUER_MS + 1200);
    expect(erfolgDauer([{ text: 'x'.repeat(400) }])).toBe(8000);
  });
});
