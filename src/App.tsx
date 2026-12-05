import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CommandPalette } from './components/CommandPalette';
import { FooterAndFloatingHud, Navbar } from './components/NavbarAndShell';
import { ToastHost } from './components/Toast';
import { CURATED_BENEFITS } from './data/mockDatasets';
import { setGlobalApiMode } from './services/nfzApi';
import type { ApiMode, BenefitCatalogId, BenefitListItem, ContrastMode, FontScale, RouteView } from './types/nfz';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const BenefitsPage = lazy(() => import('./pages/BenefitsPage').then((m) => ({ default: m.BenefitsPage })));
const PharmacyPage = lazy(() => import('./pages/PharmacyPage').then((m) => ({ default: m.PharmacyPage })));
const DrugProgramsPage = lazy(() => import('./pages/DrugProgramsPage').then((m) => ({ default: m.DrugProgramsPage })));
const ChemotherapyPage = lazy(() => import('./pages/ChemotherapyPage').then((m) => ({ default: m.ChemotherapyPage })));
const ApiHubPage = lazy(() => import('./pages/ApiHubPage').then((m) => ({ default: m.ApiHubPage })));
const AccessibilityPage = lazy(() => import('./pages/AccessibilityPage').then((m) => ({ default: m.AccessibilityPage })));

const VALID_CATALOGS: BenefitCatalogId[] = ['1a', '1b', '1c', '1d', '1w'];

function parseHashLocation(): {
  route: RouteView;
  catalog: BenefitCatalogId;
  benefit: BenefitListItem | null;
  query?: string;
} {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, qsPart] = raw.split('?');
  const segs = (pathPart || '').split('/').filter(Boolean);
  const sp = new URLSearchParams(qsPart || '');
  const q = sp.get('q') || undefined;

  if (segs[0] === 'swiadczenia') {
    const cat = VALID_CATALOGS.includes(segs[1] as BenefitCatalogId) ? (segs[1] as BenefitCatalogId) : '1a';
    const code = segs[2] ? decodeURIComponent(segs[2]) : undefined;
    const found = code ? CURATED_BENEFITS.find((b) => b.code === code) || { code, name: code, catalog: cat } : null;
    return { route: 'benefits', catalog: cat, benefit: found, query: q };
  }
  if (segs[0] === 'leki') {
    if (segs[1] === 'programy') return { route: 'programs', catalog: '1a', benefit: null, query: q };
    if (segs[1] === 'chemioterapia') return { route: 'chemotherapy', catalog: '1a', benefit: null, query: q };
    return { route: 'pharmacy', catalog: '1a', benefit: null, query: q };
  }
  if (segs[0] === 'api') return { route: 'api-hub', catalog: '1a', benefit: null };
  if (segs[0] === 'wcag') return { route: 'accessibility', catalog: '1a', benefit: null };
  return { route: 'home', catalog: '1a', benefit: null };
}

function buildHashLocation(
  route: RouteView,
  catalog: BenefitCatalogId,
  benefit?: BenefitListItem | null,
  query?: string,
): string {
  const qs = query ? `?q=${encodeURIComponent(query)}` : '';
  if (route === 'benefits') {
    return benefit ? `#/swiadczenia/${catalog}/${encodeURIComponent(benefit.code)}` : `#/swiadczenia/${catalog}`;
  }
  if (route === 'pharmacy') return `#/leki/refundacja${qs}`;
  if (route === 'programs') return `#/leki/programy${qs}`;
  if (route === 'chemotherapy') return `#/leki/chemioterapia${qs}`;
  if (route === 'api-hub') return '#/api';
  if (route === 'accessibility') return '#/wcag';
  return '#/';
}

export default function App() {
  const initial = parseHashLocation();
  const [route, setRoute] = useState<RouteView>(initial.route);
  const [catalog, setCatalog] = useState<BenefitCatalogId>(initial.catalog);
  const [selectedBenefit, setSelectedBenefit] = useState<BenefitListItem | null>(initial.benefit);
  const [moduleQuery, setModuleQuery] = useState<string | undefined>(initial.query);

  const [theme, setTheme] = useState<ContrastMode>(() => {
    return (localStorage.getItem('nfz-theme') as ContrastMode) || 'ultra-dark';
  });
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    return (localStorage.getItem('nfz-font-scale') as FontScale) || 'normal';
  });
  const [apiMode, setApiMode] = useState<ApiMode>('auto');
  const [searchOpen, setSearchOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  // Sync browser Back / Forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashLocation();
      setRoute(parsed.route);
      setCatalog(parsed.catalog);
      setSelectedBenefit(parsed.benefit);
      setModuleQuery(parsed.query);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nfz-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', fontScale);
    localStorage.setItem('nfz-font-scale', fontScale);
  }, [fontScale]);

  useEffect(() => {
    setGlobalApiMode(apiMode);
  }, [apiMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = useCallback(
    (nextRoute: RouteView, payload?: { catalog?: BenefitCatalogId; benefit?: BenefitListItem; query?: string }) => {
      const nextCat = payload?.catalog || catalog;
      const nextBen = payload?.benefit !== undefined ? payload.benefit : nextRoute === 'benefits' ? selectedBenefit : null;
      if (payload?.catalog) setCatalog(payload.catalog);
      if (payload?.benefit !== undefined) setSelectedBenefit(payload.benefit);
      setModuleQuery(payload?.query);
      setRoute(nextRoute);

      const targetHash = buildHashLocation(nextRoute, nextCat, nextBen, payload?.query);
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [catalog, selectedBenefit],
  );

  const handleBenefitChange = useCallback(
    (b: BenefitListItem) => {
      setSelectedBenefit(b);
      const targetHash = buildHashLocation('benefits', b.catalog, b);
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    },
    [],
  );

  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackdrop theme={theme} />

      <Navbar
        route={route}
        catalog={catalog}
        theme={theme}
        fontScale={fontScale}
        apiMode={apiMode}
        onNavigate={(r) => handleNavigate(r)}
        onChangeTheme={setTheme}
        onChangeFontScale={setFontScale}
        onToggleApiMode={() => setApiMode((m) => (m === 'auto' ? 'demo' : 'auto'))}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenContact={() => setContactOpen(true)}
      />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-6xl px-4 py-20 text-center text-xs text-[var(--text-muted)]">
              Wczytywanie modułu...
            </div>
          }
        >
          <motion.div
            key={`${route}-${catalog}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {route === 'home' && <HomePage onNavigate={handleNavigate} onOpenSearch={() => setSearchOpen(true)} />}
            {route === 'benefits' && (
              <BenefitsPage
                catalog={catalog}
                onChangeCatalog={(c) => {
                  setSelectedBenefit(null);
                  setCatalog(c);
                  window.history.replaceState(null, '', buildHashLocation('benefits', c));
                }}
                initialBenefit={selectedBenefit}
                onBenefitSelected={handleBenefitChange}
              />
            )}
            {route === 'pharmacy' && <PharmacyPage onNavigate={handleNavigate} initialQuery={moduleQuery} />}
            {route === 'programs' && <DrugProgramsPage onNavigate={handleNavigate} initialQuery={moduleQuery} />}
            {route === 'chemotherapy' && <ChemotherapyPage onNavigate={handleNavigate} initialQuery={moduleQuery} />}
            {route === 'api-hub' && <ApiHubPage />}
            {route === 'accessibility' && <AccessibilityPage />}
          </motion.div>
        </Suspense>
      </main>

      <FooterAndFloatingHud
        onNavigate={(r) => handleNavigate(r)}
        contactOpen={contactOpen}
        setContactOpen={setContactOpen}
      />

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={handleNavigate} />
      <ToastHost />
    </div>
  );
}
