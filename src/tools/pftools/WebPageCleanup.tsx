import { useState } from 'react';
import DOMPurify from 'dompurify';
import { Button, Note, Panel } from '../../components/ui';
import { openPrintView } from '../pdfsuite/office2pdf';
import { Failure } from '../studio/kit';

const PROXIES = [
  (url: string) => url,
  (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  (url: string) => `https://corsproxy.io/?url=${encodeURIComponent(url)}`,
];

const JUNK = /(^|[-_\s])(ad|ads|advert|banner|promo|sponsor|sidebar|nav|navbar|menu|footer|header|comment|comments|share|social|subscribe|newsletter|popup|modal|cookie|related|recommended|breadcrumb|pagination|toolbar|skip)([-_\s]|$)/i;

function cleanHtml(raw: string, baseUrl: string): { title: string; html: string } {
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  const base = doc.createElement('base');
  base.href = baseUrl;
  doc.head?.appendChild(base);
  doc.querySelectorAll('script,style,noscript,iframe,svg,form,video,audio,canvas,object,embed').forEach((el) => el.remove());
  const candidate =
    doc.querySelector('article') ??
    doc.querySelector('main') ??
    doc.querySelector('[role="main"]') ??
    doc.querySelector('#content, .content, #main, .post, .entry-content') ??
    doc.body;
  const title = (doc.querySelector('h1')?.textContent ?? doc.title ?? '').replace(/\s+/g, ' ').trim();
  if (!candidate) return { title, html: '' };
  candidate.querySelectorAll('nav,aside,footer,header,form,button').forEach((el) => el.remove());
  candidate.querySelectorAll('*').forEach((el) => {
    const marker = `${el.id} ${el.className}`;
    if (typeof el.className === 'string' && JUNK.test(marker)) el.remove();
  });
  candidate.querySelectorAll('a').forEach((a) => {
    try { a.href = new URL(a.getAttribute('href') ?? '', baseUrl).href; } catch { /* keep as-is */ }
    a.removeAttribute('target');
  });
  candidate.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') ?? img.getAttribute('data-src') ?? '';
    if (!src) { img.remove(); return; }
    try { img.src = new URL(src, baseUrl).href; } catch { /* keep */ }
    img.removeAttribute('srcset');
    img.removeAttribute('loading');
  });
  candidate.querySelectorAll('h1').forEach((h, i) => { if (i > 0) h.outerHTML = `<h2>${h.innerHTML}</h2>`; });
  const html = DOMPurify.sanitize(candidate.innerHTML, { FORBID_TAGS: ['style', 'form', 'input', 'script'], FORBID_ATTR: ['style', 'onerror', 'onload'] });
  return { title, html };
}

const PRINT_CSS = `<style>
:root{color-scheme:light}
body{margin:0;padding:32px;font:16px/1.6 Georgia,'Times New Roman',serif;color:#111;background:#fff;max-width:760px;margin:0 auto}
h1{font-size:28px;line-height:1.2;margin:0 0 16px}h2{font-size:20px;margin:24px 0 8px}h3{font-size:17px;margin:20px 0 6px}
p,li{margin:0 0 10px}img{max-width:100%;height:auto}figure{margin:16px 0}
a{color:#1a3fd0;text-decoration:underline}
blockquote{margin:16px 0;padding-left:14px;border-left:3px solid #ccc;color:#333}
pre,code{font:13px/1.5 ui-monospace,monospace;background:#f4f4f4;padding:2px 4px}
hr{border:0;border-top:1px solid #ddd;margin:20px 0}
@media print{body{padding:0;max-width:none}a{color:#000}}
</style>`;

export default function WebPageCleanup({ initialUrl = '' }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [pasted, setPasted] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState<{ title: string; html: string; url: string; via: string } | null>(null);

  const load = async () => {
    const raw = url.trim();
    if (!raw) return;
    const target = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setBusy(true); setError(''); setPage(null);
    let lastError = '';
    for (const proxy of PROXIES) {
      try {
        const res = await fetch(proxy(target), { headers: { Accept: 'text/html,application/xhtml+xml' } });
        if (!res.ok) { lastError = `The page answered ${res.status}.`; continue; }
        const text = await res.text();
        if (text.length < 200) { lastError = 'The page came back empty.'; continue; }
        const cleaned = cleanHtml(text, target);
        if (!cleaned.html.trim()) { lastError = 'No readable article was found on that page.'; continue; }
        setPage({ ...cleaned, url: target, via: proxy === PROXIES[0] ? 'direct' : 'proxy' });
        setBusy(false);
        return;
      } catch (e) {
        lastError = e instanceof Error ? e.message : 'The page could not be reached.';
      }
    }
    setError(`${lastError || 'The page could not be reached.'} Many sites block a browser from reading them directly. Try again, or paste the page's HTML below.`);
    setShowPaste(true);
    setBusy(false);
  };

  const usePasted = () => {
    if (!pasted.trim()) return;
    const cleaned = cleanHtml(pasted, url.trim() || 'https://example.com/');
    if (!cleaned.html.trim()) { setError('No readable content was found in the pasted HTML.'); return; }
    setPage({ ...cleaned, url: url.trim(), via: 'pasted' });
    setError('');
  };

  const save = () => {
    if (!page) return;
    const body = `<article>${page.title ? `<h1>${page.title}</h1>` : ''}${page.html}</article>`;
    void openPrintView(page.title || 'Clean page', PRINT_CSS, body);
  };

  return (
    <div className="space-y-4">
      <Panel title="Clean up a web page" description="Paste a link to get the page without the clutter, then print it or save it as a PDF.">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="min-w-0 flex-1 border border-line bg-surface px-4 py-3 text-sm"
            placeholder="https://example.com/article"
            value={url}
            inputMode="url"
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') void load(); }}
            aria-label="Page address"
          />
          <Button type="button" onClick={() => void load()} disabled={busy || !url.trim()}>{busy ? 'Reading…' : 'Go'}</Button>
        </div>
        <div className="mt-3"><Failure error={error} /></div>
        {showPaste && (
          <div className="mt-4">
            <label className="label-strong text-muted" htmlFor="paste-html">Paste the page HTML instead</label>
            <textarea id="paste-html" value={pasted} onChange={(e) => setPasted(e.target.value)} className="mt-2 h-32 w-full border border-line bg-surface p-3 font-mono text-[11px]" placeholder="<html>…</html>" />
            <Button type="button" variant="secondary" className="mt-2" onClick={usePasted} disabled={!pasted.trim()}>Clean this HTML</Button>
          </div>
        )}
        <p className="mt-3 text-[11px] text-muted">
          {page?.via === 'direct'
            ? 'The page was read directly by your browser.'
            : page?.via === 'proxy'
              ? 'This site does not let a browser read it directly, so the page was fetched through a public CORS proxy. The cleaning and the PDF happen here.'
              : 'Your browser cannot read most sites directly. When it cannot, the page is fetched through a public CORS proxy; the cleaning and the PDF still happen on this device.'}
        </p>
      </Panel>

      {page && (
        <Panel title="Preview" description={page.title || page.url}>
          <div className="max-h-[60vh] overflow-auto border border-line bg-white p-6 text-[15px] leading-relaxed text-black [&_a]:text-blue-700 [&_a]:underline [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-semibold [&_img]:my-3 [&_img]:max-w-full [&_li]:mb-1 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
            {page.title && <h1>{page.title}</h1>}
            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(page.html) }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" onClick={save}>Print or save as PDF</Button>
            <Button type="button" variant="secondary" onClick={() => { setPage(null); setUrl(''); }}>Start over</Button>
          </div>
        </Panel>
      )}

      {!page && (
        <Note>Ads, menus, sidebars, comment sections and cookie bars are removed, and the article is re-set in a clean reading typeface. Images stay where they were, scaled to the page.</Note>
      )}
    </div>
  );
}
