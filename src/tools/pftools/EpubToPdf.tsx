import { useState } from 'react';
import { Button, Note, Panel } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { blocksToPdf, type Block } from '../../lib/textpdf';
import { htmlToBlocks } from '../../lib/htmlblocks';
import { readZip } from '../../lib/zip';
import { Failure } from '../studio/kit';

const dec = new TextDecoder();

export default function EpubToPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [title, setTitle] = useState('');

  const run = async (f: File) => {
    setFile(f); setBusy(true); setError(''); setDone('');
    try {
      const zip = await readZip(await f.arrayBuffer());
      const container = zip.get('META-INF/container.xml');
      if (!container) throw Error('This does not look like an EPUB file.');
      const opfPath = /full-path="([^"]+)"/.exec(dec.decode(container))?.[1];
      if (!opfPath) throw Error('The EPUB has no package file.');
      const opf = dec.decode(zip.get(opfPath)!);
      const baseDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
      const manifest = new Map<string, string>();
      for (const item of opf.matchAll(/<item\b[^>]*>/g)) {
        const id = /id="([^"]+)"/.exec(item[0])?.[1];
        const href = /href="([^"]+)"/.exec(item[0])?.[1];
        if (id && href) manifest.set(id, href);
      }
      const order = [...opf.matchAll(/<itemref\b[^>]*idref="([^"]+)"/g)].map((m) => m[1]);
      const bookTitle = /<dc:title[^>]*>([^<]+)<\/dc:title>/.exec(opf)?.[1]?.trim() ?? f.name.replace(/\.epub$/i, '');
      setTitle(bookTitle);
      if (!order.length) throw Error('The EPUB lists no chapters.');
      const blocks: Block[] = [{ text: bookTitle, level: 1 }];
      let found = 0;
      for (const idref of order) {
        const href = manifest.get(idref);
        if (!href) continue;
        const path = decodeURIComponent(baseDir + href.split('#')[0]);
        const entry = zip.get(path) ?? zip.get(path.replace(/^\.\//, ''));
        if (!entry) continue;
        const chapter = htmlToBlocks(dec.decode(entry));
        if (!chapter.length) continue;
        if (found > 0) blocks.push({ text: '', level: 0 });
        blocks.push(...chapter);
        found++;
      }
      if (!found) throw Error('No readable chapters were found in this EPUB.');
      const out = await blocksToPdf(blocks, bookTitle);
      const blob = new Blob([out as unknown as BlobPart], { type: 'application/pdf' });
      downloadBlob(`${f.name.replace(/\.epub$/i, '')}.pdf`, blob);
      setDone(`${found} chapters · ${formatBytes(blob.size)}. The download should have started.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the EPUB.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Choose an EPUB" description="The book is read on this device and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept=".epub,application/epub+zip" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void run(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop an .epub or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">EPUB 2 and EPUB 3</span>
        </label>
        <div className="mt-3"><Failure error={error} /></div>
        {done && <p className="mt-3 text-sm text-muted">{done}</p>}
      </Panel>

      <Panel title="2. What you get">
        <Note>The book is reflowed as clean text on A4 pages: chapters, headings and paragraphs are kept in reading order. Pictures, tables of images, footnotes and the book&apos;s own fonts are not carried over.{title ? ` Book: ${title}.` : ''}</Note>
        {busy && <Button type="button" disabled>Working…</Button>}
      </Panel>
    </div>
  );
}
