import { useState } from 'react';
import { Button, Field, Note, Panel, Select } from '../../components/ui';
import { downloadBlob, formatBytes } from '../../lib/utils';
import { checkPdfFile } from '../../lib/pdfio';
import { extractPages, type TextPage } from '../../lib/pdftext';
import { makeXlsx } from '../../lib/xlsx';
import { Failure } from '../studio/kit';

/** Turn a page's positioned text into rows and columns. */
function pageToRows(page: TextPage): string[][] {
  const rows: { y: number; cells: { x: number; end: number; text: string }[] }[] = [];
  for (const line of page.lines) {
    const cells: { x: number; end: number; text: string }[] = [];
    let current: { x: number; end: number; text: string } | null = null;
    for (const run of line.runs) {
      const gap = current ? run.x - current.end : 0;
      if (current && gap > Math.max(run.size * 1.1, 8)) {
        cells.push(current);
        current = { x: run.x, end: run.x + run.width, text: run.text };
      } else if (current) {
        current.text += (gap > run.size * 0.25 ? ' ' : '') + run.text;
        current.end = Math.max(current.end, run.x + run.width);
      } else {
        current = { x: run.x, end: run.x + run.width, text: run.text };
      }
    }
    if (current) cells.push(current);
    if (cells.length) rows.push({ y: line.y, cells });
  }
  // Column boundaries: cluster every cell start across the page.
  const starts = rows.flatMap((r) => r.cells.map((c) => c.x)).sort((a, b) => a - b);
  const columns: number[] = [];
  for (const x of starts) {
    if (!columns.length || x - columns[columns.length - 1] > 14) columns.push(x);
  }
  return rows.map((row) => {
    const out: string[] = new Array(columns.length).fill('');
    for (const cell of row.cells) {
      let best = 0;
      for (let i = 0; i < columns.length; i++) if (Math.abs(columns[i] - cell.x) < Math.abs(columns[best] - cell.x)) best = i;
      out[best] = out[best] ? `${out[best]} ${cell.text.trim()}` : cell.text.trim();
    }
    return out;
  });
}

export default function PdfToExcel() {
  const [file, setFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<'combined' | 'split'>('combined');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [preview, setPreview] = useState<string[][]>([]);

  const load = async (f: File) => {
    setFile(f); setError(''); setDone(''); setPreview([]); setBusy(true);
    try {
      const pages = await extractPages(new Uint8Array(await checkPdfFile(f)));
      const all = pages.flatMap((page, i) => {
        const rows = pageToRows(page);
        return sheets === 'split' ? [[`Page ${i + 1}`], ...rows, []] : [[`— Page ${i + 1} —`], ...rows, []];
      });
      if (!all.length) throw Error('This PDF has no text layer. Run OCR PDF first, then convert.');
      setPreview(all.slice(0, 12));
      setFile(f);
      setPreviewData(all);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the PDF.');
    } finally {
      setBusy(false);
    }
  };

  const [rows, setPreviewData] = useState<string[][]>([]);

  const save = async () => {
    if (!rows.length) return;
    setBusy(true); setError('');
    try {
      const out = await makeXlsx(rows, 'Sheet1');
      const blob = new Blob([out as unknown as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      downloadBlob(`${(file?.name ?? 'document').replace(/\.pdf$/i, '')}.xlsx`, blob);
      setDone(`Saved ${formatBytes(blob.size)}. The download should have started.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build the spreadsheet.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Choose a PDF" description="The file is read on this device and never uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void load(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop a PDF or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">PDFs with tables, statements or lists</span>
        </label>
        <div className="mt-3"><Failure error={error} /></div>
      </Panel>

      <Panel title="2. How to split the pages">
        <Field label="Pages in the workbook">
          <Select value={sheets} onChange={(e) => setSheets(e.target.value as 'combined' | 'split')}>
            <option value="combined">One sheet, pages marked with a heading row</option>
            <option value="split">One sheet, each page labelled Page N</option>
          </Select>
        </Field>
        <div className="mt-4"><Note>Cells are found from where the text sits on the page. A ruled table converts well; a scanned page needs OCR PDF first. Numbers arrive as text, so set the column format in Excel if you need sums.</Note></div>
      </Panel>

      {preview.length > 0 && (
        <Panel title="3. Preview" description="The first rows of the sheet.">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[11px]">
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} className="border-b border-line/40">
                    {row.map((cell, j) => <td key={j} className="max-w-[220px] truncate px-2 py-1 align-top">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="4. Save the spreadsheet">
        <Button type="button" onClick={save} disabled={!rows.length || busy}>{busy ? 'Working…' : 'Download .xlsx'}</Button>
        {done && <p className="mt-3 text-sm text-muted">{done}</p>}
      </Panel>
    </div>
  );
}
