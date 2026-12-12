// End-to-end checks for the rebuilt site: real files through real tools, the
// catalogue and sitemap, and the prerendered deep routes.
import { startServer, chromium, BASE, catalogue, report, assert } from './_harness.mjs';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
await mkdir('test-artifacts/toolatlas-evidence', { recursive: true });

const pdf = await PDFDocument.create();
const font = await pdf.embedFont(StandardFonts.Helvetica);
for (let i = 1; i <= 2; i++) {
  const page = pdf.addPage([595, 842]);
  page.drawText(`Sample page ${i}`, { x: 60, y: 760, size: 24, font });
  page.drawText('The quick brown fox jumps over the lazy dog.', { x: 60, y: 700, size: 12, font });
}
pdf.setTitle('Fixture title');
pdf.setAuthor('Fixture author');
await writeFile('/tmp/toolatlas-fixture.pdf', await pdf.save());

try {
  const tools = await catalogue();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  const open = async (id) => {
    await page.goto(`${BASE}/tools/${id}/`);
    await page.locator('h1').first().waitFor();
  };

  await test('Edit PDF Metadata reads and writes the properties', async () => {
    await open('pdf-metadata');
    await page.locator('input[type=file]').first().setInputFiles('/tmp/toolatlas-fixture.pdf');
    const title = page.locator('input').first();
    await title.waitFor();
    assert.equal(await title.inputValue(), 'Fixture title');
    await title.fill('Renamed by the test');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Save metadata/i }).click(),
    ]);
    const bytes = await readFile(await download.path());
    assert.ok(bytes.length > 100 && bytes.subarray(0, 4).toString() === '%PDF', 'a real PDF comes back');
  });

  await test('PDF to Markdown extracts the text', async () => {
    await open('pdf-to-markdown');
    await page.locator('input[type=file]').first().setInputFiles('/tmp/toolatlas-fixture.pdf');
    await page.locator('textarea').first().waitFor({ timeout: 30000 });
    const text = await page.locator('textarea').first().inputValue();
    assert.ok(/quick brown fox/i.test(text), 'the body text is carried over: ' + text.slice(0, 120));
    assert.ok(/Sample page/i.test(text), 'the heading is carried over');
  });

  await test('JPG to PDF turns an image into a PDF', async () => {
    await open('jpg-to-pdf');
    const png = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 640; c.height = 480;
      const x = c.getContext('2d');
      x.fillStyle = '#e63b63'; x.fillRect(0, 0, 320, 240);
      x.fillStyle = '#3157dd'; x.fillRect(320, 240, 320, 240);
      return c.toDataURL('image/png').split(',')[1];
    });
    await writeFile('/tmp/toolatlas-image.png', Buffer.from(png, 'base64'));
    await page.locator('input[type=file]').first().setInputFiles('/tmp/toolatlas-image.png');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Create PDF/i }).click(),
    ]);
    const bytes = await readFile(await download.path());
    assert.ok(bytes.subarray(0, 4).toString() === '%PDF', 'the download is a PDF');
  });

  await test('every catalogue entry is in the sitemap and the offline list', async () => {
    const sitemap = await (await fetch(BASE + '/sitemap.xml')).text();
    const offline = await (await fetch(BASE + '/offline-files.json')).json();
    for (const tool of tools) {
      assert.ok(sitemap.includes(`/tools/${tool.id}/`), tool.id + ' in sitemap');
      assert.ok(offline.files.some((f) => f.includes(`/tools/${tool.id}/`)), tool.id + ' in offline list');
    }
  });

  await test('deep routes are prerendered with a title and schema', async () => {
    const html = await (await fetch(BASE + '/tools/pdf-merge/')).text();
    assert.ok(html.includes("<title>Merge PDF | Deepak's Tool</title>"), 'static title');
    assert.ok(html.includes('https://deepbat.github.io/toolatlas/tools/pdf-merge/'), 'canonical');
    assert.ok(html.includes('WebApplication'), 'structured data');
  });

  await test('the web page cleanup page loads', async () => {
    await page.goto(BASE + '/clean-a-web-page/');
    await page.locator('h1').first().waitFor();
    assert.ok(await page.getByLabel('Page address').isVisible(), 'the address field is there');
  });

  await test('no uncaught errors', async () => assert.deepEqual(errors, []));

  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto(BASE + '/');
  await page.screenshot({ path: 'test-artifacts/toolatlas-evidence/home-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(BASE + '/');
  await page.screenshot({ path: 'test-artifacts/toolatlas-evidence/home-desktop.png', fullPage: true });
  await context.close();
} finally {
  await browser.close();
  server?.kill();
}
finish();
