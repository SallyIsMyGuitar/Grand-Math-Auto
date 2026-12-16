// GB-1/GB-2: betretbare Gebäude in Zahlenheim (Standardwelt). Betreten an der Außentür, Kamera im Innenraum,
// Aufgaben-NPC ansprechen (Charakterdialog ohne Angebot, solange die Aufträge nicht freigeschaltet sind), Verlassen an
// derselben Tür. Chromium und WebKit.
import { expect, frames, gebaeude, openGame, snap, teleport, test } from '../helpers';

test.describe.configure({ timeout: 120_000 });

test('Bäckerei: betreten, Frau Krume ansprechen, verlassen', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const { doors, interiors } = await gebaeude(page);
  expect(doors).toHaveLength(18);
  expect(interiors).toHaveLength(17);
  const door = doors.find((d) => d.interiorId === 'innen-baeckerei')!;
  const room = interiors.find((i) => i.id === 'innen-baeckerei')!;

  await teleport(page, door.x, door.y);
  await expect(page.getByTestId('action1')).toContainText('Betreten', { timeout: 15_000 });
  await page.keyboard.press('KeyL');
  await expect.poll(async () => (await snap(page)).interiorId).toBe('innen-baeckerei');
  await frames(page, 3);
  const inside = await snap(page);
  // Kamera folgt in den Raum außerhalb der Kartenfläche
  expect(inside.camera.x).toBeGreaterThan(inside.map.width);

  await teleport(page, room.npc.x, room.npc.y + 24);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.keyboard.press('KeyL');
  await expect(page.getByTestId('dialog')).toBeVisible();
  await expect(page.getByTestId('dialog-title')).toHaveText('Bäckerin Frau Krume');
  // G-F1: Auftrag angeboten (Titel mit Stufe, Annahme sichtbar)
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Blechkuchen und Brüche – Stufe 1');
  await expect(page.getByTestId('dialog-accept')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('dialog')).toBeHidden();

  await teleport(page, room.exit.x, room.exit.y - 4);
  await expect(page.getByTestId('action1')).toContainText('Verlassen', { timeout: 15_000 });
  await page.keyboard.press('KeyL');
  await expect.poll(async () => (await snap(page)).interiorId).toBeNull();
  const out = await snap(page);
  expect(out.player.x).toBeCloseTo(door.x, 5);
  expect(out.player.y).toBeCloseTo(door.y, 5);
  await frames(page, 3);
  expect((await snap(page)).camera.x).toBeLessThan(out.map.width);
  expect(errors).toEqual([]);
});
