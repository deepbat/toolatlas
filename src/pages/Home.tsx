import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck, Upload, Wifi } from 'lucide-react';
import { CATEGORY_MAP, POPULAR_TOOLS, TOOLS } from '../lib/catalog';
import { ToolGlyph } from '../components/Glyph';

const QUICK = [
  ['Compress', 'pdf-compress'],
  ['Edit', 'pdf-editor'],
  ['Sign', 'pdf-sign'],
  ['Merge', 'pdf-merge'],
  ['Convert', 'pdf-converter'],
  ['Split', 'pdf-split'],
] as const;

function routeForFile(name: string): string {
  const ext = (name.split('.').pop() ?? '').toLowerCase();
  if (ext === 'pdf') return '/tools/pdf-editor/';
  if (ext === 'docx') return '/tools/word-to-pdf/';
  if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') return '/tools/excel-to-pdf/';
  if (ext === 'pptx') return '/tools/ppt-to-pdf/';
  if (ext === 'epub') return '/tools/epub-to-pdf/';
  if (ext === 'mobi') return '/tools/mobi-to-pdf/';
  if (['jpg', 'jpeg', 'png', 'webp', 'tif', 'tiff', 'heic', 'heif'].includes(ext)) return `/tools/${ext === 'jpeg' ? 'jpg' : ext === 'tif' ? 'tiff' : ext === 'heif' ? 'heic' : ext}-to-pdf/`;
  return '/tools/pdf-converter/';
}

const FEATURES = [
  {
    title: 'Every tool runs on your device',
    body: 'Most PDF sites take your file, work on a server and delete it later. Here the file is opened, changed and saved in the tab you are already looking at. Nothing is uploaded, so nothing can be kept, reviewed or leaked.',
    points: ['No upload and no queue', 'Works with the network off', 'Close the tab and the file is gone'],
  },
  {
    title: 'A real PDF editor, not a form filler',
    body: 'Change the words that are already on the page in their own font and size, add text, pictures, highlights and shapes, sign it, and reorder or delete pages. Scans are handled too: add text on top, or run OCR first and edit the result.',
    points: ['Edit existing text in place', 'Annotate, sign and rearrange pages', 'OCR for scanned paper'],
  },
  {
    title: 'Conversions that keep what matters',
    body: 'Word and Excel files become vector PDFs with embedded fonts and selectable text, including Hindi and Punjabi. PDFs go back out to Word, Excel, PowerPoint, images or Markdown. Each converter tells you exactly what it keeps and what it leaves behind.',
    points: ['Selectable text, embedded fonts', 'Print areas and column widths kept', 'Honest notes on every limitation'],
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [drag, setDrag] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const openFile = (file: File | undefined) => {
    if (!file) return;
    navigate(routeForFile(file.name));
  };

  return (
    <div>
      {/* hero */}
      <section className="container-page pt-14 pb-10 text-center sm:pt-20">
        <p className="label-strong inline-block border-2 border-line bg-[rgb(var(--yellow))] px-3 py-1 text-[#111]">Free · No account · Nothing uploaded</p>
        <h1 className="mx-auto mt-6 max-w-4xl text-[34px] leading-[0.95] sm:text-[56px] lg:text-[68px]">
          Print or PDF any web page
          <br />
          <span className="text-accent">without the ads.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
          Then edit, sign, compress or convert it. Every file is handled in your browser, so it stays on your device.
        </p>
      </section>

      {/* two entry cards */}
      <section className="container-page grid gap-5 pb-14 lg:grid-cols-2">
        <div className="brut flex flex-col p-6 sm:p-8">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-line bg-[rgb(var(--yellow))]">
            <span className="text-[22px]" aria-hidden="true">🌐</span>
          </div>
          <h2 className="mt-4 text-center text-xl font-extrabold sm:text-2xl">Clean up a web page</h2>
          <p className="mt-1 text-center text-[13px] text-muted">Paste a link to get the page without the clutter.</p>
          <form
            className="mt-5 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/clean-a-web-page/${url.trim() ? `?url=${encodeURIComponent(url.trim())}` : ''}`);
            }}
          >
            <input
              className="min-w-0 flex-1 border-2 border-line bg-surface px-3 py-2.5 text-sm"
              placeholder="https://example.com/article"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-label="Web page address"
            />
            <button type="submit" className="btn-yellow !py-2.5">Go</button>
          </form>
          <p className="mt-4 text-center text-[12px] leading-relaxed text-muted">
            Your browser fetches the page itself. If the site blocks that, you choose whether to send the link to a public proxy.
            Ads, menus and cookie bars are removed, then you print it or save it as a PDF.
          </p>
        </div>

        <div
          className={`brut flex flex-col p-6 transition sm:p-8 ${drag ? 'bg-[rgb(var(--yellow)/0.25)]' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); openFile(e.dataTransfer.files?.[0]); }}
        >
          <div className="mx-auto flex gap-1" aria-hidden="true">
            {['PDF', 'DOC', 'XLS', 'PPT', 'JPG'].map((k) => (
              <span key={k} className="chip !bg-[rgb(var(--surface))] !text-[9px]">{k}</span>
            ))}
          </div>
          <h2 className="mt-4 text-center text-xl font-extrabold sm:text-2xl">Work with a file</h2>
          <p className="mt-1 text-center text-[13px] text-muted">PDFs, Word, Excel, PowerPoint and images.</p>
          <div className="mt-5 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
            <button type="button" className="btn-white" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" /> Choose a file
            </button>
            <span className="text-[12px] text-muted">or drop it here</span>
            <input ref={fileRef} type="file" className="hidden" onChange={(e) => { openFile(e.target.files?.[0]); e.target.value = ''; }} />
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1">
            {QUICK.map(([label, id]) => (
              <Link key={id} to={`/tools/${id}/`} className="text-[13px] font-bold text-accent hover:underline">{label}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* facts strip */}
      <section className="border-y-2 border-line bg-raised">
        <div className="container-page grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [<ShieldCheck key="s" className="h-4 w-4" />, 'Nothing uploaded', 'Files stay on your device'],
            [<Wifi key="w" className="h-4 w-4" />, 'Works offline', 'Install it and keep using it'],
            [<Check key="c" className="h-4 w-4" />, 'No account', 'No sign-up, no limits, no email'],
            [<ArrowRight key="a" className="h-4 w-4" />, `${TOOLS.length} tools`, 'Every one free, every one local'],
          ].map(([icon, title, sub], i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md border-2 border-line bg-surface">{icon}</span>
              <div>
                <p className="text-[13px] font-extrabold uppercase tracking-tight">{title}</p>
                <p className="text-[12px] text-muted">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* popular tools */}
      <section className="container-page py-16">
        <h2 className="text-3xl font-black sm:text-4xl">Popular PDF tools</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">Everything you need to work with PDFs in one place: compress, convert, edit, merge and sign.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_TOOLS.map((tool) => {
            const category = CATEGORY_MAP[tool.category];
            return (
              <Link key={tool.id} to={`/tools/${tool.id}/`} className="brut brut-hover flex flex-col p-5">
                <ToolGlyph tool={tool} accent={category.accent} className="h-11 w-11" emojiClassName="text-[20px]" />
                <h3 className="mt-4 text-[15px] font-extrabold">{tool.name}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{tool.description}</p>
              </Link>
            );
          })}
        </div>
        <div className="mt-8">
          <Link to="/pdf-tools" className="btn-black">See all {TOOLS.length} tools <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* everything else */}
      <section className="border-t-2 border-line">
        <div className="container-page py-16">
          <h2 className="text-3xl font-black sm:text-4xl">Everything Deepak&apos;s Tool does</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            PDF tools built around one idea: give people cleaner documents without handing their files to a server.
          </p>
          <div className="mt-12 space-y-16">
            {FEATURES.map((feature, i) => (
              <div key={feature.title} className={`grid items-center gap-8 lg:grid-cols-2 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                <div className="brut bg-[rgb(var(--raised))] p-8">
                  <div className="grid grid-cols-3 gap-3">
                    {['🗜️', '✍️', '🖋️', '📊', '🔎', '🔒', '📑', '🧩', '🔓'].map((g, j) => (
                      <span key={j} className="grid aspect-square place-items-center rounded-md border-2 border-line bg-surface text-[22px]">{g}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-black">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{feature.body}</p>
                  <ul className="mt-5 space-y-2">
                    {feature.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-[13px] font-semibold">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* closing band */}
      <section className="border-t-2 border-line bg-[rgb(var(--yellow))]">
        <div className="container-page flex flex-col items-center gap-4 py-14 text-center text-[#111]">
          <h2 className="text-3xl font-black sm:text-4xl">Start with the file in front of you.</h2>
          <p className="max-w-xl text-sm font-semibold">Drop it on any tool. Nothing is uploaded, nothing is kept, and nothing needs an account.</p>
          <Link to="/pdf-tools" className="btn-black">Browse the tools <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}
