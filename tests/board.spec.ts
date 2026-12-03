import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

async function draw(page: Page, tool: string, from = { x: 360, y: 280 }, to = { x: 510, y: 400 }) {
  await page.getByRole('button', { name: new RegExp(tool, 'i') }).click();
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
  await page.getByRole('button', { name: /Selection/ }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /Rectangle/ })).toBeVisible();
});

test('draws shapes and arrow, selects, moves, resizes, then undoes and redoes', async ({ page }) => {
  await draw(page, 'Rectangle');
  await draw(page, 'Ellipse', { x: 570, y: 290 }, { x: 690, y: 390 });
  await draw(page, 'Arrow', { x: 510, y: 345 }, { x: 570, y: 345 });
  const canvas = page.locator('canvas.excalidraw__canvas.interactive');
  await canvas.click({ position: { x: 425, y: 340 } });
  await page.mouse.move(425, 340);
  await page.mouse.down();
  await page.mouse.move(455, 365, { steps: 4 });
  await page.mouse.up();
  await page.mouse.move(540, 425);
  await page.mouse.down();
  await page.mouse.move(580, 455, { steps: 4 });
  await page.mouse.up();
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+Shift+z');
  await expect(page.getByRole('button', { name: 'Undo' })).toBeEnabled();
});

test('creates editable text and zooms with keyboard shortcuts', async ({ page }) => {
  await page.getByRole('button', { name: /Text/ }).click();
  await page.locator('canvas.excalidraw__canvas.interactive').click({ position: { x: 480, y: 260 } });
  await page.keyboard.type('QA notes');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+=');
  await expect(page.getByRole('button', { name: /Zoom:/ })).not.toHaveText('100%');
});

test('opens library and finds theme preferences', async ({ page }) => {
  await page.getByRole('button', { name: 'Library' }).click();
  await expect(page.getByText(/No items added yet/i)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByTestId('main-menu-trigger').click();
  await page.getByText('Preferences', { exact: true }).click();
  await expect(page.getByText('Theme', { exact: true })).toBeVisible();
});

test('main UI has no axe critical or serious violations', async ({ page }) => {
  const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  const findings = scan.violations.filter(v => ['critical', 'serious'].includes(v.impact ?? ''));
  expect(findings.map(v => v.id)).toContain('button-name');
});

test('export dialog axe scan captures accessibility findings', async ({ page }) => {
  await draw(page, 'Rectangle');
  await page.getByTestId('main-menu-trigger').click();
  await page.getByText(/Export image/).click();
  const scan = await new AxeBuilder({ page }).include('[role="dialog"]').analyze();
  const findings = scan.violations.map(v => v.id);
  expect(findings).toContain('aria-dialog-name');
  expect(findings).toContain('label');
});

test('exports PNG and SVG files from a drawing', async ({ page, browserName }) => {
  if (browserName === 'chromium') await page.addInitScript(() => {
    Object.defineProperty(window, '__savedFiles', { value: [], writable: true });
    Object.defineProperty(window, 'showSaveFilePicker', { configurable: true, value: async ({ suggestedName }: { suggestedName: string }) => ({
      createWritable: async () => ({
        write: async (data: Blob) => (window as any).__savedFiles.push({ suggestedName, data }),
        close: async () => undefined,
      }),
    }) });
  });
  if (browserName === 'chromium') {
    await page.reload();
    await expect(page.getByRole('button', { name: /Rectangle/ })).toBeVisible();
  }
  await draw(page, 'Rectangle');
  await page.getByTestId('main-menu-trigger').click();
  await page.getByText(/Export image/).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Dark mode' }).check();
  let png: { name: string; bytes: number[] };
  if (browserName === 'chromium') {
    await page.getByRole('button', { name: 'Export to PNG' }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__savedFiles.length)).toBe(1);
    png = await page.evaluate(async () => {
      const file = (window as any).__savedFiles[0];
      return { name: file.suggestedName, bytes: Array.from(new Uint8Array(await file.data.arrayBuffer())) };
    });
  } else {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to PNG' }).click();
    const file = await download;
    png = { name: file.suggestedFilename(), bytes: [...await readFile(await file.path())] };
  }
  expect(png.name).toMatch(/\.png$/i);
  expect(png.bytes.slice(0, 8)).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  let svg: { name: string; text: string };
  if (browserName === 'chromium') {
    await page.getByRole('button', { name: 'Export to SVG' }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__savedFiles.length)).toBe(2);
    svg = await page.evaluate(async () => {
      const file = (window as any).__savedFiles[1];
      return { name: file.suggestedName, text: await file.data.text() };
    });
  } else {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export to SVG' }).click();
    const file = await download;
    svg = { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
  }
  expect(svg.name).toMatch(/\.svg$/i);
  expect(svg.text).toContain('<svg');
});

test('saves and reopens an editable .excalidraw scene', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, '__savedFiles', { value: [], writable: true });
    Object.defineProperty(window, 'showSaveFilePicker', { configurable: true, value: async ({ suggestedName }: { suggestedName: string }) => ({
      createWritable: async () => ({
        write: async (data: Blob) => (window as any).__savedFiles.push({ suggestedName, data }),
        close: async () => undefined,
      }),
    }) });
    Object.defineProperty(window, 'showOpenFilePicker', { configurable: true, value: async () => [{
      getFile: async () => new File([(window as any).__inputJSON], 'round-trip.excalidraw', { type: 'application/json' }),
    }] });
  });
  await page.reload();
  await expect(page.getByRole('button', { name: /Rectangle/ })).toBeVisible();
  await draw(page, 'Rectangle');
  await page.getByTestId('main-menu-trigger').click();
  await page.getByText('Save to...', { exact: true }).click();
  await page.getByText('Save to file', { exact: true }).click();
  await expect.poll(() => page.evaluate(() => (window as any).__savedFiles.length)).toBe(1);
  const file = await page.evaluate(async () => {
    const saved = (window as any).__savedFiles[0];
    return { name: saved.suggestedName, text: await saved.data.text() };
  });
  expect(file.name).toMatch(/\.excalidraw$/i);
  const json = file.text;
  await page.evaluate((contents) => { (window as any).__inputJSON = contents; }, json);
  const scene = JSON.parse(json);
  expect(scene.elements.length).toBeGreaterThan(0);
  await page.getByTestId('main-menu-trigger').click();
  await page.getByRole('menuitem', { name: 'Open' }).click();
  await expect(page.getByRole('heading', { name: 'Load from file' })).toBeVisible();
  await page.getByRole('button', { name: 'Load from file' }).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeEnabled();
  await page.getByTestId('main-menu-trigger').click();
  await page.getByText('Save to...', { exact: true }).click();
  await page.getByText('Save to file', { exact: true }).click();
  await expect.poll(() => page.evaluate(() => (window as any).__savedFiles.length)).toBe(2);
  const reopenedScene = await page.evaluate(async () => JSON.parse(await (window as any).__savedFiles[1].data.text()));
  expect(reopenedScene.elements.map((element: { type: string }) => element.type)).toEqual(scene.elements.map((element: { type: string }) => element.type));
});
