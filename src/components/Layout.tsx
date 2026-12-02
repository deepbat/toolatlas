import SEO from '../lib/seo';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import OfflineBanner from './OfflineBanner';
import { LANGS, useT, type Lang } from '../lib/i18n';
import {
  Clock, FileText, Globe, Grid2x2, Home, Image as ImageIcon, Mail, Moon, Music, Repeat, Search, Settings,
  ShieldCheck, Star, Sun, Type, Video, Wrench, Info, WifiOff,
} from 'lucide-react';
import { TOOLS } from '../lib/catalog';
import { SECTIONS, sectionTools, type SectionId } from '../lib/sections';
import { useApp } from '../lib/store';
import SearchDialog from './SearchDialog';

const GITHUB_URL = 'https://github.com/deepbat/toolatlas';

const SECTION_ICON: Record<SectionId, typeof Home> = {
  pdf: FileText, image: ImageIcon, video: Video, audio: Music, text: Type, converter: Repeat, web: Globe, utilities: Wrench,
};
const SECTION_HUE: Record<SectionId, string> = {
  pdf: '--cat-pdf', image: '--cat-image', video: '--cat-generators', audio: '--cat-date',
  text: '--cat-text', converter: '--cat-converters', web: '--cat-internet', utilities: '--cat-productivity',
};

function Brand({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`flex shrink-0 items-center gap-2.5 ${className}`} aria-label="Deepak's Tool home">
      <span className="grid h-8 w-8 grid-cols-2 gap-[3px] rounded-md border-2 border-line bg-surface p-[3px]" aria-hidden="true">
        <i className="rounded-[2px] bg-[#4d6fff]" /><i className="rounded-[2px] bg-[#ff6b5e]" />
        <i className="rounded-[2px] bg-[#ffd84d]" /><i className="rounded-[2px] bg-[#5ce1a3]" />
      </span>
      <span className="text-[15px] font-black uppercase leading-none tracking-tight text-fg sm:text-[17px] max-[380px]:text-[13px]">Deepak's Tool</span>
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

function Sidebar({ onSearch }: { onSearch: () => void }) {
  const { t } = useT();
  const link = ({ isActive }: { isActive: boolean }) => `side-link${isActive ? ' is-active' : ''}`;
  return (
    <aside className="shell-side fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col lg:flex" aria-label="Sidebar">
      <div className="px-4 pb-3 pt-4"><Brand /></div>
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={onSearch}
          className="brut-sm flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-bold"
          aria-label="Search tools"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span className="flex-1 text-center">Search everything</span>
          <span className="kbd inline-flex">Ctrl K</span>
        </button>
      </div>
      <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 pb-3" aria-label="Primary">
        <NavLink to="/" end className={link}><Home className="h-4 w-4" />Home</NavLink>
        <NavLink to="/tools" end className={link}><Grid2x2 className="h-4 w-4" />{t('allTools')}</NavLink>
        <NavLink to="/recent" className={link}><Clock className="h-4 w-4" />{t('recent')}</NavLink>
        <NavLink to="/favorites" className={link}><Star className="h-4 w-4" />{t('favourites')}</NavLink>
        <p className="mono px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-wide text-muted">Tools</p>
        {SECTIONS.map((section) => {
          const count = sectionTools(section.id).length;
          if (!count) return null;
          const Icon = SECTION_ICON[section.id];
          return (
            <NavLink key={section.id} to={`/${section.id}`} className={link}>
              <span className="cat-icon" style={{ ['--c' as string]: `var(${SECTION_HUE[section.id]})` }}><Icon className="h-3.5 w-3.5" /></span>
              <span className="flex-1">{section.shortName}</span>
              <span className="mono text-[11px] font-bold opacity-60">{count}</span>
            </NavLink>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t-2 border-line px-3 py-3">
        <NavLink to="/contact" className={link}><Mail className="h-4 w-4" />Contact</NavLink>
        <NavLink to="/privacy" className={link}><ShieldCheck className="h-4 w-4" />Privacy</NavLink>
        <NavLink to="/offline" className={link}><WifiOff className="h-4 w-4" />{t('offline')}</NavLink>
        <NavLink to="/settings" className={link}><Settings className="h-4 w-4" />Settings</NavLink>
        <NavLink to="/about" className={link}><Info className="h-4 w-4" />{t('about')}</NavLink>
      </div>
    </aside>
  );
}

function TabBar({ onSearch }: { onSearch: () => void }) {
  const { t } = useT();
  const tab = ({ isActive }: { isActive: boolean }) => 'tab' + (isActive ? ' is-active' : '');
  return (
    <nav className="tabbar" aria-label="Mobile">
      <NavLink to="/" end className={tab}><Home className="h-5 w-5" />Home</NavLink>
      <NavLink to="/tools" end className={tab}><Grid2x2 className="h-5 w-5" />{t('allTools')}</NavLink>
      <button type="button" onClick={onSearch} className="tab-search" aria-label="Search tools"><Search className="h-5 w-5" /></button>
      <NavLink to="/recent" className={tab}><Clock className="h-5 w-5" />Recent</NavLink>
      <NavLink to="/settings" className={tab}><Settings className="h-5 w-5" />Settings</NavLink>
    </nav>
  );
}

function Footer() {
  const { t } = useT();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t-2 border-line bg-raised">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Useful tools. Zero friction. A growing atlas of free, privacy-first browser
              utilities — no accounts, no uploads, no waiting.
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-label text-muted">
              {TOOLS.length} tools · {SECTIONS.length} categories · 100% local processing
            </p>
          </div>

          <div>
            <h3 className="label text-accent">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link className="transition hover:text-accent" to="/tools">{t('allTools')}</Link></li>
              <li><Link className="transition hover:text-accent" to="/categories">{t('categories')}</Link></li>
              <li><Link className="transition hover:text-accent" to="/favorites">{t('favourites')}</Link></li>
              <li><Link className="transition hover:text-accent" to="/recent">{t('recent')}</Link></li>
              <li><Link className="transition hover:text-accent" to="/workspaces">{t('workspaces')}</Link></li>
              <li><Link className="transition hover:text-accent" to="/resources">{t('freeApps')}</Link></li>
              <li><Link className="transition hover:text-accent" to="/offline">{t('offline')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="label text-accent">Popular</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link className="transition hover:text-accent" to="/tools/pdf-merge">PDF Merge</Link></li>
              <li><Link className="transition hover:text-accent" to="/tools/pdf-compress">PDF Compressor</Link></li>
              <li><Link className="transition hover:text-accent" to="/tools/pdf-editor">PDF Editor</Link></li>
              <li><Link className="transition hover:text-accent" to="/tools/image-to-pdf">Image to PDF</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="label text-accent">Project</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li><Link className="transition hover:text-accent" to="/about">About Deepak's Tool</Link></li>
              <li><Link className="transition hover:text-accent" to="/settings">Data & Settings</Link></li>
              <li><Link className="transition hover:text-accent" to="/guides">Practical guides</Link></li>
              <li><Link className="transition hover:text-accent" to="/privacy">Privacy policy</Link></li>
              <li><Link className="transition hover:text-accent" to="/contact">Contact & support</Link></li>
              <li><Link className="transition hover:text-accent" to="/terms">Terms of use</Link></li>
              <li>
                <a className="transition hover:text-accent" href={GITHUB_URL} target="_blank" rel="noreferrer">
                  GitHub repository ↗
                </a>
              </li>
              <li>
                <a className="transition hover:text-accent" href={`${GITHUB_URL}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
                  MIT licence
                </a>
              </li>
              <li>
                <a className="transition hover:text-accent" href={`${GITHUB_URL}/issues/new`} target="_blank" rel="noreferrer">
                  Report a problem
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-label text-muted sm:flex-row sm:items-center">
          <p>© {year} Deepak's Tool · Built by deepbat · MIT licensed</p>
          <p className="flex items-center gap-2 text-accent">
            <span className="h-1.5 w-1.5 animate-pulse-dot bg-accent" aria-hidden="true" />
            Everything runs in your browser
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { lang, setLang, t } = useT();
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === '/' && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const langSelect = (testId: string, cls: string) => (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value as Lang)}
      aria-label={t('language')}
      data-testid={testId}
      className={`brut-sm h-9 px-1.5 text-xs font-bold ${cls}`}
    >
      {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
    </select>
  );

  return (
    <div className="has-side flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:border-2 focus:border-line focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>

      <Sidebar onSearch={() => setSearchOpen(true)} />

      <OfflineBanner />
      <header className="sticky top-0 z-20 border-b-2 border-line bg-bg">
        <div className="flex h-14 min-w-0 items-center gap-2 px-3 sm:gap-3 sm:px-8">
          <Brand className="lg:hidden" />
          <div className="mono hidden items-center gap-4 text-[11px] font-bold uppercase tracking-wide lg:flex">
            <span>Dashboard</span>
            <span className="h-4 w-0.5 bg-fg" aria-hidden="true" />
            <span><span className="kbd mr-1.5 inline-flex">Ctrl</span><span className="kbd mr-1.5 inline-flex">K</span>search</span>
            <span className="text-muted">{TOOLS.length} tools live</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="mono flex h-9 items-center gap-2 rounded-md border-2 border-line bg-[#5ce1a3] px-2 text-[11px] font-black uppercase tracking-wide text-black shadow-[2px_2px_0_rgb(var(--shadow-c))]">
              <span className="h-2 w-2 rounded-full border-2 border-black bg-white" aria-hidden="true" />
              <span className="hidden min-[400px]:inline">Local</span>
            </span>
            {langSelect('lang-select', 'hidden lg:block')}
            {langSelect('lang-select-mobile', 'block w-[100px] lg:hidden')}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <SEO /><Outlet />
      </main>

      <Footer />
      <TabBar onSearch={() => setSearchOpen(true)} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
