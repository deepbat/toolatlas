import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CATEGORY_MAP, TOOL_MAP } from './catalog';
import { SECTION_MAP, type Section } from './sections';

export const ORIGIN = 'https://deepbat.github.io/toolatlas';

const TITLES: Record<string, { title: string; description: string }> = {
  '/': { title: 'Print or PDF any web page, free and on your device', description: 'Free PDF tools that run in your browser: edit, sign, compress, merge, split and convert PDFs. Nothing is uploaded and nothing needs an account.' },
  '/pdf-tools': { title: 'PDF Tools', description: 'Every PDF tool on one page: compress, merge, split, OCR, repair, convert to and from Word, Excel, PowerPoint, images and Markdown, edit, sign, lock and unlock.' },
  '/clean-a-web-page': { title: 'Clean up a web page', description: 'Paste a link to read a page without ads, menus and cookie bars, then print it or save it as a PDF.' },
  '/about': { title: "About Deepak's Tool", description: "Why Deepak's Tool exists: free, private PDF tools that run in the browser, with no accounts, no uploads and no tracking." },
  '/faqs': { title: 'Frequently asked questions', description: "Answers about Deepak's Tool: is it free, where files go, offline use, file size limits and why a scan needs OCR." },
  '/privacy': { title: 'Privacy Policy', description: "Deepak's Tool privacy policy: files are processed on your device and never uploaded, and there are no trackers." },
  '/contact': { title: 'Contact & Support', description: 'How to reach the maintainer of Deepak\u2019s Tool for questions, bug reports and tool requests.' },
  '/terms': { title: 'Terms of Use', description: "The terms for using Deepak's Tool: free tools provided as-is, with no warranty." },
};

export function routeMeta(path: string) {
  const clean = path.replace(/\/$/, '') || '/';
  const toolId = clean.startsWith('/tools/') ? clean.slice('/tools/'.length) : '';
  const tool = toolId ? TOOL_MAP[toolId] : undefined;
  const sectionId = clean.startsWith('/pdf-tools/') ? clean.slice('/pdf-tools/'.length) : '';
  const section = sectionId ? (SECTION_MAP as Record<string, Section>)[sectionId] : undefined;
  const page = TITLES[clean];
  const title = tool ? `${tool.name} | Deepak's Tool` : section ? `${section.name} | Deepak's Tool` : `${page?.title ?? "Deepak's Tool"} | Deepak's Tool`;
  const description = tool?.description ?? section?.description ?? page?.description ?? 'Free PDF tools that run in your browser. Nothing is uploaded.';
  const url = ORIGIN + (clean === '/' ? '/' : clean + '/');
  return { title, description, url, tool, section };
}

export default function SEO() {
  const { pathname } = useLocation();
  useEffect(() => {
    const m = routeMeta(pathname);
    document.title = m.title;
    const meta = (key: string, content: string, property = false) => {
      let el = document.querySelector(`meta[${property ? 'property' : 'name'}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(property ? 'property' : 'name', key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };
    meta('description', m.description);
    meta('og:title', m.title, true);
    meta('og:description', m.description, true);
    meta('og:url', m.url, true);
    meta('og:site_name', "Deepak's Tool", true);
    meta('og:image', `${ORIGIN}/social-card.png`, true);
    meta('twitter:card', 'summary_large_image');
    meta('twitter:title', m.title);
    meta('twitter:description', m.description);
    meta('twitter:image', `${ORIGIN}/social-card.png`);
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', m.url);

    const crumbs: { '@type': string; position: number; name: string; item?: string }[] = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
    ];
    if (m.tool) {
      crumbs.push({ '@type': 'ListItem', position: 2, name: CATEGORY_MAP[m.tool.category].name, item: `${ORIGIN}/pdf-tools/${m.tool.category}/` });
      crumbs.push({ '@type': 'ListItem', position: 3, name: m.tool.name });
    } else if (m.section) {
      crumbs.push({ '@type': 'ListItem', position: 2, name: m.section.name });
    }
    const base = m.tool
      ? { '@type': 'WebApplication', name: m.tool.name, description: m.description, url: m.url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any modern browser', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }
      : { '@type': 'WebSite', name: "Deepak's Tool", url: `${ORIGIN}/`, description: m.description };
    const graph = [base, ...(crumbs.length > 1 ? [{ '@type': 'BreadcrumbList', itemListElement: crumbs }] : [])];
    document.querySelector('#page-schema')?.remove();
    const script = document.createElement('script');
    script.id = 'page-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    document.head.appendChild(script);
  }, [pathname]);
  return null;
}
