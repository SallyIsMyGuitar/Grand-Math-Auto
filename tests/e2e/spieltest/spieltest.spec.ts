// Spieltest über alle vier Welten mit den regulären Missionsinhalten. Start und Umgebungsvariablen: `einstellungen.ts`;
// `npm run test:spieltest` (Vorgabe 30 Minuten). Je Welt ein Worker; Fehler landen im Protokoll und lassen den Lauf am Ende scheitern.
import { expect, test } from '@playwright/test';
import type { MissionSize } from '../../../src/missions/types';
import { MINUTEN, WELTEN } from './einstellungen';
import { Spieler } from './spieler';

for (const welt of WELTEN) {
  test(`Spieltest ${welt}: ${MINUTEN} Minuten`, async ({ context }) => {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => undefined } });
    });
    const s = new Spieler(welt, context, Date.now() + MINUTEN * 60_000);
    s.schreiben();
    try {
      await s.abschnitt('Einstieg', () => s.einstieg());
      for (let runde = 1; !s.abgelaufen && !s.aufgegeben; runde++) {
        if (runde > 1 && !(await s.abschnitt('Neu beginnen', () => s.neuBeginnen()))) continue;
        s.protokoll.runden = runde;
        const groesse: MissionSize = runde % 2 === 1 ? 3 : 5;
        const erste = s.naechsteLehrkraft();
        // Lehrkräfte mit weiterer Geschichte zuerst, damit auch ein kürzerer Lauf Geschichten bis zum Finale spielt.
        const rest = s.lehrkraefte.filter((id) => id !== erste);
        const reihe = [erste, ...rest.filter((id) => s.hatGeschichte(id)), ...rest.filter((id) => !s.hatGeschichte(id))];
        const raetsel = s.offeneRaetsel();
        for (const [i, id] of reihe.entries()) {
          if (s.abgelaufen || s.aufgegeben) break;
          if (i === 0) await s.abschnitt(`${id}: zu Fuß zum ersten Auftrag`, async () => void (await s.ersterWeg()));
          else {
            if (i % 5 === 1) await s.abschnitt(`${id}: Auftrag abbrechen`, () => s.auftragAbbrechen(id));
            await s.abschnitt(`${id}: Auftrag Stufe 1`, () => s.auftrag(id, 1, groesse));
          }
          if (i % 5 === 1) await s.abschnitt(`${id}: Spezialmission abbrechen`, () => s.spezialAbbrechen(id));
          await s.abschnitt(`${id}: Spezialmission`, () => s.spezial(id, false, i === 0));
          await s.abschnitt(`${id}: Geschichte`, () => s.spezial(id, true, false));
          await s.abschnitt(`${id}: Auftrag Stufe 2`, () => s.auftrag(id, 2, groesse));
          await s.abschnitt(`${id}: Auftrag Stufe 3`, () => s.auftrag(id, 3, i % 7 === 3 ? 10 : groesse));
          if (i % 4 === 0) {
            await s.abschnitt('Abenteuerbuch', () => s.buch());
            await s.abschnitt('Spielstand sichern und laden', () => s.speichernUndLaden());
            await s.abschnitt('Weltwechsel', () => s.weltwechsel());
          }
          if (i === 0) for (const l of reihe.slice(1)) await s.abschnitt(`${l}: ansprechen`, () => s.nurAnsprechen(l));
          const r = raetsel[i];
          if (r) await s.abschnitt(`Zugangsrätsel ${r}`, () => s.raetsel(r));
        }
      }
    } finally {
      await s.schliessen();
    }
    expect(s.protokoll.fehler.map((f) => `${f.abschnitt}: ${f.meldung}`)).toEqual([]);
    expect(s.protokoll.konsole).toEqual([]);
  });
}
