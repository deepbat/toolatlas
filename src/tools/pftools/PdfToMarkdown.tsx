import { useState } from 'react';
import { Button, Note, Panel } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { checkPdfFile } from '../../lib/pdfio';
import { bodySize, extractPages, type TextPage } from '../../lib/pdftext';
import { Failure } from '../studio/kit';

function pageToMarkdown(page: TextPage): string {
  const body = bodySize(page);
  const out: string[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) { out.push(paragraph.join(' ')); paragraph = []; }
  };
  for (const line of page.lines) {
    const text = line.text.trim();
    if (!text) continue;
    const ratio = line.size / body;
    const short = text.length < 90;
    if (ratio >= 1.5 && short) { flush(); out.push(`# ${text}`); continue; }
    if (ratio >= 1.18 && short) { flush(); out.push(`## ${text}`); continue; }
    if (line.bold && short && ratio >= 1.02) { flush(); out.push(`### ${text}`); continue; }
    if (/^[•·▪◦]\s*/.test(text)) { flush(); out.push(`- ${text.replace(/^[•·▪◦]\s*/, '')}`); continue; }
    if (/^[-*]\s+/.test(text)) { flush(); out.push(`- ${text.replace(/^[-*]\s+/, '')}`); continue; }
    if (/^\d+[.)]\s+/.test(text)) { flush(); out.push(text); continue; }
    paragraph.push(text);
    if (/[.!?:]["')\]]?$/.test(text)) flush();
  }
  flush();
  return out.join('\n\n');
}

export default function PdfToMarkdown() {
  const [file, setFile] = useState<File | null>(null);
  const [markdown, setMarkdown] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');

  const load = async (f: File) => {
    setFile(f); setMarkdown(''); setError(''); setBusy(true); setProgress('Reading the PDF…');
    try {
      const pages = await extractPages(new Uint8Array(await checkPdfFile(f)), (done, total) => setProgress(`Page ${done} of ${total}…`));
      const md = pages.map((page, i) => {
        const body = pageToMarkdown(page);
        return i === 0 ? body : `<!-- page ${i + 1} -->\n\n${body}`;
      }).join('\n\n');
      if (!md.trim()) throw Error('This PDF has no text layer. It is probably a scan: run OCR PDF first, then convert.');
      setMarkdown(md);
      setProgress('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the PDF.');
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    downloadBlob(`${(file?.name ?? 'document').replace(/\.pdf$/i, '')}.md`, blob);
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Choose a PDF" description="Text is read on this device and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void load(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop a PDF or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">PDF files with a text layer</span>
        </label>
        <div className="mt-3"><Failure error={error} /></div>
        {progress && <p className="mt-3 font-mono text-[10px] uppercase tracking-label text-accent">{progress}</p>}
      </Panel>

      {markdown && (
        <>
          <Panel title="2. Markdown" description={`${markdown.length.toLocaleString()} characters. Check it before you rely on it.`}>
            <textarea readOnly value={markdown} className="h-80 w-full border border-line bg-surface p-3 font-mono text-[11px] leading-relaxed" />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" onClick={save}>Download .md</Button>
              <Button type="button" variant="secondary" onClick={() => void navigator.clipboard.writeText(markdown)}>Copy</Button>
            </div>
          </Panel>
          <Note>Headings come from the PDF&apos;s font sizes. Columns, tables and text inside images are not carried over, and a two-column page may read in the wrong order.</Note>
        </>
      )}
      {busy && <p className="text-sm text-muted">Working…</p>}
      {!markdown && !busy && file && !error && <p className="text-sm text-muted">No text found.</p>}
    </div>
  );
}
