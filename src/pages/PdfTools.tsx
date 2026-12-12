import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES, TOOLS, toolsByCategory } from '../lib/catalog';
import { ToolGlyph } from '../components/Glyph';
import type { CategoryId } from '../lib/types';

function ToolCard({ id }: { id: string }) {
  const tool = TOOLS.find((t) => t.id === id)!;
  const category = CATEGORIES.find((c) => c.id === tool.category)!;
  return (
    <Link to={`/tools/${tool.id}/`} className="brut brut-hover flex gap-3 p-4">
      <ToolGlyph tool={tool} accent={category.accent} className="h-10 w-10" emojiClassName="text-[18px]" />
      <span className="min-w-0">
        <span className="block text-[14px] font-extrabold">{tool.name}</span>
        <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{tool.description}</span>
      </span>
    </Link>
  );
}

export default function PdfToolsPage({ sectionId }: { sectionId?: CategoryId }) {
  if (sectionId) {
    const category = CATEGORIES.find((c) => c.id === sectionId);
    if (!category) return null;
    const tools = toolsByCategory(category.id);
    return (
      <div className="container-page py-12">
        <nav aria-label="Breadcrumb" className="label-strong text-muted">
          <Link to="/pdf-tools" className="hover:text-accent">PDF tools</Link> / {category.name}
        </nav>
        <h1 className="mt-4 text-4xl font-black sm:text-5xl">{category.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{category.description}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => <ToolCard key={tool.id} id={tool.id} />)}
        </div>
        <div className="mt-10">
          <Link to="/pdf-tools" className="btn-white">All PDF tools <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-black sm:text-5xl">PDF tools</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        Free tools to edit, convert, merge, compress, split and sign PDFs. They work in your browser with nothing to install,
        and your files are never uploaded, so there is nothing to delete afterwards.
      </p>
      <div className="mt-12 space-y-12">
        {CATEGORIES.map((category) => {
          const tools = toolsByCategory(category.id);
          if (!tools.length) return null;
          return (
            <section key={category.id} id={category.id}>
              <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-line pb-2">
                <h2 className="text-2xl font-black">{category.name}</h2>
                <Link to={`/pdf-tools/${category.id}/`} className="label-strong text-accent hover:underline">
                  {tools.length} tool{tools.length === 1 ? '' : 's'} →
                </Link>
              </div>
              <p className="mt-2 text-[13px] text-muted">{category.description}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => <ToolCard key={tool.id} id={tool.id} />)}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
