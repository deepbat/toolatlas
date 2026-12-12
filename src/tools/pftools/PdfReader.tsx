import { useEffect, useRef, useState } from 'react';
import { Button, Field, Input, Note, Panel } from '../../components/ui';
import { formatBytes } from '../../lib/utils';
import { checkPdfFile } from '../../lib/pdfio';
import { openPdf } from '../../lib/pdftext';
import { Failure } from '../studio/kit';

export default function PdfReader() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1.2);
  const [error, setError] = useState('');
  const [jump, setJump] = useState('1');
  const docRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTask = useRef<any>(null);

  const open = async (f: File) => {
    setError('');
    try {
      const doc = await openPdf(new Uint8Array(await checkPdfFile(f)));
      docRef.current = doc;
      setFile(f);
      setPages(doc.numPages);
      setPage(1);
      setJump('1');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open the PDF.');
    }
  };

  useEffect(() => {
    const doc = docRef.current;
    if (!doc || !canvasRef.current) return;
    let cancelled = false;
    (async () => {
      try {
        const p = await doc.getPage(Math.min(Math.max(1, page), doc.numPages));
        if (cancelled) return;
        const viewport = p.getViewport({ scale: zoom });
        const canvas = canvasRef.current!;
        const ratio = window.devicePixelRatio || 1;
        canvas.width = Math.round(viewport.width * ratio);
        canvas.height = Math.round(viewport.height * ratio);
        canvas.style.width = `${Math.round(viewport.width)}px`;
        canvas.style.height = `${Math.round(viewport.height)}px`;
        const ctx = canvas.getContext('2d')!;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        renderTask.current?.cancel();
        renderTask.current = p.render({ canvasContext: ctx, viewport });
        await renderTask.current.promise;
      } catch {
        /* a cancelled render is not an error */
      }
    })();
    return () => { cancelled = true; };
  }, [page, zoom, pages]);

  const go = (n: number) => { setPage(Math.min(Math.max(1, n), pages || 1)); setJump(String(Math.min(Math.max(1, n), pages || 1))); };

  return (
    <div className="space-y-4">
      <Panel title="1. Open a PDF" description="The file is opened on this device and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void open(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop a PDF or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">{file ? `${pages} pages · ${formatBytes(file.size)}` : 'PDF files up to 150 MB'}</span>
        </label>
        <div className="mt-3"><Failure error={error} /></div>
      </Panel>

      {file && (
        <Panel
          title="2. Read it"
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={() => go(page - 1)} disabled={page <= 1}>Previous</Button>
              <span className="font-mono text-[10px] uppercase tracking-label">Page {page} of {pages}</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => go(page + 1)} disabled={page >= pages}>Next</Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.2).toFixed(2)))}>−</Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => setZoom((z) => Math.min(4, +(z + 0.2).toFixed(2)))}>+</Button>
            </div>
          }
        >
          <div className="max-h-[70vh] overflow-auto border border-line bg-raised/40 p-3">
            <canvas ref={canvasRef} className="mx-auto block bg-white shadow-sm" aria-label={`Page ${page}`} />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Jump to page">
              <div className="flex gap-2">
                <Input value={jump} inputMode="numeric" onChange={(e) => setJump(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') go(Number(jump) || 1); }} />
                <Button type="button" variant="secondary" onClick={() => go(Number(jump) || 1)}>Go</Button>
              </div>
            </Field>
            <Field label="Zoom">
              <Input type="range" min="0.4" max="3" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </Field>
          </div>
        </Panel>
      )}

      {!file && (
        <Note>Pages are drawn as you go, so a 500-page file opens as quickly as a one-page one. Nothing is saved or sent anywhere.</Note>
      )}
    </div>
  );
}
