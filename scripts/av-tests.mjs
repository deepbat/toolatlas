// The media tools are gone with the PrintFriendly rebuild. These checks lock in
// that retirement: no audio or video tools in the catalogue and no live routes.
import { startServer, chromium, BASE, catalogue, report, assert } from './_harness.mjs';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
try {
  const tools = await catalogue();

  await test('the catalogue holds no audio or video tools', async () => {
    const media = tools.filter((t) => /video|audio/i.test(t.id + ' ' + t.name));
    assert.deepEqual(media.map((t) => t.id), []);
  });

  await test('retired media routes render the not-found page', async () => {
    const page = await browser.newPage();
    for (const id of ['video-compress', 'audio-convert', 'video-trim']) {
      await page.goto(`${BASE}/tools/${id}/`);
      await page.locator('h1').first().waitFor();
      const text = await page.locator('main').innerText();
      assert.ok(/not found|does not exist|404/i.test(text), id + ' should be a 404 page, got: ' + text.slice(0, 100));
    }
    await page.close();
  });

  await test('retired section routes are gone', async () => {
    const page = await browser.newPage();
    for (const section of ['video', 'audio']) {
      await page.goto(`${BASE}/${section}/`);
      await page.locator('h1').first().waitFor();
      const text = await page.locator('main').innerText();
      assert.ok(/not found|does not exist|404/i.test(text), section + ' section must not exist');
    }
    await page.close();
  });
} finally {
  await browser.close();
  server?.kill();
}
finish();
