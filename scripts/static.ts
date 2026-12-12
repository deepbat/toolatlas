import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import Legal from '../src/pages/Legal';
import About from '../src/pages/About';
import Faqs from '../src/pages/Faqs';
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { TOOLS, CATEGORIES } from '../src/lib/catalog';
import { toolContent } from '../src/lib/tool-content';

const root = 'https://deepbat.github.io/toolatlas';
const BASE = (process.env.BASE_PATH ?? '/toolatlas/').replace(/\/?$/, '/');
const today = new Date().toISOString().slice(0, 10);
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SUPPORT: Record<string, { title: string; description: string }> = {
  about: { title: "About Deepak's Tool", description: "Why Deepak's Tool exists: free, private PDF tools that run in the browser, with no accounts, no uploads and no tracking." },
  faqs: { title: 'Frequently asked questions', description: "Answers about Deepak's Tool: is it free, where files go, offline use, file size limits and why a scan needs OCR." },
  privacy: { title: 'Privacy Policy', description: "Deepak's Tool privacy policy: files are processed on your device and never uploaded, and there are no trackers." },
  contact: { title: 'Contact & Support', description: 'How to reach the maintainer of Deepak’s Tool for questions, bug reports and tool requests.' },
  terms: { title: 'Terms of Use', description: "The terms for using Deepak's Tool: free tools provided as-is, with no warranty." },
  'clean-a-web-page': { title: 'Clean up a web page', description: 'Paste a link to read a page without ads, menus and cookie bars, then print it or save it as a PDF.' },
};

interface Page { path: string; title: string; description: string; content: string; tool?: (typeof TOOLS)[number]; section?: (typeof CATEGORIES)[number] }

const toolPages: Page[] = TOOLS.map((tool) => {
  const copy = toolContent(tool);
  const category = CATEGORIES.find((c) => c.id === tool.category)!;
  return {
    path: 'tools/' + tool.id,
    title: tool.name,
    description: tool.description,
    tool,
    content:
      `<nav><a href="${BASE}">Deepak's Tool home</a> / <a href="${BASE}pdf-tools/${category.id}/">${escape(category.name)}</a> / ${escape(tool.name)}</nav>` +
      `<h1>${escape(tool.name)}</h1><p>${escape(copy.tagline)}</p>` +
      `<ul>${copy.bullets.map((b) => `<li>${escape(b)}</li>`).join('')}</ul>` +
      `<h2>How to use ${escape(tool.name)}</h2><ol><li>Open your file. It is read on your device and never uploaded.</li><li>Set the options for this job.</li><li>Download the result and check it.</li></ol>` +
      `<h2>Good to know</h2>${copy.notes.map((n) => `<h3>${escape(n.title)}</h3><p>${escape(n.body)}</p>`).join('')}` +
      `<h2>Frequently asked questions</h2>${copy.faqs.map((f) => `<h3>${escape(f.q)}</h3><p>${escape(f.a)}</p>`).join('')}` +
      `<p><a href="${BASE}pdf-tools/">All PDF tools</a> · <a href="${BASE}privacy/">Privacy policy</a></p>`,
  };
});

const sectionPages: Page[] = CATEGORIES.map((category) => {
  const tools = TOOLS.filter((t) => t.category === category.id);
  return {
    path: 'pdf-tools/' + category.id,
    title: category.name,
    description: category.description,
    section: category,
    content: `<nav><a href="${BASE}">Deepak's Tool home</a> / <a href="${BASE}pdf-tools/">PDF tools</a> / ${escape(category.name)}</nav><h1>${escape(category.name)}</h1><p>${escape(category.description)}</p><ul>${tools
      .map((t) => `<li><a href="${BASE}tools/${t.id}/">${escape(t.name)}</a> - ${escape(t.description)}</li>`)
      .join('')}</ul>`,
  };
});

const pages: Page[] = [
  {
    path: '',
    title: 'Print or PDF any web page, free and on your device',
    description: 'Free PDF tools that run in your browser: edit, sign, compress, merge, split and convert PDFs. Nothing is uploaded and nothing needs an account.',
    content: `<h1>Print or PDF any web page without the ads.</h1><p>Then edit, sign, compress or convert it. Every tool runs in your browser, so your files stay on your device.</p><h2>Clean up a web page</h2><p>Paste a link to get the page without the clutter, then print it or save it as a PDF. <a href="${BASE}clean-a-web-page/">Clean up a web page</a></p><h2>Work with a file</h2><p>PDFs, Word, Excel, PowerPoint and images. Nothing is uploaded.</p><h2>Popular PDF tools</h2><ul>${TOOLS.filter((t) => t.popular).map((t) => `<li><a href="${BASE}tools/${t.id}/">${escape(t.name)}</a> - ${escape(t.description)}</li>`).join('')}</ul><p><a href="${BASE}pdf-tools/">All ${TOOLS.length} tools</a></p>`,
  },
  {
    path: 'pdf-tools',
    title: 'PDF Tools',
    description: 'Every PDF tool on one page: compress, merge, split, OCR, repair, convert to and from Word, Excel, PowerPoint, images and Markdown, edit, sign, lock and unlock.',
    content: `<h1>PDF Tools</h1><p>Free tools to edit, convert, merge, compress, split and sign PDFs. They work in your browser with nothing to install, and your files are never uploaded.</p>${CATEGORIES.map((c) => `<h2>${escape(c.name)}</h2><p>${escape(c.description)}</p><ul>${TOOLS.filter((t) => t.category === c.id).map((t) => `<li><a href="${BASE}tools/${t.id}/">${escape(t.name)}</a> - ${escape(t.description)}</li>`).join('')}</ul>`).join('')}`,
  },
  ...toolPages,
  ...sectionPages,
  ...Object.entries(SUPPORT).map(([path, meta]) => ({ path, ...meta, content: '' })),
];

const template = await readFile('dist/index.html', 'utf8');
const COMPONENTS: Record<string, () => unknown> = {
  privacy: Legal, contact: Legal, terms: Legal, about: About, faqs: Faqs,
};

for (const page of pages) {
  if (COMPONENTS[page.path]) {
    const Component = COMPONENTS[page.path] as () => JSX.Element;
    page.content = renderToStaticMarkup(createElement(StaticRouter, { location: '/' + page.path, basename: '/' } as never, createElement(Component)));
  }
  const url = root + '/' + (page.path ? page.path + '/' : '');
  const crumbs: { '@type': string; position: number; name: string; item?: string }[] = [{ '@type': 'ListItem', position: 1, name: 'Home', item: root + '/' }];
  if (page.tool) {
    const category = CATEGORIES.find((c) => c.id === page.tool!.category)!;
    crumbs.push({ '@type': 'ListItem', position: 2, name: category.name, item: `${root}/pdf-tools/${category.id}/` }, { '@type': 'ListItem', position: 3, name: page.tool.name });
  } else if (page.section) {
    crumbs.push({ '@type': 'ListItem', position: 2, name: page.section.name });
  }
  const base = page.tool
    ? { '@type': 'WebApplication', name: page.title, description: page.description, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any modern browser', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }
    : { '@type': 'WebSite', name: "Deepak's Tool", url, ...(page.path === '' ? { potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: root + '/pdf-tools' }, 'query-input': 'required name=search_term_string' } } : {}) };
  const schema = { '@context': 'https://schema.org', '@graph': [base, ...(crumbs.length > 1 ? [{ '@type': 'BreadcrumbList', itemListElement: crumbs }] : [])] };
  const html = template
    .replace(/<title>.*?<\/title>/s, `<title>${escape(page.title)} | Deepak's Tool</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/s, `<meta name="description" content="${escape(page.description)}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escape(page.title)} | Deepak's Tool" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s, `<meta property="og:description" content="${escape(page.description)}" />`)
    .replace('</head>', `<link rel="canonical" href="${url}"/><meta property="og:url" content="${url}"/><meta property="og:site_name" content="Deepak's Tool"/><meta property="og:image" content="${root}/social-card.png"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${escape(page.title)} | Deepak's Tool"/><meta name="twitter:description" content="${escape(page.description)}"/><meta name="twitter:image" content="${root}/social-card.png"/><script id="page-schema" type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script></head>`)
    .replace('<div id="root"></div>', `<div id="root"><main style="max-width:1000px;margin:40px auto;padding:20px;font:16px/1.6 system-ui">${page.content}</main></div>`);
  const dir = 'dist/' + page.path;
  await mkdir(dir, { recursive: true });
  await writeFile(dir + '/index.html', html);
}

await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.map((p) => `<url><loc>${root}/${p.path ? p.path + '/' : ''}</loc><lastmod>${today}</lastmod></url>`).join('') + '</urlset>');
await writeFile('dist/robots.txt', `User-agent: *\nAllow: ${BASE}\nSitemap: ${root}/sitemap.xml\n# On github.io this is project-level only; domain-root robots.txt is controlled by the account owner.\n`);
await writeFile('dist/catalog.json', JSON.stringify(TOOLS.map((t) => ({ ...t, title: t.name, url: BASE + 'tools/' + t.id + '/' }))));

const walk = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map((e) => (e.isDirectory() ? walk(dir + '/' + e.name) : [dir + '/' + e.name])))).flat();
};
const files = (await walk('dist')).filter((p) => !p.endsWith('sw.js') && !p.includes('/tesseract/') && !p.includes('/office-engine/')).map((p) => BASE + p.slice(5));
await writeFile('dist/offline-files.json', JSON.stringify({ files: files.filter((f) => !f.endsWith('/offline-files.json')), bytes: (await Promise.all(files.map(async (f) => (await stat('dist/' + f.slice(BASE.length))).size))).reduce((a, b) => a + b, 0) }));
await writeFile('dist/sw.js', `const CACHE='toolatlas-v4-'+${JSON.stringify(Date.now().toString(36))};const FILES=${JSON.stringify([...files, BASE + 'offline-files.json'])};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('toolatlas-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();for(const c of await self.clients.matchAll())c.postMessage({type:'OFFLINE_READY',cache:CACHE});})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('${BASE}'))return;
if(e.request.mode==='navigate'){const key=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname.endsWith('.html')?u.pathname:u.pathname+'/index.html';e.respondWith((async()=>{try{const fresh=await fetch(e.request);if(fresh.ok){const c=await caches.open(CACHE);await c.put(key,fresh.clone());}return fresh;}catch{return await caches.match(key,{ignoreVary:true})||await caches.match('${BASE}index.html')||Response.error();}})());}
else e.respondWith((async()=>{const cached=await caches.match(e.request,{ignoreVary:true});if(cached)return cached;const r=await fetch(e.request);if(r.ok&&(u.pathname.includes('/assets/')||u.pathname.includes('/tesseract/')||FILES.includes(u.pathname))){const c=await caches.open(CACHE);await c.put(e.request,r.clone());}return r;})());});`);

const notFound = await readFile('public/404.html', 'utf8');
await writeFile('dist/404.html', notFound.replace(/\/toolatlas\//g, BASE));

console.log(`Static pages: ${pages.length}. Tools: ${TOOLS.length}. Offline files: ${files.length}.`);
