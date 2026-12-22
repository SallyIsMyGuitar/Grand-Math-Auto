// Aufgabenoverlay P2.3.2-B: Abbildungen, Tabellen und Raster anhand realer Generatoraufgaben.
import { expect, test, type Page } from '@playwright/test';
import type { MathTask, TaskFigure } from '../../../src/math/types';
import { expectOverlayOpen, openTask, openTestView, ov, taskQuery } from './helpers';
import { pickAll, pickDistinct, type Pick } from './seeds';

// Bei `grid` ist die Abbildung selbst das Eingabegitter (GK-1); das prüft eingaben-gk1.spec.ts.
const withFigure = pickAll((t) => t.figure !== null && t.answerType !== 'grid', 8);
const kindOf = (t: MathTask): TaskFigure['kind'] => (t.figure as TaskFigure).kind;

async function checkFigure(page: Page, p: Pick): Promise<void> {
  const label = `${p.generator} L${p.level} ${p.seed}`;
  await openTask(page, p.generator, p.level, p.seed);
  await expectOverlayOpen(page);
  const fig = ov(page, 'figure');
  await expect(fig, label).toHaveCount(1);
  const figure = p.task.figure as TaskFigure;
  await expect(fig).toHaveAttribute('data-figure-kind', figure.kind);
  await expect(fig).not.toHaveAttribute('data-figure-error', 'true');

  // Nichts überläuft den Container; die Abbildung liegt im sichtbaren Bereich des Overlays.
  const [sw, cw] = await fig.evaluate((n) => [n.scrollWidth, n.clientWidth]);
  expect(sw, `${label}: Abbildung überläuft den Container`).toBeLessThanOrEqual(cw + 1);

  if (figure.kind === 'tabelle') {
    const header = await fig.locator('thead th').allTextContents();
    expect(header, label).toEqual([...figure.spalten]);
    const rows = await fig.locator('tbody tr').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent ?? '')));
    expect(rows, label).toEqual(figure.zeilen.map((r) => [...r]));
    await expect(fig.locator('th[scope="col"]')).toHaveCount(figure.spalten.length);
    return;
  }

  const svg = fig.locator('svg');
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute('role', 'img');
  const meta = await svg.evaluate((node) => {
    const s = node as unknown as SVGSVGElement;
    const vb = s.viewBox.baseVal;
    const r = s.getBoundingClientRect();
    const title = s.querySelector('title')?.textContent ?? '';
    const desc = s.querySelector('desc')?.textContent ?? '';
    const ids = [...document.querySelectorAll('[id]')].map((n) => n.id);
    const external = [...s.querySelectorAll('*')].some((n) =>
      ['href', 'xlink:href', 'src'].some((a) => (n.getAttribute(a) ?? '').length > 0 && !(n.getAttribute(a) ?? '').startsWith('#')),
    );
    // Beschriftungen vollständig innerhalb der Zeichenfläche (nicht abgeschnitten).
    const clipped = [...s.querySelectorAll('text')].filter((t) => {
      const b = (t as SVGTextElement).getBBox();
      return b.x < vb.x - 0.5 || b.y < vb.y - 0.5 || b.x + b.width > vb.x + vb.width + 0.5 || b.y + b.height > vb.y + vb.height + 0.5;
    }).length;
    return {
      ratioView: vb.width / vb.height,
      ratioBox: r.width / r.height,
      width: r.width,
      title,
      desc,
      scripts: s.querySelectorAll('script, foreignObject, image').length,
      external,
      clipped,
      duplicateIds: ids.length - new Set(ids).size,
    };
  });
  expect(meta.title.length, `${label}: Titel`).toBeGreaterThan(0);
  expect(meta.desc.length, `${label}: Beschreibung`).toBeGreaterThan(0);
  expect(meta.scripts, `${label}: Skripte/Fremdobjekte`).toBe(0);
  expect(meta.external, `${label}: externe Ressourcen`).toBe(false);
  expect(meta.clipped, `${label}: abgeschnittene Beschriftungen`).toBe(0);
  expect(meta.duplicateIds, `${label}: doppelte IDs`).toBe(0);
  expect(Math.abs(meta.ratioBox / meta.ratioView - 1), `${label}: verzerrt`).toBeLessThan(0.02);
  expect(meta.width, `${label}: Abbildung zu schmal`).toBeGreaterThan(48);

  if (figure.kind === 'teilflaechen-raster') {
    await expect(svg.locator('rect[data-index]')).toHaveCount(figure.zeilen * figure.spalten);
    const colored = await svg.locator('rect[data-colored="true"]').evaluateAll((rs) => rs.map((r) => Number(r.getAttribute('data-index'))));
    expect(colored, label).toEqual([...figure.gefaerbt]);
  }
}

test.describe('Aufgabenoverlay: Abbildungsarten', () => {
  test('Testauswahl deckt alle zwölf Abbildungsarten ab (vier seit ZW-0, zwei seit GK-1)', () => {
    const kinds = new Set(withFigure.map((p) => kindOf(p.task)));
    expect([...kinds].sort()).toEqual([
      'baumdiagramm', 'diagramm', 'ebene-figur', 'geo-skizze', 'koerper', 'kreisdiagramm', 'prozentstreifen', 'schraegbild', 'tabelle', 'teilflaechen-raster', 'zahlengerade', 'zuordnungsgraph',
    ]);
  });

  test('Teilflächenraster mit unterschiedlichen Dimensionen', async ({ page }) => {
    const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'x'));
    const picks = pickDistinct(
      pickAll((t) => t.figure?.kind === 'teilflaechen-raster', 40),
      (p) => { const f = p.task.figure as { zeilen: number; spalten: number }; return `${f.zeilen}x${f.spalten}`; },
    );
    expect(picks.length).toBeGreaterThanOrEqual(3);
    for (const p of picks) await checkFigure(page, p);
    expect(view.problems).toEqual([]);
  });

  test('Wertetabellen und Zuordnungstabellen (Zeilen- und Spaltenreihenfolge exakt)', async ({ page }) => {
    const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'x'));
    const picks = pickDistinct(
      pickAll((t) => t.figure?.kind === 'tabelle', 12),
      (p) => `${p.generator}/${p.level}/${String(p.task.params['art'])}`,
    );
    expect(picks.length).toBeGreaterThanOrEqual(8);
    expect(picks.some((p) => p.task.figure?.kind === 'tabelle' && p.task.figure.zeilen.some((r) => r.includes('?')))).toBe(true);
    for (const p of picks) await checkFigure(page, p);
    expect(view.problems).toEqual([]);
  });

  for (const kind of ['ebene-figur', 'schraegbild', 'zuordnungsgraph', 'prozentstreifen', 'diagramm', 'kreisdiagramm', 'baumdiagramm', 'geo-skizze', 'zahlengerade', 'koerper'] as const) {
    test(`SVG-Abbildungen (${kind}) aus allen Familien und Stufen`, async ({ page }) => {
      const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'x'));
      const picks = pickDistinct(
        withFigure.filter((p) => kindOf(p.task) === kind),
        (p) => `${p.generator}/${p.level}/${String(p.task.params['art'] ?? p.task.params['aufgabe'] ?? p.task.variant)}`,
        2,
      );
      expect(picks.length).toBeGreaterThan(0);
      for (const p of picks) await checkFigure(page, p);
      expect(view.problems).toEqual([]);
    });
  }

  test('Sonderfälle: Netze, Aussparungen, gesuchte Punkte, maßstäbliche und schematische Streifen', async ({ page }) => {
    const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'x'));
    const special = [
      pickAll((t) => t.figure?.kind === 'ebene-figur' && t.figure.netz !== null, 30)[0],
      pickAll((t) => t.figure?.kind === 'ebene-figur' && t.figure.flaechen.some((f) => f.rolle === 'aussparung'), 30)[0],
      pickAll((t) => t.figure?.kind === 'ebene-figur' && t.figure.raster !== null, 30)[0],
      pickAll((t) => t.figure?.kind === 'ebene-figur' && t.figure.masse.some((m) => m.gesucht), 30)[0],
      pickAll((t) => t.figure?.kind === 'zuordnungsgraph' && t.figure.graphen.some((g) => g.punkte.some((q) => q.gesucht) && g.verbindung !== 'keine'), 30)[0],
      pickAll((t) => t.figure?.kind === 'zuordnungsgraph' && t.figure.graphen.some((g) => g.verbindung === 'keine'), 30)[0],
      pickAll((t) => t.figure?.kind === 'zuordnungsgraph' && t.figure.graphen.length > 1, 30)[0],
      pickAll((t) => t.figure?.kind === 'prozentstreifen' && t.figure.darstellung === 'massstaeblich', 30)[0],
      pickAll((t) => t.figure?.kind === 'prozentstreifen' && t.figure.darstellung === 'schematisch', 30)[0],
    ];
    expect(special.every((p) => p !== undefined), 'alle Sonderfälle gefunden').toBe(true);
    for (const p of special as Pick[]) await checkFigure(page, p);
    // Schematische Streifen sind ausdrücklich gekennzeichnet (Kennzeichnung steht in der Beschriftung des Renderers).
    const schematisch = special[8] as Pick;
    await openTask(page, schematisch.generator, schematisch.level, schematisch.seed);
    await expect(ov(page, 'figure')).toContainText(/schematisch|nicht maßstäblich/i);
    expect(view.problems).toEqual([]);
  });

  for (const vp of [
    { width: 1024, height: 690 },
    { width: 1180, height: 820 },
    { width: 1366, height: 1024 },
  ]) {
    test(`iPad-Querformat ${vp.width}×${vp.height}: Abbildungen vollständig sichtbar und erreichbar`, async ({ page }) => {
      await page.setViewportSize(vp);
      const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'x'));
      const picks = pickDistinct(withFigure, (p) => `${kindOf(p.task)}/${p.generator}`, 1);
      for (const p of picks) {
        await checkFigure(page, p);
        // Der Aufgabenbereich scrollt kontrolliert: das Ende der Abbildung ist erreichbar.
        const left = ov(page, 'left');
        await left.evaluate((n) => { n.scrollTop = n.scrollHeight; });
        const figBox = (await ov(page, 'figure').boundingBox())!;
        const leftBox = (await left.boundingBox())!;
        expect(figBox.x).toBeGreaterThanOrEqual(leftBox.x - 1);
        expect(figBox.x + figBox.width).toBeLessThanOrEqual(leftBox.x + leftBox.width + 1);
        expect(figBox.y + figBox.height, `${p.generator}: Ende der Abbildung nicht erreichbar`).toBeLessThanOrEqual(leftBox.y + leftBox.height + 1);
      }
      expect(view.problems).toEqual([]);
    });
  }

  test('eindeutige SVG-IDs bei wiederholtem Overlaywechsel', async ({ page }) => {
    const view = await openTestView(page, taskQuery('M05-INT-01', 1, 'x'));
    const picks = pickDistinct(withFigure.filter((p) => kindOf(p.task) !== 'tabelle'), (p) => kindOf(p.task), 1);
    for (let round = 0; round < 3; round++) {
      for (const p of picks) await openTask(page, p.generator, p.level, p.seed);
    }
    const dup = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((n) => n.id);
      return ids.length - new Set(ids).size;
    });
    expect(dup).toBe(0);
    await expect(page.locator('svg')).toHaveCount(1);
    expect(view.problems).toEqual([]);
  });
});
