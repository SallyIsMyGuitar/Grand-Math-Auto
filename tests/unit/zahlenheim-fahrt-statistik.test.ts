// Abnahmenachweis ZH-R12: Fahrtstatistik berücksichtigt Vorprobe, Nachprobe und Endprobe konsistent, auch wenn die Zeitschleife
// unmittelbar nach der Bildaufnahme endet.
import { describe, expect, it } from 'vitest';
// @ts-expect-error – reines .mjs-Skript ohne Typdeklaration
import { auswerten, endprobe, messeFahrt } from '../../scripts/lib/fahrt-statistik.mjs';

interface Pose { simSteps: number; mode: string; x: number; y: number; heading: number; speed: number }
const pose = (simSteps: number, x: number, speed: number): Pose => ({ simSteps, mode: 'driving', x, y: 2064, heading: 0, speed });

/** Künstlicher Ablauf mit steuerbarer Uhr; `shotMs` ist die Dauer der Bildaufnahme (Last). */
function szenario(folge: Pose[], shotMs: number) {
  let clock = 0;
  let i = 0;
  let shots = 0;
  return {
    deps: {
      snap: async () => folge[Math.min(i++, folge.length - 1)],
      sleep: async (ms: number) => void (clock += ms),
      now: () => clock,
      screenshot: async () => void (clock += shotMs, shots++),
      startPose: { x: 3400, y: 2064 },
    },
    shots: () => shots,
  };
}

describe('Fahrtstatistik (ZH-R12)', () => {
  it('Zeitschleife endet direkt nach der Aufnahme: Nachprobe (260 px/s) und Endposition fließen ein', async () => {
    // Vorprobe 160 px/s bei x = 3449; die Aufnahme dauert so lange, dass die Schleife (6000 ms) endet; Nachprobe 260 px/s bei x = 3649.
    const s = szenario([pose(10, 3420, 60), pose(20, 3449, 160), pose(30, 3649, 260), pose(40, 3649, 260)], 7000);
    const run = await messeFahrt(s.deps);
    expect(s.shots()).toBe(1);
    const art = run.proben.map((p: { art: string }) => p.art);
    expect(art).toContain('vor-aufnahme');
    expect(art).toContain('nach-aufnahme');
    endprobe(run, pose(40, 3649, 260), () => 7500);
    const st = auswerten(s.deps.startPose, run.proben);
    // Höchstgeschwindigkeit ≥ jede erfasste Einzelgeschwindigkeit
    expect(st.hoechstgeschwindigkeitPxProS).toBe(260);
    for (const p of run.proben) expect(st.hoechstgeschwindigkeitPxProS).toBeGreaterThanOrEqual(p.speed);
    // Strecke: bis zur Endposition (3649 − 3400 = 249 px), nicht nur bis zur Vorprobe (65 px)
    expect(st.zurueckgelegtPx).toBe(249);
    expect(st.luftlinieStartEndePx).toBe(249);
    expect(run.aufnahme).toMatchObject({ speed: 160, speedNachAufnahme: 260, xNachAufnahme: 3649 });
  });

  it('keine Doppelzählung: identischer Simulationsschritt und identische Position ergeben eine einzige Probe', async () => {
    const s = szenario([pose(20, 3449, 160), pose(30, 3649, 260)], 7000);
    const run = await messeFahrt(s.deps);
    const vorher = run.proben.length;
    endprobe(run, pose(30, 3649, 260), () => 7100); // Endprobe = Nachprobe
    expect(run.proben).toHaveLength(vorher);
    expect(new Set(run.proben.map((p: { simSteps: number }) => p.simSteps)).size).toBe(run.proben.length);
    const st = auswerten(s.deps.startPose, run.proben);
    expect(st.zurueckgelegtPx).toBe(249);
  });

  it('normaler Ablauf ohne lange Aufnahme: Endprobe nach der Schleife erweitert Weg und Höchstwert', async () => {
    const folge = [pose(5, 3410, 40), pose(10, 3430, 100), pose(15, 3460, 160), pose(20, 3500, 207), pose(25, 3600, 240), pose(30, 4600, 260)];
    const s = szenario(folge, 50);
    const run = await messeFahrt(s.deps);
    endprobe(run, pose(35, 4650, 255), () => 9000);
    const st = auswerten(s.deps.startPose, run.proben);
    expect(st.hoechstgeschwindigkeitPxProS).toBe(260);
    expect(st.zurueckgelegtPx).toBe(1250);
    expect(run.proben.at(-1)).toMatchObject({ art: 'ende', x: 4650 });
  });

  it('Negativkontrolle: eine Statistik ohne Nachprobe unterschlüge Geschwindigkeit und Weg (frühere Auswertung)', async () => {
    const s = szenario([pose(20, 3449, 160), pose(30, 3649, 260)], 7000);
    const run = await messeFahrt(s.deps);
    const ohneNach = run.proben.filter((p: { art: string }) => !p.art.includes('nach-aufnahme'));
    const alt = auswerten(s.deps.startPose, ohneNach);
    const voll = auswerten(s.deps.startPose, run.proben);
    expect(alt.hoechstgeschwindigkeitPxProS).toBe(160);
    expect(alt.zurueckgelegtPx).toBe(49);
    expect(voll.hoechstgeschwindigkeitPxProS).toBe(260);
    expect(voll.zurueckgelegtPx).toBe(249);
  });
});
