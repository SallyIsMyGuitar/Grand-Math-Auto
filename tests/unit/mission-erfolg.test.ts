// EA-1: Hochzählen der XP in der Erfolgsanimation.
import { describe, expect, it } from 'vitest';
import { gezaehlteXp, MISSION_ERFOLG_DAUER_MS } from '../../src/ui/missionErfolg';

describe('Erfolgsanimation: XP hochzählen', () => {
  it('startet bei 0, wächst ohne Rückschritt und erreicht genau den vollen Wert vor dem Ende der Animation', () => {
    expect(gezaehlteXp(30, 0)).toBe(0);
    let vorher = 0;
    for (let ms = 0; ms <= MISSION_ERFOLG_DAUER_MS; ms += 16) {
      const xp = gezaehlteXp(30, ms);
      expect(xp).toBeGreaterThanOrEqual(vorher);
      vorher = xp;
    }
    expect(vorher).toBe(30);
    expect(gezaehlteXp(30, MISSION_ERFOLG_DAUER_MS / 2)).toBe(30);
  });
});
