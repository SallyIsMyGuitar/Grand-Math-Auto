// TU-2: Einführung mit Mia – Ablauf (reine Zustandsmaschine), Texte, Merker und Mias Wege auf der echten Karte.
import { afterEach, describe, expect, it } from 'vitest';
import { PLAYER } from '../../src/config';
import { GameCore, NO_INPUT } from '../../src/game/core';
import { Navi } from '../../src/game/navi';
import { naviWelt } from '../../src/game/naviWelt';
import { TUTORIAL_SCHRITTE, buchSchonDa, weiter, type Beobachtung, type TutorialStand } from '../../src/tutorial/ablauf';
import { BUCH_SCHLUESSEL, HINWEISE_SCHLUESSEL, TUTORIAL_SCHLUESSEL, buchErhaltenLesen, buchErhaltenSchreiben, hinweiseLesen, hinweiseSchreiben, merkerLoeschen, standLesen, standSchreiben } from '../../src/tutorial/merker';
import { MIA_ID, MIA_PLATZ, Mia, WARTE_ABSTAND } from '../../src/tutorial/mia';
import { ERSTER_AUFTRAG, ERSTHINWEISE, MIA_TEXTE, MIA_TIPPS, eingabeHinweis } from '../../src/tutorial/texte';
import { circleOverlapsAny } from '../../src/world/collision';
import { resolveMapSelection } from '../../src/world/maps';

const DT = 1 / 60;
const RUHE: Beobachtung = { beiMia: false, bestaetigt: false, auftrag: 'idle', buchOffen: false, menueOffen: false, codeSichtbar: false };
const b = (x: Partial<Beobachtung> = {}): Beobachtung => ({ ...RUHE, ...x });

describe('Ablauf der Einführung', () => {
  it('führt in der vorgesehenen Reihenfolge bis zum Abschied', () => {
    const folge: [Partial<Beobachtung>, TutorialStand][] = [
      [{ beiMia: true }, 'mitgehen'],
      [{ auftrag: 'active' }, 'rechnen'],
      [{ auftrag: 'completed' }, 'geloest'],
      [{}, 'freuen'],
      [{ bestaetigt: true }, 'geschenk'],
      [{ buchOffen: true }, 'buchAnsehen'],
      [{}, 'code'],
      [{ menueOffen: true }, 'code'],
      [{ menueOffen: true, codeSichtbar: true }, 'codeNotieren'],
      [{}, 'abschied'],
      [{ bestaetigt: true }, 'fertig'],
    ];
    let s: TutorialStand = 'ankommen';
    for (const [beob, soll] of folge) {
      s = weiter(s, b(beob));
      expect(s).toBe(soll);
    }
  });

  it('wartet, solange die Handlung aussteht', () => {
    for (const s of ['ankommen', 'mitgehen', 'freuen', 'geschenk', 'code', 'abschied', 'fertig'] as const) expect(weiter(s, b())).toBe(s);
    expect(weiter('rechnen', b({ auftrag: 'active' }))).toBe('rechnen');
    expect(weiter('geloest', b({ auftrag: 'completed' }))).toBe('geloest');
    expect(weiter('buchAnsehen', b({ buchOffen: true }))).toBe('buchAnsehen');
    expect(weiter('codeNotieren', b({ menueOffen: true, codeSichtbar: true }))).toBe('codeNotieren');
  });

  it('kommt nach einem abgebrochenen Auftrag zu Frau Bruchmann zurück und lässt schnelle Kinder vorgehen', () => {
    expect(weiter('rechnen', b())).toBe('mitgehen');
    expect(weiter('ankommen', b({ auftrag: 'active' }))).toBe('rechnen');
  });

  it('das Buch gibt es ab dem Geschenk', () => {
    expect(TUTORIAL_SCHRITTE.filter((s) => !buchSchonDa(s))).toEqual(['ankommen', 'mitgehen', 'rechnen', 'geloest', 'freuen']);
    expect(buchSchonDa('fertig')).toBe(true);
  });
});

describe('Texte', () => {
  it('Mias Sätze passen in die Sprechblase und nennen nur die passende Bedienung', () => {
    for (const [id, t] of Object.entries(MIA_TEXTE)) {
      for (const text of [t.touch, t.tasten]) expect(text.length, id).toBeLessThanOrEqual(190);
      expect(t.tasten, id).not.toMatch(/\btippe\b/i);
      expect(t.touch, id).not.toMatch(/\bdrück|Esc\b|Enter/i);
    }
    for (const t of MIA_TIPPS) expect(t.length).toBeLessThanOrEqual(140);
    for (const h of Object.values(ERSTHINWEISE)) expect(h.touch).not.toMatch(/\b[EWS]:/);
    expect(ERSTER_AUFTRAG.groesse).toBe(3);
  });

  it('die Eingabezeile richtet sich nach dem Aufgabentyp', () => {
    expect(eingabeHinweis('fraction', true)).toContain('Bruchtaste');
    expect(eingabeHinweis('fraction', false)).toContain('3/4');
    expect(eingabeHinweis('single_choice', true)).toContain('richtige Antwort');
    expect(eingabeHinweis('number', true)).toContain('Tastenfeld');
  });
});

describe('Mia auf der Karte Zahlenheim', () => {
  const core = new GameCore(resolveMapSelection('').load(), { mia: true });
  const navi = new Navi(naviWelt(core));
  const lehrkraft = core.providers.find((p) => p.id === 'frau-bruchmann')!;
  const neben = { x: lehrkraft.x + 34, y: lehrkraft.y + 20 };
  const frei = (p: { x: number; y: number }): boolean => !circleOverlapsAny(p.x, p.y, PLAYER.radius, core.map.playerColliders);

  it('gibt es nur auf Anforderung; Stammplatz frei und vom Start aus nah', () => {
    expect(new GameCore(resolveMapSelection('').load(), {}).mia).toBeNull();
    expect(frei(MIA_PLATZ)).toBe(true);
    expect(frei(neben)).toBe(true);
    const d = Math.hypot(core.player.x - MIA_PLATZ.x, core.player.y - MIA_PLATZ.y);
    expect(d).toBeGreaterThan(56);
    expect(d).toBeLessThan(120);
  });

  it('läuft voraus, wartet auf die Spielfigur und kommt ohne Wände neben Frau Bruchmann an', () => {
    const m = new Mia();
    m.gehen(navi.weg(m, neben), true);
    const spieler = { x: core.player.x, y: core.player.y };
    for (let i = 0; i < 600; i++) m.step(DT, spieler);
    expect(m.wartet).toBe(true);
    expect(m.amZiel).toBe(false);
    expect(Math.hypot(m.x - spieler.x, m.y - spieler.y)).toBeLessThan(WARTE_ABSTAND + 4);
    for (let i = 0; i < 1200 && !m.amZiel; i++) {
      const w = Math.atan2(m.y - spieler.y, m.x - spieler.x);
      if (Math.hypot(m.x - spieler.x, m.y - spieler.y) > 30) {
        spieler.x += Math.cos(w) * PLAYER.speed * DT;
        spieler.y += Math.sin(w) * PLAYER.speed * DT;
      }
      m.step(DT, spieler);
      expect(frei(m)).toBe(true);
    }
    expect(m.amZiel).toBe(true);
    expect(Math.hypot(m.x - neben.x, m.y - neben.y)).toBeLessThan(1);
    expect(m.wartet).toBe(false);
  });

  it('wartet, solange die Spielfigur nicht zu Fuß im Freien ist', () => {
    const m = new Mia();
    m.gehen(navi.weg(m, neben), true);
    m.step(DT, null);
    expect(m.wartet).toBe(true);
    expect({ x: m.x, y: m.y }).toEqual({ x: MIA_PLATZ.x, y: MIA_PLATZ.y });
  });

  it('gibt beim Ansprechen reihum Tipps', () => {
    core.player.x = MIA_PLATZ.x + 24;
    core.player.y = MIA_PLATZ.y;
    const saetze: string[] = [];
    for (let i = 0; i < MIA_TIPPS.length + 1; i++) {
      expect(core.getInteractionTarget()).toMatchObject({ kind: 'provider', provider: { id: MIA_ID, kind: 'passant' } });
      core.step(DT, { ...NO_INPUT, action1Pressed: true });
      saetze.push(core.takeInteraction()!.provider.greeting);
    }
    expect(saetze).toEqual([...MIA_TIPPS, MIA_TIPPS[0]]);
  });
});

describe('Merker (sessionStorage)', () => {
  const store = new Map<string, string>();
  const fake = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  (globalThis as { sessionStorage?: unknown }).sessionStorage = fake;
  afterEach(() => store.clear());

  it('liest Schritte und „fertig“, ignoriert Unbekanntes und Schritte aus TU-1', () => {
    expect(standLesen()).toBeNull();
    standSchreiben('geschenk');
    expect(store.get(TUTORIAL_SCHLUESSEL)).toBe('geschenk');
    expect(standLesen()).toBe('geschenk');
    standSchreiben('fertig');
    expect(standLesen()).toBe('fertig');
    store.set(TUTORIAL_SCHLUESSEL, 'laufen');
    expect(standLesen()).toBeNull();
  });

  it('merkt Ersthinweise und das geschenkte Buch; „Neu beginnen“ löscht beides', () => {
    hinweiseSchreiben(['fahrzeug', 'raum']);
    expect(store.get(HINWEISE_SCHLUESSEL)).toBe('fahrzeug,raum');
    expect([...hinweiseLesen()]).toEqual(['fahrzeug', 'raum']);
    expect(buchErhaltenLesen()).toBe(false);
    buchErhaltenSchreiben();
    expect(store.get(BUCH_SCHLUESSEL)).toBe('1');
    expect(buchErhaltenLesen()).toBe(true);
    merkerLoeschen();
    expect(store.size).toBe(0);
  });
});
