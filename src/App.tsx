import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { CommandPalette } from './components/CommandPalette';
import { FooterAndFloatingHud, Navbar } from './components/NavbarAndShell';
import { AccessibilityPage } from './pages/AccessibilityPage';
import { ApiHubPage } from './pages/ApiHubPage';
import { BenefitsPage } from './pages/BenefitsPage';
import { ChemotherapyPage } from './pages/ChemotherapyPage';
import { DrugProgramsPage } from './pages/DrugProgramsPage';
import { HomePage } from './pages/HomePage';
import { PharmacyPage } from './pages/PharmacyPage';
import { setGlobalApiMode } from './services/nfzApi';
import type { ApiMode, BenefitCatalogId, BenefitListItem, ContrastMode, FontScale, RouteView } from './types/nfz';

export default function App() {
  const [route, setRoute] = useState<RouteView>('home');
  const [catalog, setCatalog] = useState<BenefitCatalogId>('1a');
  const [selectedBenefit, setSelectedBenefit] = useState<BenefitListItem | null>(null);
  const [moduleQuery, setModuleQuery] = useState<string | undefined>(undefined);

  const [theme, setTheme] = useState<ContrastMode>(() => {
    return (localStorage.getItem('nfz-theme') as ContrastMode) || 'ultra-dark';
  });
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    return (localStorage.getItem('nfz-font-scale') as FontScale) || 'normal';
  });
  const [apiMode, setApiMode] = useState<ApiMode>('auto');
  const [searchOpen, setSearchOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  // Sync theme & font scale to document root for WCAG compliance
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

  // Global Ctrl+K / Cmd+K shortcut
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
      if (payload?.catalog) setCatalog(payload.catalog);
      if (payload?.benefit) setSelectedBenefit(payload.benefit);
      setModuleQuery(payload?.query);
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
              }}
              initialBenefit={selectedBenefit}
            />
          )}
          {route === 'pharmacy' && <PharmacyPage onNavigate={handleNavigate} initialQuery={moduleQuery} />}
          {route === 'programs' && <DrugProgramsPage onNavigate={handleNavigate} initialQuery={moduleQuery} />}
          {route === 'chemotherapy' && <ChemotherapyPage onNavigate={handleNavigate} initialQuery={moduleQuery} />}
          {route === 'api-hub' && <ApiHubPage />}
          {route === 'accessibility' && <AccessibilityPage />}
        </motion.div>
      </main>

      <FooterAndFloatingHud
        onNavigate={(r) => handleNavigate(r)}
        contactOpen={contactOpen}
        setContactOpen={setContactOpen}
      />

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={handleNavigate} />
    </div>
  );
}
