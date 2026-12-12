import { Suspense, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, ChevronRight, Github } from 'lucide-react';
import { ToolGlyph } from '../components/Glyph';
import { glyphFor } from '../lib/glyphs';
import ToolCard from '../components/ToolCard';
import { CATEGORY_MAP, TOOL_MAP, relatedTools } from '../lib/catalog';
import { toolContent } from '../lib/tool-content';
import { useApp } from '../lib/store';
import { TOOL_COMPONENTS } from '../tools';
import NotFoundPage from './NotFound';

const GITHUB_URL = 'https://github.com/deepbat/toolatlas';

function ToolSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading tool">
      <div className="h-40 animate-pulse border-2 border-line bg-surface/60" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-24 animate-pulse border-2 border-line bg-surface/60" />
        <div className="h-24 animate-pulse border-2 border-line bg-surface/60" />
      </div>
    </div>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b-2 border-line">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-4 text-left">
        <span className="text-[14px] font-bold">{q}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="pb-4 text-[13.5px] leading-relaxed text-muted">{a}</p>}
    </div>
  );
}

export default function ToolPage() {
  const { toolId } = useParams();
  const tool = toolId ? TOOL_MAP[toolId] : undefined;
  const { recordVisit } = useApp();

  useEffect(() => {
    if (tool) recordVisit(tool.id);
  }, [tool, recordVisit]);

  if (!tool) return <NotFoundPage />;

  const category = CATEGORY_MAP[tool.category];
  const Component = TOOL_COMPONENTS[tool.id];
  const related = relatedTools(tool);
  const content = toolContent(tool);

  return (
    <div>
      {/* hero */}
      <section className="border-b-2 border-line">
        <div className="container-page grid gap-10 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:py-14">
          <div>
            <nav aria-label="Breadcrumb" className="label-strong flex flex-wrap items-center gap-1.5 text-muted">
              <Link to="/" className="hover:text-accent">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <Link to="/pdf-tools" className="hover:text-accent">PDF tools</Link>
              <ChevronRight className="h-3 w-3" />
              <Link to={`/pdf-tools/${category.id}/`} className="hover:text-accent">{category.name}</Link>
            </nav>
            <div className="mt-5 flex items-start gap-4">
              <ToolGlyph tool={tool} accent={category.accent} className="h-14 w-14 shrink-0" emojiClassName="text-[26px]" />
              <div className="min-w-0">
                <h1 className="text-[30px] leading-[0.98] sm:text-[44px]">{tool.name}</h1>
                <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted sm:text-[15px]">{content.tagline}</p>
              </div>
            </div>
            <ul className="mt-6 space-y-2.5">
              {content.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-[13.5px] font-semibold">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="brut bg-[rgb(var(--raised))] p-6">
            <h2 className="label-strong text-muted">At a glance</h2>
            <dl className="mt-3 space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between gap-3 border-b border-line/30 pb-2">
                <dt className="text-muted">Collection</dt>
                <dd className="font-bold">{category.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-line/30 pb-2">
                <dt className="text-muted">Where it runs</dt>
                <dd className="font-bold">In your browser</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-line/30 pb-2">
                <dt className="text-muted">Uploads</dt>
                <dd className="font-bold">None</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Account needed</dt>
                <dd className="font-bold">No</dd>
              </div>
            </dl>
            <a href="#tool" className="btn-yellow mt-5 w-full">Open the tool</a>
            <a
              href={`${GITHUB_URL}/issues/new?title=${encodeURIComponent(`[${tool.id}] `)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-label text-muted hover:text-accent"
            >
              <Github className="h-3.5 w-3.5" /> Report an issue
            </a>
          </div>
        </div>
      </section>

      {/* the tool itself */}
      <section id="tool" className="scroll-mt-24">
        <div className={`container-page py-8 ${tool.layout === 'full' ? 'max-w-[1500px]' : tool.layout === 'wide' ? 'max-w-[1200px]' : 'max-w-[980px]'}`}>
          <p className="mb-4 inline-block border-2 border-line bg-[rgb(var(--yellow))] px-3 py-1.5 text-[11px] font-bold text-[#111]">
            100% local processing · your inputs and files are not uploaded
          </p>
          {content.notice && (
            <p className="mb-4 border-2 border-line bg-raised px-3 py-2 text-[12px] font-semibold">{content.notice}</p>
          )}
          <Suspense fallback={<ToolSkeleton />}>
            {Component ? <Component key={tool.id} /> : <ToolSkeleton />}
          </Suspense>
        </div>
      </section>

      {/* feature blocks */}
      <section className="border-t-2 border-line bg-raised">
        <div className="container-page py-14">
          <h2 className="text-3xl font-black sm:text-4xl">{tool.name}, in practice</h2>
          <div className="mt-10 space-y-12">
            {content.features.map((feature, i) => (
              <div key={feature.title} className={`grid items-center gap-6 lg:grid-cols-2 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                <div className="brut bg-surface p-8">
                  <div className="flex flex-wrap gap-2">
                    {content.bullets.map((b) => (
                      <span key={b} className="chip !bg-[rgb(var(--surface))]">{b.split(' ').slice(0, 3).join(' ')}</span>
                    ))}
                  </div>
                  <div className="mt-6 grid grid-cols-4 gap-2">
                    {[tool, ...related].slice(0, 4).map((t) => (
                      <span key={t.id} className="grid aspect-square place-items-center rounded-md border-2 border-line bg-bg text-[18px]">
                        {glyphFor(t)}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-black sm:text-2xl">{feature.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{feature.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* how to */}
      <section className="border-t-2 border-line">
        <div className="container-page py-14">
          <h2 className="text-3xl font-black sm:text-4xl">How to use {tool.name}</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              ['Open your file', 'Drop it into the box above, or click to choose it. The file is opened on this device and never uploaded.'],
              ['Set the options', 'Only the choices that matter for this job are shown, with a short note on what each one does.'],
              ['Download the result', 'The file is built in the browser and saved straight to your downloads. Keep the original until you have checked it.'],
            ].map(([title, body], i) => (
              <li key={title} className="brut p-5">
                <span className="label-strong text-accent">Step {i + 1}</span>
                <h3 className="mt-2 text-[15px] font-extrabold">{title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* good to know */}
      <section className="border-t-2 border-line bg-raised">
        <div className="container-page py-14">
          <h2 className="text-3xl font-black sm:text-4xl">Good to know before you start</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {content.notes.map((note) => (
              <div key={note.title} className="brut bg-surface p-5">
                <h3 className="text-[14px] font-extrabold">{note.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{note.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* faq */}
      <section className="border-t-2 border-line">
        <div className="container-page max-w-3xl py-14">
          <h2 className="text-3xl font-black sm:text-4xl">Frequently asked questions</h2>
          <p className="mt-2 text-[13px] text-muted">Common questions about {tool.name}. Anything else, use the contact page.</p>
          <div className="mt-6 border-t-2 border-line">
            {[
              ...content.faqs,
              { q: 'Is it free?', a: 'Yes. Every tool on this site is free and needs no account.' },
              { q: 'Do you upload my file?', a: 'No. The file is opened, changed and saved in your browser. Nothing is sent to a server.' },
            ].map((faq) => <Faq key={faq.q} q={faq.q} a={faq.a} />)}
          </div>
        </div>
      </section>

      {/* related */}
      <section className="border-t-2 border-line bg-raised">
        <div className="container-page py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-black sm:text-3xl">Next step</h2>
            <Link to={`/pdf-tools/${category.id}/`} className="label-strong inline-flex items-center gap-1.5 text-accent hover:gap-2.5">
              More in {category.name} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => <ToolCard key={item.id} tool={item} />)}
          </div>
        </div>
      </section>
    </div>
  );
}

