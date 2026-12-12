// Text extraction helpers shared by the "convert from PDF" tools.
import { pdfjs } from '../tools/pdf-editor/pdfjs';

export interface TextRun {
  text: string;
  x: number;
  y: number;
  width: number;
  size: number;
  bold: boolean;
}

export interface TextLine {
  runs: TextRun[];
  text: string;
  x: number;
  y: number;
  size: number;
  bold: boolean;
}

export interface TextPage {
  lines: TextLine[];
  width: number;
  height: number;
}

export async function openPdf(bytes: Uint8Array) {
  const lib = pdfjs();
  return lib.getDocument({ data: bytes, isEvalSupported: false, useSystemFonts: true }).promise;
}

/** Pull the text of every page, grouped into lines in reading order. */
export async function extractPages(bytes: Uint8Array, onProgress?: (done: number, total: number) => void): Promise<TextPage[]> {
  const doc = await openPdf(bytes);
  const pages: TextPage[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const runs: TextRun[] = [];
    for (const item of content.items as Array<{ str?: string; transform?: number[]; width?: number; height?: number; fontName?: string }>) {
      const str = item.str ?? '';
      if (!str.trim() || !item.transform) continue;
      const size = Math.abs(item.transform[3]) || Math.abs(item.transform[0]) || 10;
      runs.push({
        text: str,
        x: item.transform[4],
        y: item.transform[5],
        width: item.width ?? 0,
        size,
        bold: /bold|black|heavy|semib/i.test(item.fontName ?? ''),
      });
    }
    runs.sort((a, b) => (Math.abs(a.y - b.y) > 2 ? b.y - a.y : a.x - b.x));
    const lines: TextLine[] = [];
    for (const run of runs) {
      const line = lines.find((l) => Math.abs(l.y - run.y) <= Math.max(2, run.size * 0.35));
      if (line) {
        line.runs.push(run);
      } else {
        lines.push({ runs: [run], text: '', x: run.x, y: run.y, size: run.size, bold: run.bold });
      }
    }
    for (const line of lines) {
      line.runs.sort((a, b) => a.x - b.x);
      let text = '';
      let prevEnd: number | null = null;
      for (const run of line.runs) {
        if (prevEnd !== null && run.x - prevEnd > run.size * 0.28 && !/\s$/.test(text) && !/^\s/.test(run.text)) text += ' ';
        text += run.text;
        prevEnd = run.x + run.width;
      }
      line.text = text.replace(/\s+/g, ' ').trim();
      line.x = line.runs[0].x;
      line.size = Math.max(...line.runs.map((r) => r.size));
      line.bold = line.runs.filter((r) => r.bold).length * 2 > line.runs.length;
    }
    pages.push({ lines: lines.filter((l) => l.text), width: viewport.width, height: viewport.height });
    onProgress?.(n, doc.numPages);
  }
  await doc.destroy();
  return pages;
}

/** Most common font size on a page, used as the body size for heading detection. */
export function bodySize(page: TextPage): number {
  const counts = new Map<number, number>();
  for (const line of page.lines) {
    const key = Math.round(line.size);
    counts.set(key, (counts.get(key) ?? 0) + line.text.length);
  }
  let best = 10;
  let bestCount = -1;
  for (const [size, count] of counts) if (count > bestCount) { best = size; bestCount = count; }
  return best;
}
