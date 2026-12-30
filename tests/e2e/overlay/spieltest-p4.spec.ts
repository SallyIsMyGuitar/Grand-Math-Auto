// P4 (Spieltest Wurzelburg): Strahlensatz-Skizzen ohne Scrollen vollständig; nach der Musterlösung ist die richtige Antwort erkennbar.
import { expect, test } from '@playwright/test';
import { api, openTask, openTestView, ov, taskQuery } from './helpers';
import { pickAll, pickDistinct } from './seeds';

test.use({ viewport: { width: 1180, height: 820 } });

test('Strahlensatz-Skizzen sind bei 1180 × 820 ohne Scrollen vollständig sichtbar', async ({ page }) => {
  const wahl = pickDistinct(pickAll((t) => t.generatorId === 'M09-STR-02' || t.variant === 'strahlensatz', 60, 'p4').filter((p) => p.task.figure !== null), (p) => p.task.variant, 6);
  expect(new Set(wahl.map((p) => p.task.variant)).size).toBe(6);
  await openTestView(page, taskQuery(wahl[0]!.generator, wahl[0]!.level, wahl[0]!.seed));
  await page.evaluate(() => document.fonts.ready);
  const befunde: string[] = [];
  for (const p of wahl) {
    await openTask(page, p.generator, p.level, p.seed);
    await expect(ov(page, 'figure').locator('svg')).toBeVisible();
    const [bild, dock, links] = [(await ov(page, 'figure').boundingBox())!, await ov(page, 'dock').boundingBox(), (await ov(page, 'left').boundingBox())!];
    const unten = Math.min(links.y + links.height, dock?.y ?? Infinity);
    if (bild.y < links.y || bild.y + bild.height > unten + 1) befunde.push(`${p.task.variant} ${p.seed}: ${Math.round(bild.y + bild.height - unten)} px verdeckt`);
  }
  expect(befunde).toEqual([]);
});

test('Abbildungen aller Familien: ganz sichtbar oder bis 14 px Schrift verkleinert; bei Rückmeldung bleibt die Größe', async ({ page }) => {
  test.slow();
  const wahl = pickDistinct(pickAll((t) => t.figure !== null && t.answerType !== 'grid' && t.figure.kind !== 'tabelle', 6, 'p4b'), (p) => `${p.generator} ${p.task.figure!.kind}`, 2);
  await openTestView(page, taskQuery(wahl[0]!.generator, wahl[0]!.level, wahl[0]!.seed));
  await page.evaluate(() => document.fonts.ready);
  const messen = () =>
    ov(page, 'left').evaluate(async (l) => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const svg = l.querySelector<SVGSVGElement>('[data-ov="figure"] svg')!;
      const faktor = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      const schrift = [...svg.querySelectorAll('[font-size]')].map((e) => Number(e.getAttribute('font-size')) * faktor);
      return { verdeckt: l.scrollHeight - l.clientHeight, schrift: schrift.length ? Math.min(...schrift) : null, verkleinert: svg.style.maxWidth !== '', breite: svg.getBoundingClientRect().width };
    });
  const befunde: string[] = [];
  let verkleinert: (typeof wahl)[number] | undefined;
  for (const p of wahl) {
    await openTask(page, p.generator, p.level, p.seed);
    const m = await messen();
    if (m.schrift === null) continue;
    if (m.verkleinert && p.task.answerType === 'number') verkleinert ??= p;
    if (m.verkleinert && m.schrift < 13.95) befunde.push(`${p.generator} ${p.level} ${p.seed}: Schrift ${m.schrift}`);
    if (m.verdeckt > 2 && m.schrift > 14.1) befunde.push(`${p.generator} ${p.level} ${p.seed}: ${m.verdeckt} px verdeckt bei Schrift ${m.schrift}`);
  }
  expect(befunde).toEqual([]);
  await openTask(page, verkleinert!.generator, verkleinert!.level, verkleinert!.seed);
  const vorher = await messen();
  await page.keyboard.type('99999');
  await page.keyboard.press('Enter');
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
  expect((await messen()).breite).toBe(vorher.breite);
});

test('nach der Musterlösung: richtige Antwort und eigene falsche Wahl mit Farbe, Symbol und Text', async ({ page }) => {
  const p = pickDistinct(pickAll((t) => t.variant === 'potenz-einer-klammer', 6, 'p4'), (x) => x.generator)[0]!;
  await openTestView(page, taskQuery(p.generator, p.level, p.seed));
  const [richtig, falsch] = [p.task.expectedChoiceId!, p.task.choices!.find((c) => c.id !== p.task.expectedChoiceId)!.id];
  const option = (id: string) => page.locator(`[data-choice-id="${id}"]`);
  await option(falsch).click();
  await ov(page, 'check').click();
  await expect(ov(page, 'feedback')).toHaveAttribute('data-state', 'incorrect');
  // Vor der Musterlösung verrät nichts die richtige Antwort.
  for (let i = 0; i < 2; i++) {
    await ov(page, 'help-button').click();
    await expect(page.locator('.gma-ov-choice.richtig, .gma-ov-choice.falsch, [data-ov="loesung-text"]')).toHaveCount(0);
  }
  await ov(page, 'help-button').click();
  await expect(ov(page, 'feedback')).toContainText(`Richtig ist Antwort ${richtig}.`);
  await expect(option(richtig)).toHaveClass(/richtig/);
  await expect(option(richtig).locator('.gma-ov-choice-mark')).toHaveText('✔');
  await expect(option(richtig)).toHaveAccessibleName(/^Richtige Antwort:/);
  await expect(option(falsch)).toHaveClass(/falsch/);
  await expect(option(falsch).locator('.gma-ov-choice-mark')).toHaveText('✖');
  await expect(option(falsch)).toHaveAccessibleName(/^Deine Auswahl, nicht richtig:/);
  await expect(page.locator('.gma-ov-choice.richtig')).toHaveCount(1);
  await expect(page.locator('.gma-ov-choice.falsch')).toHaveCount(1);
  const farbe = (id: string) => option(id).evaluate((n) => getComputedStyle(n).borderTopColor);
  expect(await farbe(richtig)).not.toBe(await farbe(falsch));
  expect(await api(page, (a) => a.tasksUnchanged())).toBe(true);
});
