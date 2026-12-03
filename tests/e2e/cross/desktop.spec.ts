// Nur Desktop-Projekte (ohne Touch-Emulation).
import { expect, openGame, test } from '../helpers';

test('Joystick ist ohne Touchgerät ausgeblendet', async ({ page }) => {
  await openGame(page);
  await expect(page.getByTestId('joystick')).toBeHidden();
});
