// Turn an XHTML chapter into the text blocks the PDF typesetter understands.
import type { Block } from './textpdf';

export function htmlToBlocks(html: string): Block[] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,noscript,svg,iframe,nav,head').forEach((el) => el.remove());
  const root = doc.body ?? doc.documentElement;
  const blocks: Block[] = [];
  const push = (text: string, level: 0 | 1 | 2, bullet = false) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean) blocks.push({ text: clean, level, bullet });
  };
  const walk = (node: Element) => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName.toLowerCase();
      if (/^h[1-3]$/.test(tag)) push(child.textContent ?? '', 1);
      else if (tag === 'h4' || tag === 'h5' || tag === 'h6') push(child.textContent ?? '', 2);
      else if (tag === 'p' || tag === 'blockquote' || tag === 'pre') push(child.textContent ?? '', 0);
      else if (tag === 'ul' || tag === 'ol') {
        for (const li of Array.from(child.querySelectorAll(':scope > li'))) push(li.textContent ?? '', 0, true);
      } else if (tag === 'table') {
        for (const tr of Array.from(child.querySelectorAll('tr'))) {
          const cells = Array.from(tr.querySelectorAll('th,td')).map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim());
          push(cells.filter(Boolean).join('  ·  '), 0);
        }
      } else if (tag === 'img') {
        // Pictures are not carried into the PDF; keep the alt text as a note.
        const alt = child.getAttribute('alt');
        if (alt) push(`[image: ${alt}]`, 0);
      } else if (tag === 'div' || tag === 'section' || tag === 'article' || tag === 'body' || tag === 'main' || tag === 'figure') {
        walk(child);
      } else {
        const text = (child.textContent ?? '').trim();
        if (text) push(text, 0);
      }
    }
  };
  if (root) walk(root);
  if (!blocks.length) push(doc.body?.textContent ?? '', 0);
  return blocks;
}
