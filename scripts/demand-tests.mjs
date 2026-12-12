// Every catalogued tool loads on a phone, has a heading, fits the viewport and
// carries a prerendered SEO shell.
import { startServer, chromium, BASE, catalogue, report, assert } from './_harness.mjs';
import { mkdir } from 'node:fs/promises';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
await mkdir('test-artifacts/demand', { recursive: true });
try {
  const tools = await catalogue();
  const page = await browser.newPage({ viewport: { width: 393, height: 852 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await test('every tool page loads on a phone without overflow', async () => {
    for (const tool of tools) {
      await page.goto(`${BASE}/tools/${tool.id}/`);
      await page.locator('h1').first().waitFor();
      const heading = (await page.locator('h1').first().innerText()).trim();
      assert.ok(heading.length > 0, tool.id + ' has an empty heading');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tool.id + ' overflows at 393px');
    }
  });

  await test('tool pages render the PrintFriendly sections', async () => {
    for (const id of ['pdf-merge', 'pdf-to-excel', 'pdf-editor', 'pdf-reader', 'pdf-sign']) {
      await page.goto(`${BASE}/tools/${id}/`);
      const text = await page.locator('main').innerText();
      assert.ok(/How to use/i.test(text), id + ' has a how-to section');
      assert.ok(/Good to know/i.test(text), id + ' has a good-to-know section');
      assert.ok(/Frequently asked questions/i.test(text), id + ' has an FAQ');
      assert.ok(/At a glance/i.test(text), id + ' has the at-a-glance card');
    }
  });

  await test('prerendered tool pages carry a unique title and schema', async () => {
    for (const tool of tools) {
      const html = await (await fetch(`${BASE}/tools/${tool.id}/`)).text();
      assert.ok(html.includes(`<title>${tool.name.replace(/&/g, '&amp;')} | Deepak's Tool</title>`), tool.id + ' static title');
      assert.ok(html.includes('WebApplication'), tool.id + ' schema');
    }
  });

  await test('no uncaught errors while visiting every tool', async () => {
    assert.deepEqual(errors, []);
  });
  await page.close();
} finally {
  await browser.close();
  server?.kill();
}
finish();
