// Functional checks for the PDF tools that survived the rebuild, plus the two
// Print & Cards tools.
import { startServer, chromium, BASE, report, assert } from './_harness.mjs';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';

const server = await startServer();
const browser = await chromium.launch();
const { test, finish } = report();
await mkdir('test-artifacts/studio', { recursive: true });

const makePdf = async (label) => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 2; i++) {
    const page = doc.addPage([400, 500]);
    page.drawText(`${label} page ${i}`, { x: 40, y: 440, size: 18, font });
  }
  return Buffer.from(await doc.save());
};
await writeFile('test-artifacts/studio/a.pdf', await makePdf('A'));
await writeFile('test-artifacts/studio/b.pdf', await makePdf('B'));

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const open = async (id) => {
    await page.goto(`${BASE}/tools/${id}/`);
    await page.locator('h1').first().waitFor();
  };

  await test('Merge PDF combines two files', async () => {
    await open('pdf-merge');
    await page.locator('input[type=file]').first().setInputFiles(['test-artifacts/studio/a.pdf', 'test-artifacts/studio/b.pdf']);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /^Merge \d+ files$/ }).first().click(),
    ]);
    const bytes = await readFile(await download.path());
    assert.ok(bytes.subarray(0, 4).toString() === '%PDF', 'merged file is a PDF');
    assert.ok(bytes.length > 500, 'merged file has content');
  });

  await test('Compress PDF produces a PDF', async () => {
    await open('pdf-compress');
    await page.locator('input[type=file]').first().setInputFiles('test-artifacts/studio/a.pdf');
    await page.getByRole('button', { name: /^Compress PDF$/ }).first().click();
    const save = page.getByRole('button', { name: /^Download PDF$/ }).first();
    await save.waitFor({ timeout: 45000 });
    const [download] = await Promise.all([page.waitForEvent('download'), save.click()]);
    const bytes = await readFile(await download.path());
    assert.ok(bytes.subarray(0, 4).toString() === '%PDF', 'compressed file is a PDF');
  });

  await test('PDF to JPG exports a ZIP of images', async () => {
    await open('pdf-to-jpg');
    await page.locator('input[type=file]').first().setInputFiles('test-artifacts/studio/a.pdf');
    await page.getByRole('button', { name: /^Convert pages$/ }).first().click();
    const zip = page.getByRole('button', { name: /^Download all as ZIP$/ }).first();
    await zip.waitFor({ timeout: 45000 });
    const [download] = await Promise.all([page.waitForEvent('download'), zip.click()]);
    const bytes = await readFile(await download.path());
    assert.ok(bytes.length > 200, 'the export has content');
    assert.equal(bytes.subarray(0, 2).toString(), 'PK', 'the export is a ZIP');
  });

  await test('PVC card maker opens with an upload control', async () => {
    await open('pvc-card-maker');
    assert.ok(await page.locator('input[type=file]').first().isVisible(), 'the card maker offers a file input');
  });

  await test('QR code generator makes a code', async () => {
    await open('qr-code-generator');
    const generate = page.getByRole('button', { name: /generate/i }).first();
    if (await generate.count()) {
      await generate.click();
      await page.waitForTimeout(800);
      const images = await page.locator('main img, main canvas, main svg').count();
      assert.ok(images > 0, 'a code is drawn');
    }
  });

  await test('the PDF editor opens', async () => {
    await open('pdf-editor');
    await page.locator('input[type=file]').first().setInputFiles('test-artifacts/studio/a.pdf');
    await page.waitForTimeout(1500);
    const text = await page.locator('main').innerText();
    assert.ok(/page|tool|text/i.test(text), 'the editor shows its workspace');
  });

  await test('no uncaught errors', async () => assert.deepEqual(errors, []));
  await context.close();
} finally {
  await browser.close();
  server?.kill();
}
finish();
