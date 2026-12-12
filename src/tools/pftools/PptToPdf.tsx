import { useState } from 'react';
import { Button, Note, Panel } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { blocksToPdf, type Block } from '../../lib/textpdf';
import { readZip } from '../../lib/zip';
import { Failure } from '../studio/kit';

const dec = new TextDecoder();

function xmlText(xml: string): string {
  return xml
    .replace(/<a:br\s*\/>/g, '\n')
    .replace(/<\/a:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/\u000b/g, '\n');
}

function slideBlocks(xml: string): Block[] {
  const blocks: Block[] = [];
  for (const sp of xml.matchAll(/<p:sp>([\s\S]*?)<\/p:sp>/g)) {
    const shape = sp[1];
    const isTitle = /<p:ph[^>]*type="(?:ctrTitle|title)"/.test(shape);
    const text = xmlText(shape).split('\n').map((s) => s.trim()).filter(Boolean);
    if (!text.length) continue;
    if (isTitle) blocks.push({ text: text.join(' '), level: 1 });
    else for (const line of text) blocks.push({ text: line, level: 0, bullet: true });
  }
  if (!blocks.length) {
    const text = xmlText(xml).split('\n').map((s) => s.trim()).filter(Boolean);
    for (const line of text) blocks.push({ text: line });
  }
  return blocks;
}

export default function PptToPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [slides, setSlides] = useState(0);

  const run = async (f: File) => {
    setFile(f); setBusy(true); setError(''); setDone('');
    try {
      const zip = await readZip(await f.arrayBuffer());
      const names = [...zip.keys()].filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
        .sort((a, b) => Number(a.match(/\d+/)![0]) - Number(b.match(/\d+/)![0]));
      if (!names.length) throw Error('No slides found. Is this a .pptx file?');
      const blocks: Block[] = [];
      names.forEach((name, i) => {
        const slide = slideBlocks(dec.decode(zip.get(name)!));
        if (i > 0) blocks.push({ text: '', level: 0 });
        blocks.push({ text: `Slide ${i + 1}`, level: 2 });
        blocks.push(...slide);
      });
      const out = await blocksToPdf(blocks, f.name.replace(/\.pptx?$/i, ''));
      const blob = new Blob([out as unknown as BlobPart], { type: 'application/pdf' });
      downloadBlob(`${f.name.replace(/\.pptx?$/i, '')}.pdf`, blob);
      setSlides(names.length);
      setDone(`${names.length} slides · ${formatBytes(blob.size)}. The download should have started.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the deck.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Choose a PowerPoint file" description="The deck is read on this device and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void run(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop a .pptx or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">PowerPoint 2007 and later (.pptx)</span>
        </label>
        <div className="mt-3"><Failure error={error} /></div>
        {done && <p className="mt-3 text-sm text-muted">{done}</p>}
      </Panel>

      <Panel title="2. What you get">
        <Note>Each slide becomes one PDF page with its title and bullet text, set in a clean sans-serif. Shapes, images, charts, speaker notes and the original slide design are not carried over. For a page-for-page copy, export the deck as PDF from PowerPoint itself.</Note>
        {slides > 0 && <p className="mt-3 font-mono text-[10px] uppercase tracking-label text-accent">{slides} slides converted</p>}
        {busy && <Button type="button" disabled>Working…</Button>}
      </Panel>
    </div>
  );
}
