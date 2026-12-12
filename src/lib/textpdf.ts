// A small text-to-PDF typesetter: A4 pages, wrapped paragraphs, headings and
// page breaks. Used by the converters that only carry text (EPUB, MOBI, PPT).
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface Block {
  text: string;
  /** 1 = heading, 2 = subheading, 0 = body. */
  level?: 0 | 1 | 2;
  bullet?: boolean;
}

const A4 = { w: 595.28, h: 841.89 };
const MARGIN = 56;

function wrap(text: string, size: number, font: any, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export async function blocksToPdf(blocks: Block[], title = 'Document'): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setCreator("Deepak's Tool");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const maxWidth = A4.w - MARGIN * 2;
  let page = doc.addPage([A4.w, A4.h]);
  let y = A4.h - MARGIN;
  const newPage = () => { page = doc.addPage([A4.w, A4.h]); y = A4.h - MARGIN; };
  const ensure = (need: number) => { if (y - need < MARGIN) newPage(); };

  for (const block of blocks) {
    const text = block.text.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const level = block.level ?? 0;
    const size = level === 1 ? 20 : level === 2 ? 15 : 10.5;
    const font = level ? bold : regular;
    const leading = size * 1.42;
    const lines = wrap(block.bullet ? `•  ${text}` : text, size, font, maxWidth - (block.bullet ? 10 : 0));
    ensure(leading * (lines.length + (level ? 1 : 0)) + 6);
    if (level) y -= size * 0.5;
    for (const line of lines) {
      ensure(leading);
      page.drawText(line, { x: MARGIN + (block.bullet ? 10 : 0), y: y - size, size, font, color: rgb(0.08, 0.08, 0.09) });
      y -= leading;
    }
    y -= level ? size * 0.45 : 4;
  }
  return doc.save();
}
