// The device and sensor tools are gone with the PrintFriendly rebuild. These
// checks lock in that retirement and keep the phone layout honest.
import { startServer, chromium, BASE, catalogue, report, assert } from './_harness.mjs';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
const RETIRED = ['screen-ruler', 'sound-meter', 'metronome', 'tuner', 'tone-generator', 'text-to-speech', 'compass', 'spirit-level', 'gps-speedometer', 'morse-code', 'qr-barcode-scanner'];
try {
  const tools = await catalogue();

  await test('no device tools remain in the catalogue', async () => {
    for (const id of RETIRED) assert.ok(!tools.some((t) => t.id === id), id + ' must stay retired');
  });

  await test('every retired device route 404s', async () => {
    const page = await browser.newPage();
    for (const id of RETIRED) {
      await page.goto(`${BASE}/tools/${id}/`);
      await page.locator('h1').first().waitFor();
      const text = await page.locator('main').innerText();
      assert.ok(/not found|does not exist|404/i.test(text), id + ' is retired');
    }
    await page.close();
  });

  await test('the home page fits phone and desktop widths', async () => {
    const page = await browser.newPage();
    for (const width of [360, 393, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(BASE + '/');
      await page.locator('h1').first().waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'home fits ' + width + 'px');
    }
    await page.close();
  });
} finally {
  await browser.close();
  server?.kill();
}
finish();
