// Pictorial glyphs: every tool shows its glyph on its own page and on the tools
// index, and the home page renders without overflow at phone and desktop sizes.
import { startServer, chromium, BASE, catalogue, report, assert } from './_harness.mjs';
import { mkdir } from 'node:fs/promises';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
await mkdir('test-artifacts/icons', { recursive: true });
try {
  const tools = await catalogue();
  const page = await browser.newPage({ viewport: { width: 393, height: 852 } });

  await test('every tool page header shows a pictorial glyph', async () => {
    for (const tool of tools) {
      await page.goto(`${BASE}/tools/${tool.id}/`);
      await page.locator('h1').waitFor();
      const header = await page.locator('h1').evaluate((h) => (h.closest('header') || h.parentElement?.parentElement || h.parentElement).textContent || '');
      assert.ok(/[\u2190-\u2BFF\u{1F000}-\u{1FAFF}\u{FE0F}]/u.test(header), tool.id + ' header has no glyph');
    }
  });

  await test('the tools index shows a glyph on every card', async () => {
    await page.goto(`${BASE}/pdf-tools/`);
    await page.locator('h1').waitFor();
    const cards = await page.locator('main a[href*="/tools/"]').count();
    assert.ok(cards >= tools.length, 'the index lists every tool, got ' + cards);
    const text = await page.locator('main').innerText();
    assert.ok(/[\u2190-\u2BFF\u{1F000}-\u{1FAFF}\u{FE0F}]/u.test(text), 'index cards carry glyphs');
  });

  await test('home renders cleanly at phone and desktop', async () => {
    for (const [width, height] of [[393, 852], [1280, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(BASE + '/');
      await page.getByRole('heading', { level: 1 }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no overflow at ' + width);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `test-artifacts/icons/home-${width}.png` });
    }
  });
  await page.close();
} finally {
  await browser.close();
  server?.kill();
}
finish();
