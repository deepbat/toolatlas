import { useState } from 'react';
import DOMPurify from 'dompurify';
import { Button, Note, Panel } from '../../components/ui';
import { openPrintView } from '../pdfsuite/office2pdf';
import { Failure } from '../studio/kit';

/**
 * Reading a web page is the one job on this site that can involve another
 * server. The browser tries the page directly first. If the site refuses,
 * nothing is sent anywhere until the reader explicitly chooses to send the
 * link to a public proxy, and the page says exactly what that means.
 */
const PROXIES = [
  { name: 'AllOrigins', build: (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}` },
  { name: 'CodeTabs', build: (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}` },
  { name: 'corsproxy.io', build: (url: string) => `https://corsproxy.io/?url=${encodeURIComponent(url)}` },
];

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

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

interface CleanPage { title: string; html: string; url: string; via: 'direct' | 'proxy' | 'pasted'; proxy?: string }

export default function WebPageCleanup({ initialUrl = '' }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [pasted, setPasted] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState<CleanPage | null>(null);

  const target = () => {
    const raw = url.trim();
    return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  };

  const readDirect = async () => {
    const href = target();
    if (!href || href === 'https://') return;
    setBusy(true); setError(''); setPage(null); setBlocked(false);
    try {
      const res = await fetch(href, { headers: { Accept: 'text/html,application/xhtml+xml' }, mode: 'cors' });
      if (!res.ok) throw Error(`The page answered ${res.status}.`);
      const text = await res.text();
      const cleaned = cleanHtml(text, href);
      if (!cleaned.html.trim()) throw Error('No readable article was found on that page.');
      setPage({ ...cleaned, url: href, via: 'direct' });
    } catch {
      setBlocked(true);
    } finally {
      setBusy(false);
    }
  };

  const readThroughProxy = async () => {
    const href = target();
    setBusy(true); setError(''); setBlocked(false);
    let lastError = 'The page could not be reached.';
    for (const proxy of PROXIES) {
      try {
        const res = await fetch(proxy.build(href), { headers: { Accept: 'text/html,application/xhtml+xml' } });
        if (!res.ok) { lastError = `${proxy.name} answered ${res.status}.`; continue; }
        const text = await res.text();
        if (text.length < 200) { lastError = `${proxy.name} returned an empty page.`; continue; }
        const cleaned = cleanHtml(text, href);
        if (!cleaned.html.trim()) { lastError = 'No readable article was found on that page.'; continue; }
        setPage({ ...cleaned, url: href, via: 'proxy', proxy: proxy.name });
        setBusy(false);
        return;
      } catch (e) {
        lastError = e instanceof Error ? e.message : 'The page could not be reached.';
      }
    }
    setError(lastError);
    setBlocked(true);
    setBusy(false);
  };

  const usePasted = () => {
    if (!pasted.trim()) return;
    const cleaned = cleanHtml(pasted, url.trim() || 'https://example.com/');
    if (!cleaned.html.trim()) { setError('No readable content was found in the pasted HTML.'); return; }
    setPage({ ...cleaned, url: url.trim(), via: 'pasted' });
    setError('');
    setBlocked(false);
  };

  const save = () => {
    if (!page) return;
    // The title and the article both come from another site. Escape the title
    // and sanitise the whole print fragment before it is written into a new
    // window, so a hostile page cannot inject markup or script into the print view.
    const heading = page.title ? `<h1>${escapeHtml(page.title)}</h1>` : '';
    const fragment = DOMPurify.sanitize(`${heading}${page.html}`, {
      FORBID_TAGS: ['script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'form', 'input', 'button', 'link', 'meta', 'base', 'noscript'],
      FORBID_ATTR: ['srcset', 'ping', 'srcdoc', 'formaction', 'action'],
      ALLOW_DATA_ATTR: false,
    });
    void openPrintView(page.title || 'Clean page', PRINT_CSS, `<article>${fragment}</article>`);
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
            onKeyDown={(e) => { if (e.key === 'Enter') void readDirect(); }}
            aria-label="Page address"
          />
          <Button type="button" onClick={() => void readDirect()} disabled={busy || !url.trim()}>{busy ? 'Reading…' : 'Go'}</Button>
        </div>
        <p className="mt-3 text-[11px] text-muted">
          Your browser fetches the page itself. Nothing is sent to another service unless you choose it below.
        </p>
        <div className="mt-3"><Failure error={error} /></div>
      </Panel>

      {blocked && !page && (
        <Panel title="This site will not let your browser read it" description="Many sites block a page from being read by another site. You have two ways forward, and neither happens until you choose one.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="border border-line bg-surface p-4">
              <h3 className="text-[13px] font-extrabold">Paste the page instead</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">
                Open the page in your own browser, select all of it, copy, and paste the HTML here. Nothing leaves your device.
              </p>
              <textarea
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                className="mt-3 h-28 w-full border border-line bg-surface p-2 font-mono text-[11px]"
                placeholder="<html>…</html>"
                aria-label="Paste the page HTML"
              />
              <Button type="button" variant="secondary" className="mt-2" onClick={usePasted} disabled={!pasted.trim()}>Clean this HTML</Button>
            </div>
            <div className="border border-line bg-surface p-4">
              <h3 className="text-[13px] font-extrabold">Send the link to a public proxy</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">
                This hands the address you typed, in full, to a free third-party service that fetches the page for you. It sees the address
                and the page it returns; this site cannot control what it keeps.
              </p>
              <ul className="mt-2 space-y-1 text-[12px] text-muted">
                {PROXIES.map((p) => <li key={p.name}>· {p.name}</li>)}
              </ul>
              <p className="mt-2 text-[12px] font-semibold text-danger">
                Do not use this for a private, shared or sign-in link: the address can contain a share token or personal query string.
              </p>
              <Button type="button" className="mt-3" onClick={() => void readThroughProxy()} disabled={busy}>
                {busy ? 'Sending…' : 'Send the link to a proxy'}
              </Button>
            </div>
          </div>
        </Panel>
      )}

      {page && (
        <Panel title="Preview" description={page.title || page.url}>
          <div className="max-h-[60vh] overflow-auto border border-line bg-white p-6 text-[15px] leading-relaxed text-black [&_a]:text-blue-700 [&_a]:underline [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:font-semibold [&_img]:my-3 [&_img]:max-w-full [&_li]:mb-1 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
            {page.title && <h1>{page.title}</h1>}
            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(page.html) }} />
          </div>
          <p className="mt-3 text-[11px] text-muted">
            {page.via === 'direct' && 'Read directly by your browser. Nothing was sent to another service.'}
            {page.via === 'proxy' && `Fetched through ${page.proxy}, because you chose to send the link there.`}
            {page.via === 'pasted' && 'Built from HTML you pasted. Nothing left your device.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" onClick={save}>Print or save as PDF</Button>
            <Button type="button" variant="secondary" onClick={() => { setPage(null); setUrl(''); setBlocked(false); }}>Start over</Button>
          </div>
        </Panel>
      )}

      {!page && !blocked && (
        <Note>Ads, menus, sidebars, comment sections and cookie bars are removed, and the article is re-set in a clean reading typeface. Images stay where they were, scaled to the page.</Note>
      )}
    </div>
  );
}
