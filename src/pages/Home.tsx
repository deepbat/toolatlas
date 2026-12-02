import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Mail, Plus, Search } from 'lucide-react';
import { CATEGORY_MAP, TOOL_MAP } from '../lib/catalog';
import { matchingTools, storeTransfer } from '../lib/platform';
import type { ToolMeta } from '../lib/types';
import { ToolGlyph } from '../components/Glyph';

interface Drawer {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  ids: string[];
}


const DRAWERS: Drawer[] = [
  {
    id: 'portal',
    num: '01',
    title: 'Portal & Print',
    subtitle: 'Exact KB limits, PVC cards, clean phone scans, passport sheets and real PDF editing.',
    ids: [
      'pvc-card-maker',
      'doc-flatten-print',
      'image-target-size',
      'passport-photo',
      'signature-maker',
      'pdf-editor',
      'pdf-compare',
      'pdf-form-filler',
      'pdf-background',
    ],
  },
  {
    id: 'privacy',
    num: '02',
    title: 'Privacy Shield & Local Files',
    subtitle: 'True PDF redaction, ID masking, face pixelation, EXIF scrubbing, on-device OCR and batch file prep.',
    ids: [
      'pdf-redaction-verify',
      'id-masker',
      'photo-pixelator',
      'remove-exif',
      'image-ocr',
      'file-converter',
      'bulk-renamer',
    ],
  },
  {
    id: 'india',
    num: '03',
    title: 'India Desk',
    subtitle: 'State-wise Bigha/Kanal, CTS-2010 cheque alignment, exam age limits, UPI QR and tax checks.',
    ids: [
      'land-area-india',
      'cheque-overlay',
      'exam-age-eligibility',
      'upi-qr',
      'income-tax-india',
      'gst-pan-validator',
      'number-to-words-inr',
    ],
  },
  {
    id: 'studio',
    num: '04',
    title: 'Clever Studio',
    subtitle: 'Distinctive, out-of-the-box utilities you will not find on generic tool sites.',
    ids: [
      'wifi-poster',
      'screenshot-mockup',
      'subscription-burn',
    ],
  },
  {
    id: 'pdf-suite',
    num: '05',
    title: 'PDF Suite',
    subtitle: 'Merge, split, compress, convert, OCR, trim, rotate, watermark, sign, reorder, number, crop, flatten, protect, repair and convert PDFs, entirely on your device.',
    ids: ['pdf-merge', 'pdf-split', 'pdf-compress', 'pdf-to-images', 'image-to-pdf', 'pdf-extract-text', 'pdf-to-word', 'word-to-pdf', 'excel-to-pdf', 'pdf-ocr', 'pdf-delete-pages', 'pdf-page-organiser', 'pdf-rotate', 'pdf-crop', 'pdf-header-footer', 'pdf-watermark', 'pdf-sign', 'pdf-bates', 'pdf-nup', 'pdf-booklet', 'pdf-flatten', 'pdf-protect', 'pdf-unlock', 'pdf-repair'],
  },
];


const FILE_KINDS = ['PDF', 'IMAGE', 'CSV', 'DOC', 'XLSX', 'TEXT', 'JSON', 'ZIP'];

const MOST_USED = [
  'pdf-editor', 'pdf-merge', 'pdf-compress', 'pdf-split', 'image-target-size', 'passport-photo',
  'pvc-card-maker', 'pdf-unlock', 'image-to-pdf', 'pdf-to-word', 'image-ocr', 'income-tax-india',
];

function ToolTile({ tool }: { tool: ToolMeta }) {
  const category = CATEGORY_MAP[tool.category];
  return (
    <Link to={`/tools/${tool.id}/`} className="brut brut-hover tool-tile group">
      <div className="flex items-start gap-3">
        <ToolGlyph tool={tool} accent={category.accent} className="h-10 w-10 shrink-0 rounded-md" emojiClassName="text-[20px]" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-extrabold leading-tight text-fg">{tool.name}</h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted">{tool.description}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-fg" aria-hidden="true" />
      </div>
    </Link>
  );
}

export default function HomePage() {
  const nav = useNavigate();
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [matches, setMatches] = useState<ToolMeta[]>([]);
  const [query, setQuery] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setDroppedFile(file);
    setMatches(matchingTools(file));
  };

  const openWithFile = async (toolId: string) => {
    if (!droppedFile) {
      nav(`/tools/${toolId}/`);
      return;
    }
    const token = await storeTransfer(toolId, droppedFile);
    nav(`/tools/${toolId}/?handoff=${token}`);
  };

  const normalizedQuery = query.trim().toLowerCase();
  const popular = MOST_USED.map((id) => TOOL_MAP[id]).filter(Boolean);

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-8 px-4 pb-16 pt-4 sm:space-y-12 sm:px-8 sm:pt-12">
      <section className="space-y-3 sm:space-y-6">
        <div className="chip normal-case max-sm:!hidden" style={{ background: 'rgb(var(--yellow))', color: '#111' }}>
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
          Runs in your browser
        </div>
        <div>
          <h1 className="text-[clamp(36px,9vw,84px)]">Everything you need.</h1>
          <p className="mt-2 text-[clamp(18px,4vw,34px)] font-black uppercase leading-none tracking-tight">
            Right in your <span className="mark-yellow">browser.</span>
          </p>
        </div>
        <p className="hidden max-w-xl text-[17px] sm:block lg:hidden leading-snug text-soft">
          PDFs. Images. Calculators. Forms. <strong className="text-fg">All processed directly inside your browser</strong>, your files never leave this device.
        </p>
        <div className="hidden flex-wrap gap-3 sm:flex lg:hidden">
          <Link to="/tools" className="btn-yellow">Browse all tools</Link>
          <Link to="/contact" className="btn-white"><Mail className="h-4 w-4" aria-hidden="true" />Contact</Link>
        </div>
      </section>

      <nav aria-label="Categories" className="-mt-3 space-y-2 sm:mt-0 sm:space-y-3">
        <p className="mono text-[11px] font-bold uppercase tracking-wide text-muted">Categories</p>
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 sm:grid-cols-5">
          {DRAWERS.map((d) => (
            <a key={d.id} href={`#drawer-${d.id}`} className="brut brut-hover flex min-h-[44px] items-center gap-2 p-2.5 text-fg">
              <span className="mono text-[11px] font-bold">{d.num}</span>
              <span className="min-w-0 flex-1 text-[13px] font-black leading-tight">{d.title}</span>
              <span className="text-[11px] font-bold text-muted">{d.ids.length}</span>
            </a>
          ))}
        </div>
      </nav>

      <section
        aria-label="Drop a file"
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files?.[0]); }}
        className={`drop-card ${dragActive ? 'is-over' : ''}`}
      >
        <div className="drop-plus"><Plus className="h-9 w-9" strokeWidth={3} aria-hidden="true" /></div>
        <h2 className="mt-5 text-[clamp(28px,5vw,40px)] font-black uppercase leading-none tracking-tight">
          {droppedFile ? droppedFile.name : 'Drop anything'}
        </h2>
        <p className="mt-2 text-lg font-bold">
          {droppedFile ? 'Pick a matching tool below.' : 'Drop a PDF, photo, or CSV here. We\u2019ll figure out what it is.'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {FILE_KINDS.map((k) => <span key={k} className="chip">{k}</span>)}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="btn-black" onClick={() => inputRef.current?.click()}>Choose file</button>
          <span className="mono flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide">
            <span className="h-2 w-2 rounded-full border-2 border-black bg-emerald-400" aria-hidden="true" />
            Nothing leaves this device
          </span>
        </div>
        <input ref={inputRef} type="file" className="sr-only" onChange={(e) => handleFile(e.target.files?.[0])} />

        {droppedFile && (
          <div className="mt-5 space-y-3 rounded-lg border-2 border-black bg-white/80 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold">Ready for {droppedFile.name}</p>
              <button type="button" onClick={() => { setDroppedFile(null); setMatches([]); }} className="text-xs font-bold underline">Clear file</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {matches.length > 0 ? matches.map((tool) => (
                <button key={tool.id} type="button" onClick={() => void openWithFile(tool.id)} className="btn-white !px-3 !py-1.5 !text-sm">
                  {tool.name}<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )) : (
                <p className="text-sm">No local tool matches this file type yet. Choose a tool directly below.</p>
              )}
            </div>
          </div>
        )}
      </section>

      {!normalizedQuery && (
      <section className="space-y-4">
        <div>
          <p className="mono text-[11px] font-bold uppercase tracking-wide text-muted">Most used</p>
          <h2 className="text-2xl font-black">The tools people reach for every day</h2>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((tool) => <ToolTile key={tool.id} tool={tool} />)}
        </div>
      </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:w-auto sm:min-w-[340px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by job (bigha, cheque, redact, pvc)"
            aria-label="Filter curated tools"
            className="w-full py-2.5 pl-10 pr-4 text-sm text-fg"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {DRAWERS.map((d) => (
            <a key={d.id} href={`#drawer-${d.id}`} className="chip hover:bg-[rgb(var(--yellow))] hover:text-black">{d.num} {d.title}</a>
          ))}
        </div>
      </div>

      <div className="space-y-10">
        {DRAWERS.map((drawer, index) => {
          const items = drawer.ids
            .map((id) => TOOL_MAP[id])
            .filter(Boolean)
            .filter((t) => !normalizedQuery || `${t.name} ${t.description} ${t.keywords.join(' ')}`.toLowerCase().includes(normalizedQuery));
          if (!items.length) return null;
          const hues = ['--cat-pdf', '--cat-generators', '--cat-converters', '--cat-image', '--cat-productivity'];
          return (
            <section key={drawer.id} id={`drawer-${drawer.id}`} className="cat-block scroll-mt-6" style={{ ['--c' as string]: `var(${hues[index % hues.length]})` }}>
              <div className="cat-block-head">
                <span className="num-tag">{drawer.num}</span>
                <div className="min-w-0">
                  <h2 className="text-xl font-black leading-tight">{drawer.title}</h2>
                  <p className="text-[13px] leading-snug text-soft">{drawer.subtitle}</p>
                </div>
              </div>
              <div className="grid gap-3.5 p-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((tool) => <ToolTile key={tool.id} tool={tool} />)}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
