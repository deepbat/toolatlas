// Homepage layout: the PrintFriendly-shaped page lands on the first screen at
// every size, and the tools index lists the whole catalogue.
import { startServer, chromium, BASE, catalogue, report, assert } from './_harness.mjs';
import { mkdir } from 'node:fs/promises';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
await mkdir('test-artifacts/directory', { recursive: true });
try {
  const tools = await catalogue();

  await test('static HTML carries the hero before JavaScript runs', async () => {
    const html = await (await fetch(BASE + '/')).text();
    assert.ok(html.includes('Print or PDF any web page'), 'hero headline is prerendered');
    assert.ok(html.includes('Clean up a web page'), 'the web-page card is prerendered');
    assert.ok(html.includes('Work with a file'), 'the file card is prerendered');
  });

  for (const [width, height] of [[360, 740], [393, 740], [412, 740], [820, 900], [1280, 720], [1440, 800]]) {
    await test(`hero and entry cards fit ${width}x${height}`, async () => {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(BASE + '/');
      await page.getByRole('heading', { level: 1 }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      assert.ok(!overflow, 'no horizontal overflow');
      assert.ok(await page.getByText('Clean up a web page').first().isVisible(), 'web card visible');
      assert.ok(await page.getByText('Work with a file').first().isVisible(), 'file card visible');
      await page.screenshot({ path: `test-artifacts/directory/home-${width}.png` });
      await page.close();
    });
  }

  await test('the popular grid links real tool pages', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(BASE + '/');
    const hrefs = await page.locator('main a[href*="/tools/"]').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    assert.ok(hrefs.length >= 8, 'the homepage links at least eight tools, got ' + hrefs.length);
    for (const href of [...new Set(hrefs)].slice(0, 8)) {
      const res = await page.goto(BASE + href.slice(href.indexOf('/tools')));
      assert.ok(res && res.ok(), href + ' resolves');
    }
    await page.close();
  });

  await test('the tools index lists every catalogued tool', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(BASE + '/pdf-tools/');
    await page.locator('h1').first().waitFor();
    const hrefs = await page.locator('main a[href*="/tools/"]').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    const unique = new Set(hrefs.map((h) => h.replace(/\/$/, '')));
    for (const tool of tools) assert.ok(unique.has(`/toolatlas/tools/${tool.id}`), tool.id + ' is listed');
    await page.close();
  });

  await test('every collection page resolves and lists its tools', async () => {
    const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
    for (const id of ['convert-optimize', 'from-pdf', 'to-pdf', 'view-edit', 'sign-security', 'print-cards']) {
      const res = await page.goto(`${BASE}/pdf-tools/${id}/`);
      assert.ok(res && res.ok(), id + ' resolves');
      await page.locator('h1').first().waitFor();
      const count = await page.locator('main a[href*="/tools/"]').count();
      assert.ok(count >= 1, id + ' lists at least one tool');
    }
    await page.close();
  });
} finally {
  await browser.close();
  server?.kill();
}
finish();
