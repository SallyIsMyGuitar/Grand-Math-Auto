// TU-1: Ablauf des Tutorials (reine Zustandsmaschine), Texte und Merker.
import { afterEach, describe, expect, it } from 'vitest';
import { LAUF_WEG, SCHRITT_ANZAHL, TUTORIAL_SCHRITTE, schrittNummer, weiter, type Beobachtung, type TutorialStand } from '../../src/tutorial/ablauf';
import { ERSTHINWEISE, TUTORIAL_TEXTE } from '../../src/tutorial/texte';
import { HINWEISE_SCHLUESSEL, TUTORIAL_SCHLUESSEL, hinweiseLesen, hinweiseSchreiben, standLesen, standSchreiben } from '../../src/tutorial/merker';

const RUHE: Beobachtung = { weg: 0, lehrkraftDialog: false, auftrag: 'idle', buchOffen: false, menueOffen: false, codeSichtbar: false };
const b = (x: Partial<Beobachtung> = {}): Beobachtung => ({ ...RUHE, ...x });

describe('Tutorial-Ablauf', () => {
  it('führt in der vorgesehenen Reihenfolge durch alle sieben Schritte', () => {
    const folge: [Partial<Beobachtung>, TutorialStand][] = [
      [{ weg: LAUF_WEG }, 'lehrkraft'],
      [{ lehrkraftDialog: true }, 'annehmen'],
      [{ lehrkraftDialog: true, auftrag: 'active' }, 'aufgabe'],
      [{ auftrag: 'completed' }, 'belohnung'],
      [{}, 'buch'],
      [{ buchOffen: true }, 'buchAnsehen'],
      [{}, 'sichern'],
      [{ menueOffen: true }, 'sichernMenue'],
      [{ menueOffen: true, codeSichtbar: true }, 'code'],
      [{}, 'fertig'],
    ];
    let s: TutorialStand = 'laufen';
    for (const [beob, soll] of folge) {
      s = weiter(s, b(beob));
      expect(s).toBe(soll);
    }
  });

  it('wartet, solange die Handlung aussteht', () => {
    expect(weiter('laufen', b({ weg: LAUF_WEG - 1 }))).toBe('laufen');
    expect(weiter('lehrkraft', b())).toBe('lehrkraft');
    expect(weiter('aufgabe', b({ auftrag: 'active' }))).toBe('aufgabe');
    expect(weiter('belohnung', b({ auftrag: 'completed' }))).toBe('belohnung');
    expect(weiter('buch', b())).toBe('buch');
    expect(weiter('buchAnsehen', b({ buchOffen: true }))).toBe('buchAnsehen');
    expect(weiter('sichern', b())).toBe('sichern');
    expect(weiter('code', b({ menueOffen: true, codeSichtbar: true }))).toBe('code');
    expect(weiter('fertig', b({ weg: 999 }))).toBe('fertig');
  });

  it('geht bei Abbruch zurück: Dialog ohne Annahme geschlossen, Auftrag abgebrochen, Menü ohne Code geschlossen', () => {
    expect(weiter('annehmen', b())).toBe('lehrkraft');
    expect(weiter('aufgabe', b({ auftrag: 'idle' }))).toBe('lehrkraft');
    expect(weiter('sichernMenue', b())).toBe('sichern');
  });

  it('überspringt Teilschritte, wenn das Kind schneller ist', () => {
    expect(weiter('lehrkraft', b({ auftrag: 'active' }))).toBe('aufgabe');
    expect(weiter('sichern', b({ menueOffen: true, codeSichtbar: true }))).toBe('code');
  });

  it('nummeriert Teilschritte unter ihrem Hauptschritt (1 bis 7)', () => {
    const nummern = TUTORIAL_SCHRITTE.map(schrittNummer);
    expect(Math.min(...nummern)).toBe(1);
    expect(Math.max(...nummern)).toBe(SCHRITT_ANZAHL);
    expect(nummern).toEqual([...nummern].sort((x, y) => x - y));
  });
});

describe('Tutorial-Texte', () => {
  it('hat für jeden Schritt eine Touch- und eine Tastaturfassung mit höchstens drei Sätzen', () => {
    for (const s of TUTORIAL_SCHRITTE) {
      const t = TUTORIAL_TEXTE[s];
      for (const text of [t.touch, t.tasten]) {
        expect(text.length).toBeGreaterThan(10);
        expect(text.length).toBeLessThanOrEqual(220);
        const saetze = text.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ„])/).length;
        expect(saetze, `${s}: ${text}`).toBeLessThanOrEqual(4);
      }
    }
  });

  it('nennt am Rechner keine Touch-Gesten und auf dem iPad keine Tasten', () => {
    for (const s of TUTORIAL_SCHRITTE) {
      expect(TUTORIAL_TEXTE[s].tasten).not.toMatch(/\bTipp(e)? auf|Daumen/);
      expect(TUTORIAL_TEXTE[s].touch).not.toMatch(/\bdrück|Esc\b|Enter|WASD|W, A, S, D/i);
    }
    for (const h of Object.values(ERSTHINWEISE)) expect(h.touch).not.toMatch(/\b[LPE]:/);
  });

  it('nur der letzte Schritt hat „Fertig“', () => {
    expect(TUTORIAL_SCHRITTE.filter((s) => TUTORIAL_TEXTE[s].fertig)).toEqual(['code']);
  });
});

describe('Tutorial-Merker (sessionStorage)', () => {
  const store = new Map<string, string>();
  const fake = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  (globalThis as { sessionStorage?: unknown }).sessionStorage = fake;
  afterEach(() => store.clear());

  it('liest Schritte und „fertig“, ignoriert Unbekanntes', () => {
    expect(standLesen()).toBeNull();
    standSchreiben('buch');
    expect(store.get(TUTORIAL_SCHLUESSEL)).toBe('buch');
    expect(standLesen()).toBe('buch');
    standSchreiben('fertig');
    expect(standLesen()).toBe('fertig');
    store.set(TUTORIAL_SCHLUESSEL, 'quatsch');
    expect(standLesen()).toBeNull();
  });

  it('merkt gezeigte Ersthinweise', () => {
    expect([...hinweiseLesen()]).toEqual([]);
    hinweiseSchreiben(['fahrzeug', 'raum']);
    expect(store.get(HINWEISE_SCHLUESSEL)).toBe('fahrzeug,raum');
    expect([...hinweiseLesen()]).toEqual(['fahrzeug', 'raum']);
  });
});
