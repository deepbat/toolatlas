import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Note, Panel } from '../../components/ui';
import { CATEGORY_MAP, TOOLS } from '../../lib/catalog';
import { ToolGlyph } from '../../components/Glyph';
import { formatBytes } from '../../lib/utils';

const FROM_PDF = ['pdf-to-word', 'pdf-to-excel', 'pdf-to-jpg', 'pdf-to-ppt', 'pdf-to-markdown'];
const TO_PDF = ['word-to-pdf', 'excel-to-pdf', 'ppt-to-pdf', 'jpg-to-pdf', 'png-to-pdf', 'webp-to-pdf', 'tiff-to-pdf', 'heic-to-pdf', 'epub-to-pdf', 'mobi-to-pdf'];

const KIND: Record<string, string> = {
  pdf: 'PDF',
  doc: 'Word', docx: 'Word', rtf: 'Rich text', odt: 'OpenDocument text',
  xls: 'Excel', xlsx: 'Excel', csv: 'CSV', ods: 'OpenDocument sheet',
  ppt: 'PowerPoint', pptx: 'PowerPoint', odp: 'OpenDocument slides',
  jpg: 'JPG image', jpeg: 'JPG image', png: 'PNG image', webp: 'WebP image', tif: 'TIFF image', tiff: 'TIFF image', heic: 'HEIC photo', heif: 'HEIC photo',
  epub: 'EPUB book', mobi: 'MOBI book',
};

export default function PdfConverter() {
  const [file, setFile] = useState<File | null>(null);
  const ext = file ? (file.name.split('.').pop() ?? '').toLowerCase() : '';
  const kind = KIND[ext] ?? 'file';
  const suggestions = !file ? [] : ext === 'pdf' ? FROM_PDF : TO_PDF.filter((id) => id.startsWith(ext) || (ext === 'jpeg' && id === 'jpg-to-pdf') || (ext === 'tif' && id === 'tiff-to-pdf') || (ext === 'heif' && id === 'heic-to-pdf'));

  const card = (id: string) => {
    const tool = TOOLS.find((t) => t.id === id);
    if (!tool) return null;
    const category = CATEGORY_MAP[tool.category];
    return (
      <Link key={id} to={`/tools/${tool.id}/`} className="group flex gap-3 border border-line bg-surface p-3 transition hover:border-accent">
        <ToolGlyph tool={tool} accent={category.accent} className="h-10 w-10" emojiClassName="text-[18px]" />
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{tool.name}</span>
          <span className="mt-0.5 block text-[11px] leading-snug text-muted">{tool.description}</span>
        </span>
      </Link>
    );
  };

  return (
    <div className="space-y-4">
      <Panel title="1. Drop the file you have" description="The file is inspected on this device only. Nothing is uploaded.">
        <label className="block cursor-pointer border border-dashed border-line bg-raised/30 p-8 text-center">
          <input type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f); e.target.value = ''; }} />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-label">{file ? file.name : 'Drop a file or browse'}</span>
          <span className="mt-1 block text-[11px] text-muted">PDF, Word, Excel, PowerPoint, images or an ebook</span>
        </label>
        {file && <p className="mt-3 text-sm text-muted">Detected {kind} · {formatBytes(file.size)}</p>}
      </Panel>

      {file && (
        <Panel title="2. Pick the conversion" description={suggestions.length ? `Tools that take ${kind} files:` : 'No converter matches that file type yet.'}>
          {suggestions.length ? <div className="grid gap-3 sm:grid-cols-2">{suggestions.map(card)}</div> : <Note>Try one of the image converters below, or open the PDF tools list.</Note>}
        </Panel>
      )}

      <Panel title="From PDF">
        <div className="grid gap-3 sm:grid-cols-2">{FROM_PDF.map(card)}</div>
      </Panel>
      <Panel title="To PDF">
        <div className="grid gap-3 sm:grid-cols-2">{TO_PDF.map(card)}</div>
      </Panel>
    </div>
  );
}
