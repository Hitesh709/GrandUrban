import { test, expect } from '@playwright/test';

test('Idle Planet action, level-up, keyboard input, and restart work without runtime errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('http://127.0.0.1:4173/games/idle-planet.html');
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#level')).toHaveText('1');
  await expect(page.locator('#goal')).toHaveText('10');

  await page.locator('#act').click();
  await expect(page.locator('#score')).toHaveText('1');

  for (let i = 0; i < 9; i++) await page.locator('#act').click();
  await expect(page.locator('#score')).toHaveText('10');
  await expect(page.locator('#level')).toHaveText('2');
  await expect(page.locator('#goal')).toHaveText('20');

  await page.keyboard.press('Space');
  await expect(page.locator('#score')).toHaveText('11');

  await page.locator('#reset').click();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#level')).toHaveText('1');
  await expect(page.locator('#goal')).toHaveText('10');
  expect(errors).toEqual([]);
});
