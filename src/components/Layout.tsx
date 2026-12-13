import SEO from '../lib/seo';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../lib/catalog';
import { useApp } from '../lib/store';

const GITHUB_URL = 'https://github.com/deepbat/toolatlas';

function Brand({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex shrink-0 items-center gap-2.5 ${className}`} aria-label="Deepak's Tool home">
      <span className="grid h-8 w-8 grid-cols-2 gap-[3px] rounded-md border-2 border-line bg-surface p-[3px]" aria-hidden="true">
        <i className="rounded-[2px] bg-[#4d6fff]" /><i className="rounded-[2px] bg-[#ff6b5e]" />
        <i className="rounded-[2px] bg-[#ffd84d]" /><i className="rounded-[2px] bg-[#5ce1a3]" />
      </span>
      <span className="text-[15px] font-black uppercase leading-none tracking-tight text-fg sm:text-[17px] max-[380px]:text-[13px]">Deepak&apos;s Tool</span>
    </Link>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useApp();
  const dark = resolvedTheme === 'dark';
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="brut-sm brut-hover flex h-9 w-9 items-center justify-center"
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

function ToolsMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="flex items-center gap-1 px-3 py-2 text-sm font-bold hover:text-accent"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        PDF tools <ChevronDown className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 w-[min(90vw,720px)] brut p-3">
          <div className="grid gap-3 sm:grid-cols-3">
            {CATEGORIES.map((category) => (
              <div key={category.id}>
                <Link to={`/pdf-tools/${category.id}/`} className="label-strong block border-b border-line pb-1 text-accent" onClick={() => setOpen(false)}>
                  {category.name}
                </Link>
                <ul className="mt-1.5 space-y-1">
                  {TOOLS.filter((t) => t.category === category.id).map((tool) => (
                    <li key={tool.id}>
                      <Link to={`/tools/${tool.id}/`} className="block truncate text-[12px] font-semibold text-fg hover:text-accent" onClick={() => setOpen(false)}>
                        {tool.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Header() {
  const [menu, setMenu] = useState(false);
  const link = ({ isActive }: { isActive: boolean }) => `px-3 py-2 text-sm font-bold hover:text-accent${isActive ? ' text-accent' : ''}`;
  return (
    <>
      <div className="border-b-2 border-line bg-[rgb(var(--yellow))] px-4 py-2 text-center text-[12px] font-bold text-[#111]">
        Every file stays on your device. No uploads, no account, no queue.
        <a href={`${GITHUB_URL}`} target="_blank" rel="noreferrer" className="ml-2 underline decoration-2 underline-offset-2">Source on GitHub</a>
      </div>
      <header className="sticky top-0 z-40 border-b-2 border-line bg-bg/95 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Brand />
          <nav className="hidden items-center lg:flex" aria-label="Primary">
            <ToolsMenu />
            <NavLink to="/pdf-tools" className={link}>All PDF tools</NavLink>
            <NavLink to="/about" className={link}>About</NavLink>
            <NavLink to="/faqs" className={link}>FAQs</NavLink>
            <NavLink to="/contact" className={link}>Contact</NavLink>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/pdf-tools" className="btn-yellow hidden !px-3 !py-2 !text-[12px] sm:inline-flex">PDF tools</Link>
            <button type="button" onClick={() => setMenu((v) => !v)} className="brut-sm flex h-9 w-9 items-center justify-center lg:hidden" aria-label="Toggle navigation" aria-expanded={menu}>
              {menu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="border-t-2 border-line bg-bg lg:hidden">
            <nav className="container-page grid gap-1 py-3" aria-label="Mobile">
              <Link to="/pdf-tools" className="py-2 text-sm font-bold" onClick={() => setMenu(false)}>All PDF tools</Link>
              {CATEGORIES.map((c) => (
                <Link key={c.id} to={`/pdf-tools/${c.id}/`} className="py-1.5 pl-3 text-[13px] font-semibold text-muted" onClick={() => setMenu(false)}>{c.name}</Link>
              ))}
              <Link to="/about" className="py-2 text-sm font-bold" onClick={() => setMenu(false)}>About</Link>
              <Link to="/faqs" className="py-2 text-sm font-bold" onClick={() => setMenu(false)}>FAQs</Link>
              <Link to="/contact" className="py-2 text-sm font-bold" onClick={() => setMenu(false)}>Contact</Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const top = ['pdf-merge', 'pdf-split', 'pdf-compress', 'pdf-editor', 'pdf-sign', 'pdf-to-word', 'word-to-pdf', 'pdf-ocr'];
  return (
    <footer className="mt-20 border-t-2 border-line bg-raised">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Brand />
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted">
            Free PDF and document tools that run inside your browser. Your files never leave your device.
          </p>
        </div>
        <div>
          <h2 className="label-strong text-muted">Popular tools</h2>
          <ul className="mt-3 space-y-2 text-[13px] font-semibold">
            {top.map((id) => {
              const tool = TOOLS.find((t) => t.id === id);
              return tool ? <li key={id}><Link to={`/tools/${id}/`} className="hover:text-accent">{tool.name}</Link></li> : null;
            })}
          </ul>
        </div>
        <div>
          <h2 className="label-strong text-muted">Collections</h2>
          <ul className="mt-3 space-y-2 text-[13px] font-semibold">
            {CATEGORIES.map((c) => (
              <li key={c.id}><Link to={`/pdf-tools/${c.id}/`} className="hover:text-accent">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="label-strong text-muted">The site</h2>
          <ul className="mt-3 space-y-2 text-[13px] font-semibold">
            <li><Link to="/about" className="hover:text-accent">About</Link></li>
            <li><Link to="/faqs" className="hover:text-accent">FAQs</Link></li>
            <li><Link to="/contact" className="hover:text-accent">Contact</Link></li>
            <li><Link to="/privacy" className="hover:text-accent">Privacy</Link></li>
            <li><Link to="/terms" className="hover:text-accent">Terms</Link></li>
            <li><a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-accent">GitHub</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t-2 border-line">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-5 font-mono text-[10px] uppercase tracking-label text-muted">
          <span>© {year} Deepak&apos;s Tool · {TOOLS.length} tools · Files stay on your device</span>
          <span>Built in the browser</span>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return (
    <div className="flex min-h-dvh flex-col">
      <SEO />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
