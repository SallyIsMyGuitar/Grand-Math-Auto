// Review-Hilfe: schreibt den Gesamtplan (SVG) aus den tatsächlichen Kartendaten, wenn GMA_PLAN_DIR gesetzt ist.
// Ohne Umgebungsvariable wird nur geprüft, dass der Plan erzeugt werden kann (kein Dateizugriff).
import { mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planSvg } from '../../../src/world/analysis/planSvg';
import { loadWorld } from '../../../src/world/loadWorld';
import { buildZahlenheimSpec } from '../../../src/world/maps/zahlenheim';

describe('Zahlenheim: Gesamtplan aus den Kartendaten', () => {
  const map = loadWorld(buildZahlenheimSpec());

  it('erzeugt ein wohlgeformtes SVG mit Beschriftung', () => {
    const svg = planSvg(map, { scale: 0.3, labels: true });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).toContain('Marktplatz');
  });

  const dir = process.env['GMA_PLAN_DIR'];
  it.skipIf(!dir)('schreibt Gesamtplan und Kollisionsplan nach GMA_PLAN_DIR', () => {
    mkdirSync(dir!, { recursive: true });
    writeFileSync(`${dir}/zahlenheim-plan.svg`, planSvg(map, { scale: 0.33, labels: true }));
    writeFileSync(`${dir}/zahlenheim-kollision.svg`, planSvg(map, { scale: 0.33, labels: false, colliders: true }));
  });
});
