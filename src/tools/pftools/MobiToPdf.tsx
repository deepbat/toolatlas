import { useState } from 'react';
import { Button, Note, Panel } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { blocksToPdf } from '../../lib/textpdf';
import { htmlToBlocks } from '../../lib/htmlblocks';
import { Failure } from '../studio/kit';

const dec = new TextDecoder('windows-1252');

function palmDocDecompress(data: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;
  while (i < data.length) {
    const b = data[i++];
    if (b === 0) { out.push(0); continue; }
    if (b <= 8) { for (let k = 0; k < b && i < data.length; k++) out.push(data[i++]); continue; }
    if (b <= 0x7f) { out.push(b); continue; }
    if (b >= 0xc0) { out.push(0x20); out.push(b ^ 0x80); continue; }
    if (i < data.length) {
      const next = data[i++];
      const pair = (b << 8) | next;
      const distance = (pair >> 3) & 0x7ff;
      const length = (pair & 7) + 3;
      const start = out.length - distance;
      for (let k = 0; k < length; k++) out.push(out[start + k] ?? 0);
    }
  }
  return Uint8Array.from(out);
}

export default function MobiToPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const run = async (f: File) => {
    setFile(f); setBusy(true); setError(''); setDone('');
    try {
      const buffer = await f.arrayBuffer();
      const view = new DataView(buffer);
      const bytes = new Uint8Array(buffer);
      const type = String.fromCharCode(bytes[60], bytes[61], bytes[62], bytes[63]);
      if (type !== 'BOOK' && type !== 'TEXt') throw Error('This is not a MOBI or PalmDOC book.');
      const records = view.getUint16(76, false);
      const offsets: number[] = [];
      for (let i = 0; i < records; i++) offsets.push(view.getUint32(78 + i * 8, false));
      offsets.push(buffer.byteLength);
      const compression = view.getUint16(offsets[0], false);
      const textRecords = view.getUint16(offsets[0] + 8, false);
      if (compression === 17480) throw Error('This MOBI uses HUFF/CDIC compression, which this tool cannot unpack yet. Open it in Calibre and save as EPUB, then convert.');
      const parts: Uint8Array[] = [];
      for (let i = 1; i <= textRecords && i < offsets.length - 1; i++) {
        const chunk = bytes.subarray(offsets[i], offsets[i + 1]);
        parts.push(compression === 2 ? palmDocDecompress(chunk) : chunk);
      }
      if (!parts.length) throw Error('The book has no text records.');
      let total = 0;
      for (const p of parts) total += p.length;
      const text = new Uint8Array(total);
      let at = 0;
      for (const p of parts) { text.set(p, at); at += p.length; }
      const html = dec.decode(text);
      const blocks = htmlToBlocks(html);
      if (!blocks.length) throw Error('No readable text was found in this book.');
      const out = await blocksToPdf(blocks, f.name.replace(/\.mobi$/i, ''));
      const blob = new Blob([out as unknown as BlobPart], { type: 'application/pdf' });
      downloadBlob(`${f.name.replace(/\.mobi$/i, '')}.pdf`, blob);
      setDone(`${formatBytes(blob.size)}. The download should have started.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the MOBI file.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Choose a MOBI file" description="The book is read on this device and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept=".mobi,.prc,application/x-mobipocket-ebook" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void run(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop a .mobi or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">Kindle MOBI books, uncompressed or PalmDOC</span>
        </label>
        <div className="mt-3"><Failure error={error} /></div>
        {done && <p className="mt-3 text-sm text-muted">{done}</p>}
      </Panel>

      <Panel title="2. What you get">
        <Note>The book is reflowed as clean text on A4 pages. Pictures and the Kindle layout are not carried over. Newer Kindle files use the KFX format, which this tool does not read: convert those to EPUB in Calibre first.</Note>
        {busy && <Button type="button" disabled>Working…</Button>}
      </Panel>
    </div>
  );
}
