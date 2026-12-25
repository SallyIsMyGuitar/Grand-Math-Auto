// GB-1/GB-2, T-1: betretbare Gebäude in Zahlenheim (Standardwelt). Hineinlaufen durch die Außentür (ohne Aktionstaste),
// Kamera im Innenraum, Aufgaben-NPC ansprechen, Hinauslaufen durch die Innentür zurück vor dieselbe Tür. Chromium und WebKit.
import { expect, frames, gebaeude, openGame, snap, teleport, test } from '../helpers';

test.describe.configure({ timeout: 120_000 });

test('Bäckerei: hineinlaufen, Frau Krume ansprechen, hinauslaufen', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const { doors, interiors } = await gebaeude(page);
  // 17 Gebäude mit Aufträgen (18 Türen), 16 Gebäude aus GZ-E1 und drei besondere Räume (SM-E1), 19 Häuser aus HB-1.
  expect(doors).toHaveLength(56);
  expect(interiors).toHaveLength(55);
  const door = doors.find((d) => d.interiorId === 'innen-baeckerei')!;
  const room = interiors.find((i) => i.id === 'innen-baeckerei')!;

  const key = { N: 'ArrowUp', S: 'ArrowDown', O: 'ArrowRight', W: 'ArrowLeft' }[door.inward];
  await teleport(page, door.x, door.y);
  await frames(page, 2);
  // T-1: keine Aktionstaste an der Tür, Stehen öffnet nichts
  await expect(page.getByTestId('action1')).not.toContainText('Betreten');
  expect((await snap(page)).interiorId).toBeNull();
  await page.keyboard.down(key);
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBe('innen-baeckerei');
  await page.keyboard.up(key);
  await frames(page, 3);
  const inside = await snap(page);
  // Kamera folgt in den Raum außerhalb der Kartenfläche
  expect(inside.camera.x).toBeGreaterThan(inside.map.width);

  await teleport(page, room.npc.x, room.npc.y + 24);
  await expect(page.getByTestId('action1')).toContainText('Sprechen', { timeout: 15_000 });
  await page.keyboard.press('KeyE');
  await expect(page.getByTestId('dialog')).toBeVisible();
  await expect(page.getByTestId('dialog-title')).toHaveText('Bäckerin Frau Krume');
  // G-F1: Auftrag angeboten (Titel mit Stufe, Annahme sichtbar)
  await expect(page.getByTestId('dialog-offer-title')).toHaveText('Blechkuchen und Brüche – Stufe 1');
  await expect(page.getByTestId('dialog-accept')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('dialog')).toBeHidden();

  // IR-2: Innentür auf derselben Seite wie die Außentür (Bäckerei: Süden)
  expect(room.exitSide).toBe('S');
  await teleport(page, room.exit.x, room.exit.y - 4);
  await frames(page, 2);
  await page.keyboard.down('ArrowDown');
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBeNull();
  await page.keyboard.up('ArrowDown');
  const out = await snap(page);
  // Zurück vor derselben Tür (die gehaltene Pfeiltaste kann die Figur danach noch ein paar Pixel bewegen)
  expect(Math.hypot(out.player.x - door.x, out.player.y - door.y)).toBeLessThan(32);
  await frames(page, 3);
  expect((await snap(page)).camera.x).toBeLessThan(out.map.width);
  expect(errors).toEqual([]);
});

test('IR-2: Eisdiele (Tür im Norden): nach unten hinein, weiter nach unten in den Raum, nach oben hinaus', async ({ page }) => {
  const errors = await openGame(page, '', null);
  const { doors, interiors } = await gebaeude(page);
  const door = doors.find((d) => d.interiorId === 'innen-eisdiele')!;
  const room = interiors.find((i) => i.id === 'innen-eisdiele')!;
  expect(door.inward).toBe('S');
  expect(room.exitSide).toBe('N');
  await teleport(page, door.x, door.y);
  await frames(page, 2);
  await page.keyboard.down('ArrowDown');
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBe('innen-eisdiele');
  const start = (await snap(page)).player;
  // Gehaltene Taste führt in den Raum hinein (nach unten), nicht wieder hinaus
  await frames(page, 20);
  const later = await snap(page);
  expect(later.interiorId).toBe('innen-eisdiele');
  expect(later.player.y).toBeGreaterThan(start.y);
  await page.keyboard.up('ArrowDown');
  await teleport(page, room.exit.x, room.exit.y + 4);
  await frames(page, 2);
  await page.keyboard.down('ArrowUp');
  await expect.poll(async () => (await snap(page)).interiorId, { timeout: 15_000 }).toBeNull();
  await page.keyboard.up('ArrowUp');
  const out = await snap(page);
  expect(Math.hypot(out.player.x - door.x, out.player.y - door.y)).toBeLessThan(32);
  expect(errors).toEqual([]);
});
