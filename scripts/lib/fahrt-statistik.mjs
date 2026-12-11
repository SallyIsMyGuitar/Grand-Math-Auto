/**
 * Messablauf und Statistik der Fahrtaufnahme in Zahlenheim (Review-Hilfe, kein Bestandteil von CI oder Build; ZH-R12).
 *
 * Alle Kennzahlen werden ausschließlich aus EINER Probenliste berechnet. Jede Probe (Vorprobe in der Zeitschleife, Nachprobe
 * unmittelbar nach der Bildaufnahme, Endprobe nach dem Loslassen der Gastaste) wird über `nimm` eingetragen; Doppelzählungen
 * (gleicher Simulationsschritt und gleiche Position) werden vermieden. Die Zeitschleife darf unmittelbar nach der Aufnahme
 * enden, ohne dass ein Messpunkt unterschlagen wird.
 */

/** Statistik über alle Proben: Höchstgeschwindigkeit und zurückgelegter Weg (Polygonzug Start → Proben in Reihenfolge). */
export function auswerten(startPose, proben) {
  let hoechst = 0;
  let weg = 0;
  let prev = startPose;
  for (const p of proben) {
    hoechst = Math.max(hoechst, p.speed);
    weg += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  const last = proben.at(-1) ?? startPose;
  return {
    hoechstgeschwindigkeitPxProS: Math.round(hoechst),
    zurueckgelegtPx: Math.round(weg),
    luftlinieStartEndePx: Math.round(Math.hypot(last.x - startPose.x, last.y - startPose.y)),
  };
}

/**
 * Fährt die Messung ab. Abhängigkeiten werden übergeben (testbar ohne Browser):
 * - `snap()` → `{ simSteps, mode, x, y, heading, speed }` des Fahrzeugs,
 * - `sleep(ms)`, `now()` (ms), `screenshot()` (kann beliebig lange dauern).
 */
export async function messeFahrt({ snap, sleep, now, screenshot, startPose, maxMs = 6000, stopX = 4500, aufnahmeAb = 150, intervalMs = 120 }) {
  const proben = [];
  const t0 = now();
  const nimm = (s, art) => {
    const last = proben.at(-1);
    if (last && last.simSteps === s.simSteps && Math.round(last.x) === Math.round(s.x) && Math.round(last.y) === Math.round(s.y)) {
      if (!last.art.includes(art)) last.art = `${last.art}+${art}`;
      return last;
    }
    const p = { art, tMs: now() - t0, simSteps: s.simSteps, mode: s.mode, x: Math.round(s.x), y: Math.round(s.y), heading: +s.heading.toFixed(2), speed: Math.round(s.speed) };
    proben.push(p);
    return p;
  };
  let aufnahme = null;
  while (now() - t0 < maxMs) {
    if (proben.length && proben.at(-1).x > stopX) break;
    await sleep(intervalMs);
    const s = await snap();
    const vor = nimm(s, 'schleife');
    if (!aufnahme && s.mode === 'driving' && s.speed >= aufnahmeAb) {
      vor.art = 'vor-aufnahme';
      aufnahme = { speed: Math.round(s.speed), x: Math.round(s.x), y: Math.round(s.y), simSteps: s.simSteps };
      await screenshot();
      // Nachprobe: das Fahrzeug bewegt sich während der Aufnahme weiter; auch wenn die Zeitschleife danach endet, fließt sie ein.
      const nach = await snap();
      const p = nimm(nach, 'nach-aufnahme');
      aufnahme.speedNachAufnahme = p.speed;
      aufnahme.xNachAufnahme = p.x;
      aufnahme.yNachAufnahme = p.y;
    }
  }
  return { proben, aufnahme, t0 };
}

/** Endprobe nach dem Loslassen der Gastaste; fließt wie jede andere Probe in die Statistik ein. */
export function endprobe(ergebnis, s, now) {
  const { proben, t0 } = ergebnis;
  const last = proben.at(-1);
  if (last && last.simSteps === s.simSteps) return last;
  const p = { art: 'ende', tMs: now() - t0, simSteps: s.simSteps, mode: s.mode, x: Math.round(s.x), y: Math.round(s.y), heading: +s.heading.toFixed(2), speed: Math.round(s.speed) };
  proben.push(p);
  return p;
}
