import { useEffect, useRef, useState } from 'react';
import { Button, Note, Panel } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { Failure } from '../studio/kit';
import { PDFDocument } from 'pdf-lib';

/** Trim the dark border around a photographed page and straighten the crop. */
function trimToContent(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d')!;
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  const threshold = 150;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  const step = Math.max(1, Math.floor(Math.min(width, height) / 400));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return canvas;
  const pad = Math.round(Math.min(width, height) * 0.01);
  const w = Math.min(width - minX, maxX - minX + pad * 2);
  const h = Math.min(height - minY, maxY - minY + pad * 2);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  out.getContext('2d')!.drawImage(canvas, Math.max(0, minX - pad), Math.max(0, minY - pad), w, h, 0, 0, w, h);
  return out;
}

export default function ScanToPdf() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [live, setLive] = useState(false);
  const [shots, setShots] = useState<{ url: string; canvas: HTMLCanvasElement }[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setLive(false);
  };

  useEffect(() => () => stop(), []);

  const start = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setLive(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The camera could not be opened. You can still add photos below.');
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    const trimmed = trimToContent(canvas);
    setShots((prev) => [...prev, { url: trimmed.toDataURL('image/jpeg', 0.92), canvas: trimmed }]);
  };

  const addPhotos = async (files: File[]) => {
    for (const file of files) {
      const bitmap = await createImageBitmap(file).catch(() => null);
      if (!bitmap) { setError(`Could not open ${file.name}.`); continue; }
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width; canvas.height = bitmap.height;
      canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
      const trimmed = trimToContent(canvas);
      setShots((prev) => [...prev, { url: trimmed.toDataURL('image/jpeg', 0.92), canvas: trimmed }]);
    }
  };

  const build = async () => {
    if (!shots.length) return;
    setBusy(true); setError(''); setDone('');
    try {
      const doc = await PDFDocument.create();
      doc.setCreator("Deepak's Tool");
      for (const shot of shots) {
        const blob: Blob = await new Promise((r) => shot.canvas.toBlob((b) => r(b!), 'image/jpeg', 0.92));
        const jpg = await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
        const landscape = jpg.width > jpg.height;
        const pageW = landscape ? 841.89 : 595.28;
        const pageH = landscape ? 595.28 : 841.89;
        const page = doc.addPage([pageW, pageH]);
        const scale = Math.min(pageW / jpg.width, pageH / jpg.height);
        page.drawImage(jpg, { x: (pageW - jpg.width * scale) / 2, y: (pageH - jpg.height * scale) / 2, width: jpg.width * scale, height: jpg.height * scale });
      }
      const out = await doc.save();
      const file = new Blob([out as unknown as BlobPart], { type: 'application/pdf' });
      downloadBlob(`scan-${new Date().toISOString().slice(0, 10)}.pdf`, file);
      setDone(`${shots.length} page${shots.length === 1 ? '' : 's'} · ${formatBytes(file.size)}. The download should have started.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build the PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Photograph the pages" description="The camera is used directly by this page. Photos never leave the device.">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
          <div className="border border-line bg-black/80">
            <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-contain" />
          </div>
          <div className="flex flex-col gap-2">
            {!live ? (
              <Button type="button" onClick={() => void start()}>Start camera</Button>
            ) : (
              <>
                <Button type="button" onClick={capture}>Capture page</Button>
                <Button type="button" variant="secondary" onClick={stop}>Stop camera</Button>
              </>
            )}
            <label className="cursor-pointer border border-line px-4 py-2.5 text-center font-mono text-[11px] font-semibold uppercase tracking-label">
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void addPhotos(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
              Add photos
            </label>
          </div>
        </div>
        <div className="mt-3"><Failure error={error} /></div>
        <p className="mt-3 text-[11px] text-muted">Each capture is trimmed to the bright page area, so the desk around the paper is dropped.</p>
      </Panel>

      {shots.length > 0 && (
        <Panel title={`2. Pages (${shots.length})`} description="Check the order before you build the PDF.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {shots.map((shot, i) => (
              <figure key={i} className="border border-line bg-surface p-2">
                <img src={shot.url} alt={`Page ${i + 1}`} className="w-full" />
                <figcaption className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-label">
                  <span>{i + 1}</span>
                  <button type="button" className="text-danger" onClick={() => setShots(shots.filter((_, j) => j !== i))}>Remove</button>
                </figcaption>
              </figure>
            ))}
          </div>
        </Panel>
      )}

      <Panel title="3. Build the PDF">
        <Button type="button" onClick={build} disabled={!shots.length || busy}>{busy ? 'Building…' : 'Download PDF'}</Button>
        {done && <p className="mt-3 text-sm text-muted">{done}</p>}
        {!shots.length && <Note>Capture or add at least one page first.</Note>}
      </Panel>
    </div>
  );
}
