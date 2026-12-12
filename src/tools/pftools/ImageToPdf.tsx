import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button, Field, Note, Panel, Select } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { decodeTiff } from '../../lib/tiff';
import { Failure } from '../studio/kit';
import { PDFDocument } from 'pdf-lib';

const COPY: Record<string, { title: string; accept: string; hint: string; verb: string; note: string }> = {
  'jpg-to-pdf': { title: 'JPG to PDF', accept: '.jpg,.jpeg,image/jpeg', hint: 'JPG or JPEG photos', verb: 'JPG', note: 'Each photo becomes one page. Photos are re-encoded once, so a 12 MP phone photo still prints sharp.' },
  'png-to-pdf': { title: 'PNG to PDF', accept: '.png,image/png', hint: 'PNG screenshots and graphics', verb: 'PNG', note: 'Transparent areas are flattened onto white so the PDF prints the way the PNG looks on screen.' },
  'webp-to-pdf': { title: 'WebP to PDF', accept: '.webp,image/webp', hint: 'WebP images saved from the web', verb: 'WebP', note: 'WebP images are drawn at their full pixel size, so nothing is lost to the page.' },
  'tiff-to-pdf': { title: 'TIFF to PDF', accept: '.tif,.tiff,image/tiff', hint: 'TIFF scans (.tif or .tiff)', verb: 'TIFF', note: 'Uncompressed, LZW and PackBits TIFF scans are read directly. Tiled or palette TIFFs are not supported.' },
  'heic-to-pdf': { title: 'HEIC to PDF', accept: '.heic,.heif,image/heic,image/heif', hint: 'iPhone HEIC or HEIF photos', verb: 'HEIC', note: 'HEIC is decoded by your browser. Safari on iPhone and macOS opens it; Chrome and Edge on Windows usually cannot, so convert to JPG on the phone first if this tool reports it cannot read the file.' },
};

type PageSize = 'a4' | 'letter' | 'fit';

export default function ImageToPdf() {
  const { toolId = 'jpg-to-pdf' } = useParams();
  const copy = COPY[toolId] ?? COPY['jpg-to-pdf'];
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState<PageSize>('a4');
  const [margin, setMargin] = useState('0');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const add = (list: File[]) => { setError(''); setDone(''); setFiles((prev) => [...prev, ...list]); };

  const decode = async (file: File): Promise<{ width: number; height: number; png: Uint8Array }> => {
    const ext = file.name.toLowerCase();
    if (ext.endsWith('.tif') || ext.endsWith('.tiff')) {
      const { width, height, rgba } = await decodeTiff(await file.arrayBuffer());
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.putImageData(new ImageData(new Uint8ClampedArray(rgba), width, height), 0, 0);
      const blob: Blob = await new Promise((r) => canvas.toBlob((b) => r(b!), 'image/png'));
      return { width, height, png: new Uint8Array(await blob.arrayBuffer()) };
    }
    const bitmap = await createImageBitmap(file).catch(() => null);
    if (!bitmap) throw Error(`This browser cannot open ${file.name}. Save it as JPG or PNG and try again.`);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close?.();
    const blob: Blob = await new Promise((r) => canvas.toBlob((b) => r(b!), 'image/png'));
    return { width: canvas.width, height: canvas.height, png: new Uint8Array(await blob.arrayBuffer()) };
  };

  const run = async () => {
    if (!files.length) return;
    setBusy(true); setError(''); setDone('');
    try {
      const doc = await PDFDocument.create();
      doc.setCreator("Deepak's Tool");
      const pad = Math.max(0, Number(margin) || 0) * 72 / 25.4;
      for (const file of files) {
        const { width, height, png } = await decode(file);
        const image = await doc.embedPng(png);
        let pageW: number, pageH: number;
        if (size === 'fit') {
          pageW = width * 0.75 + pad * 2;
          pageH = height * 0.75 + pad * 2;
        } else {
          const dims = size === 'a4' ? [595.28, 841.89] : [612, 792];
          const landscape = width > height;
          pageW = landscape ? dims[1] : dims[0];
          pageH = landscape ? dims[0] : dims[1];
        }
        const page = doc.addPage([pageW, pageH]);
        const boxW = pageW - pad * 2;
        const boxH = pageH - pad * 2;
        const scale = Math.min(boxW / width, boxH / height);
        const drawW = width * scale;
        const drawH = height * scale;
        page.drawImage(image, { x: (pageW - drawW) / 2, y: (pageH - drawH) / 2, width: drawW, height: drawH });
      }
      const out = await doc.save();
      const blob = new Blob([out as unknown as BlobPart], { type: 'application/pdf' });
      const base = files.length === 1 ? files[0].name.replace(/\.[^.]+$/, '') : `${files.length}-images`;
      downloadBlob(`${base}.pdf`, blob);
      setDone(`Saved ${files.length} page${files.length === 1 ? '' : 's'} · ${formatBytes(blob.size)}. The download should have started.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build the PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel title={`1. Choose ${copy.verb} files`} description="Files are read in this browser and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept={copy.accept} multiple className="hidden" onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">Drop files or browse</span>
          <span className="mt-1 block text-[11px] text-muted">{copy.hint}</span>
        </label>
        {files.length > 0 && (
          <ul className="mt-4 space-y-2">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 border border-line bg-surface px-3 py-2 text-sm">
                <span className="min-w-0 truncate">{i + 1}. {f.name}</span>
                <span className="shrink-0 font-mono text-[10px] text-muted">{formatBytes(f.size)}</span>
                <button type="button" className="shrink-0 font-mono text-[10px] uppercase tracking-label text-danger" onClick={() => setFiles(files.filter((_, j) => j !== i))}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="2. Page setup">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Page size">
            <Select value={size} onChange={(e) => setSize(e.target.value as PageSize)}>
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
              <option value="fit">Match each image</option>
            </Select>
          </Field>
          <Field label="Margin (mm)" hint="0 keeps the image edge to edge.">
            <input className="w-full border border-line bg-surface px-3 py-2 text-sm" value={margin} inputMode="numeric" onChange={(e) => setMargin(e.target.value)} />
          </Field>
        </div>
        <div className="mt-4"><Note>{copy.note}</Note></div>
      </Panel>

      <Panel title="3. Make the PDF">
        <Button type="button" onClick={run} disabled={!files.length || busy}>{busy ? 'Building…' : 'Create PDF'}</Button>
        <div className="mt-3"><Failure error={error} /></div>
        {done && <p className="mt-3 text-sm text-muted">{done}</p>}
      </Panel>
    </div>
  );
}
