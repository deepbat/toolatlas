import { useState } from 'react';
import { Button, Field, Note, Panel, Select } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { checkPdfFile } from '../../lib/pdfio';
import { openPdf } from '../../lib/pdftext';
import { imagesToPptx } from '../../lib/pptx';
import { Failure } from '../studio/kit';

async function pageToPng(doc: any, n: number, scale: number): Promise<Uint8Array> {
  const page = await doc.getPage(n);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const blob: Blob = await new Promise((r) => canvas.toBlob((b) => r(b!), 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

export default function PdfToPpt() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState('2');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const run = async (f: File) => {
    setFile(f); setBusy(true); setError(''); setDone(''); setProgress('Opening the PDF…');
    try {
      const doc = await openPdf(new Uint8Array(await checkPdfFile(f)));
      const images: Uint8Array[] = [];
      for (let n = 1; n <= doc.numPages; n++) {
        setProgress(`Drawing slide ${n} of ${doc.numPages}…`);
        images.push(await pageToPng(doc, n, Number(quality)));
      }
      setProgress('Packing the deck…');
      const out = await imagesToPptx(images, f.name.replace(/\.pdf$/i, ''));
      const blob = new Blob([out as unknown as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      downloadBlob(`${f.name.replace(/\.pdf$/i, '')}.pptx`, blob);
      setDone(`${images.length} slides · ${formatBytes(blob.size)}. The download should have started.`);
      await doc.destroy();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build the deck.');
    } finally {
      setBusy(false); setProgress('');
    }
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Choose a PDF" description="Pages are drawn on this device and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void run(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop a PDF or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">Each page becomes one slide</span>
        </label>
        {progress && <p className="mt-3 font-mono text-[10px] uppercase tracking-label text-accent">{progress}</p>}
        <div className="mt-3"><Failure error={error} /></div>
      </Panel>

      <Panel title="2. Slide quality">
        <Field label="Image resolution" hint="Higher keeps small text sharp but makes a bigger file.">
          <Select value={quality} onChange={(e) => setQuality(e.target.value)}>
            <option value="1.5">Screen — smallest file</option>
            <option value="2">Standard — 150 DPI</option>
            <option value="3">High — 225 DPI</option>
          </Select>
        </Field>
        <div className="mt-4"><Note>Each slide is a picture of the page, so the deck looks exactly like the PDF but the text is not editable inside PowerPoint. That is what keeps the layout identical.</Note></div>
      </Panel>

      <Panel title="3. Result">
        {done ? <p className="text-sm text-muted">{done}</p> : <p className="text-sm text-muted">Choose a PDF above to build the deck.</p>}
        {busy && <Button type="button" disabled>{progress || 'Working…'}</Button>}
      </Panel>
    </div>
  );
}
