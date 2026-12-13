/**
 * Pulling the article out of a news page.
 *
 * The old lookup was "first <article>, else <main>, else #content/.content/...".
 * That fails on real Indian news layouts. Moneycontrol has no <article> and no
 * <main>, and the first ".content" on the page is the "Download MC Apps" badge,
 * so the tool handed back a one-page PDF holding a headline and two app badges.
 * Times of India, Mint and The Hindu match none of the selectors and fall back
 * to <body>, which drags the whole page, menus and all, into the PDF.
 *
 * So instead of a selector guess: score every block that holds real paragraphs,
 * pick the highest scorer, and report how many words came out, so the caller can
 * refuse to print a stub rather than hand over an empty page.
 */

/** Below this, whatever was found is not an article. The caller decides what to say. */
export const MIN_ARTICLE_WORDS = 100;

const STRIP_TAGS = 'script,style,noscript,iframe,svg,form,video,audio,canvas,object,embed,template,link';

const BLOCK_TAGS = new Set(['DIV', 'ARTICLE', 'SECTION', 'MAIN', 'TD', 'BODY']);

/** Chrome and furniture, matched as whole words so "content" never trips it. */
const NEG_TOKEN = /(^|[-_\s])(ad|ads|advert|advertisement|adslot|banner|promo|sponsor|sponsored|sidebar|nav|navbar|menu|footer|header|comment|comments|share|sharing|social|subscribe|newsletter|popup|modal|cookie|consent|related|recommended|recommend|breadcrumb|pagination|pager|toolbar|skip|widget|outbrain|taboola|mostread|most-read|trending|download|downloads|apps|app|badge|tags|disclaimer)([-_\s]|$)/i;

/** The same idea for camelCase and compound names, which the word match misses. */
const NEG_SUBSTR = /(also-?read|read-?more|most-?read|download_?apps|downloadapps|app_?badge|author-?bio|refer-?para|referpara)/i;

const POSITIVE = /(article|story|content|body|post|entry|arti|detail|schema|copy|main|text)/i;

export interface ExtractedArticle {
  /** Headline, as plain text. */
  title: string;
  /** The article body, as HTML. Still untrusted: the caller sanitises it. */
  html: string;
  /** Word count of the body, so the caller can tell a stub from an article. */
  words: number;
  /** Where the body came from, for tests and for the report. */
  where: string;
}

const norm = (value: string): string => value.replace(/\s+/g, ' ').trim();

export const countWords = (value: string): number => {
  const text = norm(value);
  return text ? text.split(/\s+/).length : 0;
};

const longParagraphs = (el: Element): Element[] =>
  Array.from(el.querySelectorAll('p')).filter((p) => norm(p.textContent ?? '').length >= 25);

/** A block that already holds three real paragraphs is never furniture, whatever its class says. */
const looksLikeBody = (el: Element): boolean =>
  el.tagName === 'ARTICLE' ||
  el.getAttribute('itemprop') === 'articleBody' ||
  longParagraphs(el).length >= 3;

function pickTitle(doc: Document): string {
  const headings = Array.from(doc.querySelectorAll('h1')).map((h) => norm(h.textContent ?? '')).filter((t) => t.length >= 3);
  const og = doc.querySelector('meta[property="og:title"], meta[name="twitter:title"]')?.getAttribute('content') ?? '';
  const candidates = [headings[0] ?? '', norm(og), norm(doc.title ?? '')];
  return candidates.find((t) => t.length >= 3) ?? '';
}

interface StructuredBody { headline: string; body: string }

/** News sites usually carry the article in JSON-LD as well. It is a last resort, not the first choice. */
function readStructuredData(doc: Document): StructuredBody {
  const out: StructuredBody = { headline: '', body: '' };
  doc.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    let data: unknown;
    try { data = JSON.parse(script.textContent ?? ''); } catch { return; }
    const visit = (node: unknown): void => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach(visit); return; }
      const record = node as Record<string, unknown>;
      if (!out.headline && typeof record.headline === 'string') out.headline = norm(record.headline);
      if (!out.body && typeof record.articleBody === 'string' && record.articleBody.length > 200) out.body = record.articleBody;
      if (record['@graph']) visit(record['@graph']);
    };
    visit(data);
  });
  return out;
}

function stripChrome(doc: Document): void {
  doc.querySelectorAll('nav,aside,footer,header,form,button,noscript').forEach((el) => el.remove());
  doc.querySelectorAll('*').forEach((el) => {
    if (el === doc.body || el === doc.documentElement) return;
    const marker = `${el.id} ${typeof el.className === 'string' ? el.className : ''}`.trim();
    if (!marker) return;
    if (!NEG_TOKEN.test(marker) && !NEG_SUBSTR.test(marker)) return;
    if (looksLikeBody(el)) return;
    el.remove();
  });
}

/**
 * Classic paragraph scoring: every real paragraph votes for its ancestors, closer
 * ancestors get more of the vote, then blocks that look like articles, carry little
 * link text and hold more paragraphs win.
 */
function pickContainer(doc: Document): Element {
  const scores = new Map<Element, number>();
  const add = (el: Element, n: number): void => { scores.set(el, (scores.get(el) ?? 0) + n); };

  doc.querySelectorAll('p').forEach((p) => {
    const text = norm(p.textContent ?? '');
    if (text.length < 25) return;
    const punctuation = (text.match(/[,;:]/g) ?? []).length;
    const vote = 1 + Math.min(text.length / 100, 3) + Math.min(punctuation / 3, 2);
    let el: Element | null = p.parentElement;
    for (let depth = 0; el && depth < 5 && el !== doc.body; depth++) {
      if (BLOCK_TAGS.has(el.tagName)) add(el, vote / (depth + 1));
      el = el.parentElement;
    }
  });

  let best: Element | null = null;
  let bestScore = 0;
  scores.forEach((base, el) => {
    const text = norm(el.textContent ?? '');
    if (text.length < 120) return;
    let score = base;
    if (el.tagName === 'ARTICLE') score *= 1.4;
    if (el.getAttribute('itemprop') === 'articleBody') score *= 2;
    const marker = `${el.id} ${typeof el.className === 'string' ? el.className : ''}`;
    if (POSITIVE.test(marker)) score *= 1.25;
    const linkChars = Array.from(el.querySelectorAll('a')).reduce((n, a) => n + norm(a.textContent ?? '').length, 0);
    const density = linkChars / Math.max(text.length, 1);
    if (density > 0.4) score *= 0.25;
    else if (density > 0.25) score *= 0.6;
    score *= 1 + Math.min(longParagraphs(el).length, 20) / 40;
    if (score > bestScore) { bestScore = score; best = el; }
  });

  return best ?? doc.body;
}

/** Long reads are often split across identical sibling blocks. Take those too. */
function siblingBlocks(best: Element): Element[] {
  const parent = best.parentElement;
  const cls = typeof best.className === 'string' ? best.className.trim() : '';
  if (!parent || !cls) return [best];
  const extra = Array.from(parent.children).filter(
    (child) => child !== best && typeof child.className === 'string' && child.className.trim() === cls && longParagraphs(child).length >= 1,
  );
  return [best, ...extra];
}

/**
 * Promo cards ride inside article bodies: "Also read | ...", "Join our masterclass".
 * They are short blocks made almost entirely of one link, which no real paragraph is.
 */
function dropLinkCards(block: Element): void {
  block.querySelectorAll('div,p,section,li,aside').forEach((el) => {
    if (!el.isConnected) return;
    if (el.tagName !== 'P' && el.closest('p')) return;
    const text = norm(el.textContent ?? '');
    if (text.length === 0 || text.length > 260) return;
    if (el.querySelector('p')) return;
    const linkChars = Array.from(el.querySelectorAll('a')).reduce((n, a) => n + norm(a.textContent ?? '').length, 0);
    if (linkChars / text.length >= 0.6) el.remove();
  });
}

function absolutise(block: Element, baseUrl: string, title: string): void {
  dropLinkCards(block);
  block.querySelectorAll('a').forEach((a) => {
    try { a.href = new URL(a.getAttribute('href') ?? '', baseUrl).href; } catch { /* keep as written */ }
    a.removeAttribute('target');
  });
  block.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') ?? img.getAttribute('data-src') ?? img.getAttribute('data-lazy-src') ?? '';
    if (!src) { img.remove(); return; }
    try { img.src = new URL(src, baseUrl).href; } catch { /* keep as written */ }
    img.removeAttribute('srcset');
    img.removeAttribute('loading');
  });
  // The caller prints its own heading, so drop a body <h1> that repeats it and demote the rest.
  block.querySelectorAll('h1').forEach((h) => {
    if (norm(h.textContent ?? '') === title) h.remove();
    else h.outerHTML = `<h2>${h.innerHTML}</h2>`;
  });
}

function bodyFromText(text: string, doc: Document): string {
  const holder = doc.createElement('div');
  text.split(/\n{2,}|\r?\n/).map((line) => norm(line)).filter((line) => line.length > 0).forEach((line) => {
    const p = doc.createElement('p');
    p.textContent = line;
    holder.appendChild(p);
  });
  return holder.innerHTML;
}

function describe(el: Element): string {
  const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] ?? '' : '';
  return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''}`;
}

export function extractArticle(doc: Document, baseUrl: string): ExtractedArticle {
  const structured = readStructuredData(doc);
  const title = pickTitle(doc) || structured.headline;

  const base = doc.createElement('base');
  base.href = baseUrl;
  doc.head?.appendChild(base);

  doc.querySelectorAll(STRIP_TAGS).forEach((el) => el.remove());
  stripChrome(doc);

  const best = pickContainer(doc);
  const blocks = siblingBlocks(best);
  blocks.forEach((block) => absolutise(block, baseUrl, title));

  let html = blocks.map((block) => block.innerHTML).join('');
  let words = countWords(blocks.map((block) => block.textContent ?? '').join(' '));
  let where = describe(best);

  // A page that renders its body with script leaves little in the DOM; the JSON-LD copy is then the better source.
  if (words < MIN_ARTICLE_WORDS && structured.body) {
    const structuredWords = countWords(structured.body);
    if (structuredWords > words) {
      html = bodyFromText(structured.body, doc);
      words = structuredWords;
      where = 'structured data';
    }
  }

  return { title, html, words, where };
}
