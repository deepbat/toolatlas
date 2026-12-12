import { useState } from 'react';
import { Button, Field, FileRow, Input, Note, Panel } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { checkPdfFile, openPdfLib } from '../../lib/pdfio';
import { Failure } from '../studio/kit';

interface Meta {
  title: string; author: string; subject: string; keywords: string; creator: string; producer: string;
}

const EMPTY: Meta = { title: '', author: '', subject: '', keywords: '', creator: '', producer: '' };

export default function PdfMetadata() {
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<Meta>(EMPTY);
  const [pages, setPages] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const load = async (f: File) => {
    setError(''); setDone('');
    try {
      const doc = await openPdfLib(f);
      setFile(f);
      setPages(doc.getPageCount());
      setMeta({
        title: doc.getTitle() ?? '',
        author: doc.getAuthor() ?? '',
        subject: doc.getSubject() ?? '',
        keywords: (doc.getKeywords() ?? '').toString(),
        creator: doc.getCreator() ?? '',
        producer: doc.getProducer() ?? '',
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open the PDF.');
    }
  };

  const save = async () => {
    if (!file) return;
    setBusy(true); setError(''); setDone('');
    try {
      const bytes = new Uint8Array(await checkPdfFile(file));
      const doc = await openPdfLib(new File([bytes], file.name, { type: 'application/pdf' }));
      doc.setTitle(meta.title);
      doc.setAuthor(meta.author);
      doc.setSubject(meta.subject);
      doc.setKeywords(meta.keywords.split(/[,;]\s*/).filter(Boolean));
      doc.setCreator(meta.creator || "Deepak's Tool");
      doc.setProducer(meta.producer || "Deepak's Tool");
      doc.setModificationDate(new Date());
      const out = await doc.save();
      const blob = new Blob([out as unknown as BlobPart], { type: 'application/pdf' });
      downloadBlob(`${file.name.replace(/\.pdf$/i, '')}-metadata.pdf`, blob);
      setDone(`Saved ${formatBytes(blob.size)}. The download should have started.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the PDF.');
    } finally {
      setBusy(false);
    }
  };

  const field = (key: keyof Meta, label: string, placeholder = '') => (
    <Field label={label}>
      <Input value={meta[key]} placeholder={placeholder} onChange={(e) => setMeta({ ...meta, [key]: e.target.value })} />
    </Field>
  );

  return (
    <div className="space-y-4">
      <Panel title="1. Choose a PDF" description="The file is read on this device and never uploaded.">
        {!file ? (
          <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
            <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void load(f); e.target.value = ''; }} />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-label">Drop a PDF or browse</span>
            <span className="mt-1 block text-[11px] text-muted">PDF files up to 150 MB</span>
          </label>
        ) : (
          <FileRow name={file.name} meta={`${pages} ${pages === 1 ? 'page' : 'pages'} · ${formatBytes(file.size)}`} onRemove={() => { setFile(null); setDone(''); setMeta(EMPTY); }} />
        )}
      </Panel>

      <Panel title="2. Document properties" description="These are the fields a reader shows under File → Properties. Leave one blank to clear it.">
        <div className="grid gap-4 sm:grid-cols-2">
          {field('title', 'Title')}
          {field('author', 'Author')}
          {field('subject', 'Subject')}
          {field('keywords', 'Keywords', 'comma separated')}
          {field('creator', 'Creator (the app that made it)')}
          {field('producer', 'Producer (the PDF engine)')}
        </div>
        <div className="mt-4"><Note>Changing properties rewrites the file, so an existing digital signature will not survive. Everything else on the pages stays exactly as it was.</Note></div>
      </Panel>

      <Panel title="3. Save the PDF">
        <Button type="button" onClick={save} disabled={!file || busy}>{busy ? 'Saving…' : 'Save metadata'}</Button>
        <div className="mt-3"><Failure error={error} /></div>
        {done && <p className="mt-3 text-sm text-muted">{done}</p>}
      </Panel>
    </div>
  );
}
