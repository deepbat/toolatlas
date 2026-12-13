// Interaction checks for the rebuilt site: theme switching on the new layout,
// the tool-page FAQ, the converter hub, the web-page cleanup form and offline use.
import { startServer, chromium, BASE, report, assert } from './_harness.mjs';
import { mkdir, readFile } from 'node:fs/promises';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
await mkdir('test-artifacts/upgrades', { recursive: true });

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await test('the theme toggle switches the whole site to dark and back', async () => {
    await page.goto(BASE + '/');
    await page.getByRole('heading', { level: 1 }).waitFor();
    const toggle = page.getByRole('button', { name: /Switch to dark theme/i });
    await toggle.click();
    await page.waitForFunction(() => document.documentElement.classList.contains('dark'));
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    assert.ok(bg, 'body has a background colour in dark mode: ' + bg);
    await page.getByRole('button', { name: /Switch to light theme/i }).click();
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
    await page.screenshot({ path: 'test-artifacts/upgrades/home-light.png' });
  });

  await test('a tool page FAQ opens and closes', async () => {
    await page.goto(BASE + '/tools/pdf-merge/');
    await page.locator('h1').first().waitFor();
    const question = page.getByRole('button', { name: /How many files can I merge/i });
    await question.scrollIntoViewIfNeeded();
    await question.click();
    const answer = page.getByText(/Up to 20 in one go/i).first();
    await answer.waitFor();
    assert.ok(await answer.isVisible(), 'the answer shows');
    await question.click();
    await answer.waitFor({ state: 'hidden' });
  });

  await test('the converter hub detects a dropped PDF and offers the outbound tools', async () => {
    await page.goto(BASE + '/tools/pdf-converter/');
    await page.locator('h1').first().waitFor();
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64',
    );
    await page.locator('input[type=file]').first().setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n') });
    await page.getByText(/Detected PDF/i).waitFor();
    const links = await page.locator('main a[href*="/tools/"]').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    assert.ok(links.some((h) => h.includes('pdf-to-word')), 'offers PDF to Word');
    assert.ok(links.some((h) => h.includes('pdf-to-markdown')), 'offers PDF to Markdown');
    void png;
  });

  await test('the web-page cleanup refuses an empty address', async () => {
    await page.goto(BASE + '/clean-a-web-page/');
    await page.locator('h1').first().waitFor();
    const go = page.getByRole('button', { name: /^Go$/ });
    assert.ok(await go.isDisabled(), 'Go is disabled with an empty address');
  });

  await test('the web cleanup never contacts a proxy before the reader chooses one', async () => {
    const requests = [];
    const own = await context.newPage();
    own.on('request', (r) => { if (/allorigins|codetabs|corsproxy/i.test(r.url())) requests.push(r.url()); });
    await own.goto(BASE + '/clean-a-web-page/');
    await own.getByLabel('Page address').fill('https://example.invalid/article');
    await own.getByRole('button', { name: /^Go$/ }).click();
    await own.getByText(/will not let your browser read it/i).waitFor({ timeout: 45000 });
    assert.equal(requests.length, 0, 'no proxy request before the choice: ' + requests.join(', '));
    assert.ok(await own.getByRole('button', { name: /Send the link to a proxy/i }).isVisible(), 'the proxy option is offered');
    assert.ok(await own.getByLabel(/Paste the page HTML/i).isVisible(), 'the paste option is offered');
    await own.getByRole('button', { name: /Send the link to a proxy/i }).click();
    await own.waitForTimeout(4000);
    assert.ok(requests.length > 0, 'choosing the proxy does contact one');
    await own.close();
  });

  await test('a hostile page title cannot inject markup into the print view', async () => {
    const own = await context.newPage();
    await own.goto(BASE + '/clean-a-web-page/');
    await own.getByLabel('Page address').fill('https://example.invalid/article');
    await own.getByRole('button', { name: /^Go$/ }).click();
    await own.getByText(/will not let your browser read it/i).waitFor({ timeout: 45000 });
    // A page whose title and heading carry markup as text, the way an attacker would write it.
    const hostile = '<html><head><title>&lt;img src=x onerror="window.__xss=1"&gt;</title></head><body>' +
      '<h1>&lt;img src=x onerror="window.__xss=1"&gt;Safe heading</h1><p>Body copy.</p>' +
      '<script>window.__xssScript=1<\/script></body></html>';
    await own.getByLabel(/Paste the page HTML/i).fill(hostile);
    await own.getByRole('button', { name: /Clean this HTML/i }).click();
    await own.getByText(/Body copy/).waitFor();
    assert.equal(await own.evaluate(() => window.__xss), undefined, 'the preview does not run the payload');
    assert.equal(await own.locator('[onerror]').count(), 0, 'the preview carries no event handler');

    const [popup] = await Promise.all([
      own.waitForEvent('popup'),
      own.getByRole('button', { name: /Print or save as PDF/i }).click(),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    const state = await popup.evaluate(() => ({
      handlers: document.querySelectorAll('[onerror]').length,
      injected: Array.from(document.scripts).some((s) => (s.textContent ?? '').includes('__xss')),
      heading: document.querySelector('h1')?.textContent ?? '',
    }));
    assert.equal(state.handlers, 0, 'no event handler in the print view');
    assert.equal(state.injected, false, 'no injected script in the print view');
    assert.ok(state.heading.includes('<img'), 'the title is shown as text, not markup: ' + state.heading);
    assert.equal(await popup.evaluate(() => window.__xss), undefined, 'the print view does not run the payload');
    await popup.close();
    await own.close();
  });

  // Real saved pages from four Indian news layouts. The old extraction handed back a
  // headline and two app badges for Moneycontrol and the whole page, menus included,
  // for the other three, so each of these checks the article body itself.
  const fixturePath = (file) => new URL('./fixtures/cleanup/' + file, import.meta.url);
  const serveFixture = async (own, url, file) => {
    const body = await readFile(fixturePath(file));
    await own.route(url, (route) => route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      headers: { 'access-control-allow-origin': '*' },
      body,
    }));
  };
  const openCleanup = async (own, url) => {
    await own.goto(BASE + '/clean-a-web-page/');
    await own.getByLabel('Page address').fill(url);
    await own.getByRole('button', { name: /^Go$/ }).click();
  };

  const newsPages = [
    {
      site: 'Moneycontrol',
      url: 'https://news.test/moneycontrol',
      file: 'moneycontrol.html',
      sentence: 'Crude oil prices are likely to remain under pressure',
      furniture: ['Download MC Apps', 'Sitemap'],
    },
    {
      site: 'Times of India',
      url: 'https://news.test/timesofindia',
      file: 'timesofindia.html',
      sentence: 'Crude oil prices may remain under pressure next week',
      furniture: ['Money Masterclass'],
    },
    {
      site: 'Mint',
      url: 'https://news.test/livemint',
      file: 'livemint.html',
      sentence: 'The Nifty 50 is approaching the crucial 26,000 mark',
      furniture: ['Market News'],
    },
    {
      site: 'The Hindu',
      url: 'https://news.test/thehindu',
      file: 'thehindu.html',
      sentence: 'declared the India-Canada Comprehensive Economic Partnership Agreement',
      furniture: ['Also read'],
    },
  ];

  for (const site of newsPages) {
    await test(`a ${site.site} article keeps its body through the cleanup`, async () => {
      const own = await context.newPage();
      await serveFixture(own, site.url, site.file);
      await openCleanup(own, site.url);
      await own.getByRole('button', { name: /Print or save as PDF/i }).waitFor({ timeout: 30000 });
      const text = await own.locator('main').innerText();
      assert.ok(text.includes(site.sentence), 'the article body reaches the preview');
      const words = text.split(/\s+/).filter(Boolean).length;
      assert.ok(words > 250, 'the preview carries an article, not a stub: ' + words + ' words');
      for (const junk of site.furniture) assert.ok(!text.includes(junk), 'page furniture stays out: ' + junk);
      await own.close();
    });
  }

  await test('the printed PDF for a news page carries the article body and a usable file name', async () => {
    const own = await context.newPage();
    await serveFixture(own, 'https://news.test/moneycontrol', 'moneycontrol.html');
    await openCleanup(own, 'https://news.test/moneycontrol');
    await own.getByRole('button', { name: /Print or save as PDF/i }).waitFor({ timeout: 30000 });
    const [popup] = await Promise.all([
      own.waitForEvent('popup'),
      own.getByRole('button', { name: /Print or save as PDF/i }).click(),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    const printed = await popup.evaluate(() => ({ title: document.title, text: document.body.innerText }));
    assert.ok(printed.text.includes('Crude oil prices are likely to remain under pressure'), 'the print view holds the article body');
    assert.ok(printed.text.split(/\s+/).filter(Boolean).length > 250, 'the print view is not a stub');
    assert.ok(!printed.text.includes('Download MC Apps'), 'the app badges are not in the PDF');
    assert.ok(printed.title.startsWith('Oil prices face further pressure'), 'the file name keeps the headline: ' + printed.title);
    assert.ok(printed.title.length <= 90, 'the file name stays within the cap: ' + printed.title.length);
    assert.ok(!/[A-Za-z0-9]$/.test(printed.title) || printed.title.length < 90, 'a capped file name does not stop mid-word: ' + printed.title);
    await popup.close();
    await own.close();
  });

  await test('a page that gives up only its headline is refused instead of printed empty', async () => {
    const own = await context.newPage();
    await serveFixture(own, 'https://news.test/stub', 'stub.html');
    await openCleanup(own, 'https://news.test/stub');
    await own.getByText(/did not give up its article/i).waitFor({ timeout: 30000 });
    assert.equal(await own.getByRole('button', { name: /Print or save as PDF/i }).count(), 0, 'no print button for a stub');
    const notice = await own.locator('main').innerText();
    assert.ok(/Only \d+ words? of article text/.test(notice), 'the message says how little came back: ' + notice.slice(0, 240));
    await own.getByRole('button', { name: /Show what came back/i }).click();
    await own.getByText(/may not be the whole article/i).waitFor();
    assert.ok(await own.getByRole('button', { name: /Print or save as PDF/i }).isVisible(), 'the reader can still print it deliberately');
    await own.close();
  });

  await test('a page whose body only exists as data still yields an article', async () => {
    const own = await context.newPage();
    await serveFixture(own, 'https://news.test/scripted', 'scripted.html');
    await openCleanup(own, 'https://news.test/scripted');
    await own.getByRole('button', { name: /Print or save as PDF/i }).waitFor({ timeout: 30000 });
    const text = await own.locator('main').innerText();
    assert.ok(text.includes('The tool reads the structured copy'), 'the structured article body is used');
    await own.close();
  });

  await test('the site works offline once the service worker has taken over', async () => {
    await page.goto(BASE + '/');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 20000 });
    await context.setOffline(true);
    await page.goto(BASE + '/tools/pdf-metadata/');
    await page.locator('h1').first().waitFor();
    assert.ok(/Edit PDF Metadata/i.test(await page.locator('h1').first().innerText()), 'the tool page still renders offline');
    await page.getByText(/100% local processing/i).first().waitFor({ timeout: 20000 });
    await context.setOffline(false);
  });

  await test('no uncaught errors', async () => assert.deepEqual(errors, []));
  await context.close();
} finally {
  await browser.close();
  server?.kill();
}
finish();
