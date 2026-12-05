import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  Accessibility,
  ArrowUp,
  ChevronRight,
  Database,
  ExternalLink,
  Eye,
  HeartPulse,
  Info,
  Link2,
  Menu,
  Moon,
  Search,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import { showToast } from './Toast';
import type { ApiMode, BenefitCatalogId, ContrastMode, FontScale, RouteView } from '../types/nfz';
import { BENEFIT_CATALOGS } from '../data/mockDatasets';

interface NavbarProps {
  route: RouteView;
  catalog: BenefitCatalogId;
  theme: ContrastMode;
  fontScale: FontScale;
  apiMode: ApiMode;
  onNavigate: (route: RouteView) => void;
  onChangeTheme: (t: ContrastMode) => void;
  onChangeFontScale: (f: FontScale) => void;
  onToggleApiMode: () => void;
  onOpenSearch: () => void;
  onOpenContact: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  route,
  catalog,
  theme,
  fontScale,
  apiMode,
  onNavigate,
  onChangeTheme,
  onChangeFontScale,
  onToggleApiMode,
  onOpenSearch,
}) => {
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const [scrolled, setScrolled] = useState(false);
  const [wcagOpen, setWcagOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    return scrollY.on('change', (v) => setScrolled(v > 24));
  }, [scrollY]);

  const navItems: { id: RouteView; label: string; activeMatch: RouteView[] }[] = [
    { id: 'home', label: 'Start', activeMatch: ['home'] },
    { id: 'benefits', label: 'Świadczenia', activeMatch: ['benefits'] },
    { id: 'pharmacy', label: 'Leki', activeMatch: ['pharmacy', 'programs', 'chemotherapy'] },
    { id: 'api-hub', label: 'Otwarte API', activeMatch: ['api-hub'] },
  ];

  const breadcrumbTrail = (): string[] => {
    if (route === 'home') return ['Start'];
    if (route === 'benefits') {
      const cat = BENEFIT_CATALOGS.find((c) => c.id === catalog);
      return ['Start', 'Świadczenia', cat?.shortName || 'Świadczenia JGP'];
    }
    if (route === 'pharmacy') return ['Start', 'Leki', 'Refundacja apteczna'];
    if (route === 'programs') return ['Start', 'Leki', 'Programy lekowe'];
    if (route === 'chemotherapy') return ['Start', 'Leki', 'Chemioterapia'];
    if (route === 'api-hub') return ['Start', 'Otwarte API'];
    if (route === 'accessibility') return ['Start', 'Dostępność WCAG'];
    return ['Start'];
  };

  return (
    <>
      {/* Subtle 2px scroll progress hairline */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left bg-blue-500/80"
      />

      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
        <div
          className={`mx-auto max-w-6xl rounded-2xl px-4 py-2.5 transition-all duration-300 ${
            scrolled ? 'glass-panel-strong shadow-xl' : 'glass-panel'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            {/* Quiet, human brand */}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="group flex items-center gap-2.5 text-left focus:outline-none"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/90 text-white shadow-sm transition group-hover:bg-blue-500">
                <HeartPulse className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <div className="font-display text-sm font-semibold tracking-tight sm:text-[15px]">
                  Statystyki Zdrowia
                </div>
                <div className="hidden text-[11px] text-[var(--text-muted)] sm:block">
                  Otwarte dane medyczne
                </div>
              </div>
            </button>

            {/* Clean inline navigation (visible from lg to prevent 916px crowding) */}
            <nav className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => {
                const isActive = item.activeMatch.includes(route);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`relative rounded-xl px-3.5 py-2 text-[13px] font-medium transition ${
                      isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-blue-500/15 ring-1 ring-blue-400/30"
                      />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Restrained utility controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenSearch}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition hover:border-white/25 hover:text-[var(--text-primary)]"
                title="Szukaj w całym portalu (Ctrl+K)"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Szukaj</span>
                <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
              </button>

              <button
                type="button"
                onClick={onToggleApiMode}
                title="Przełącz tryb: połączenie z otwartym API lub lokalny bufor danych"
                className={`hidden items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition sm:flex ${
                  apiMode === 'auto'
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/25 bg-amber-500/10 text-amber-300'
                }`}
              >
                {apiMode === 'auto' ? <Wifi className="h-3.5 w-3.5" /> : <Database className="h-3.5 w-3.5" />}
                <span>{apiMode === 'auto' ? 'Live' : 'Demo'}</span>
              </button>

              {/* 1-Click Dark / Light Theme Switch */}
              <button
                type="button"
                onClick={() => onChangeTheme(theme === 'crystal-light' ? 'ultra-dark' : 'crystal-light')}
                aria-label="Przełącz motyw jasny i ciemny"
                title={theme === 'crystal-light' ? 'Przełącz na motyw ciemny' : 'Przełącz na motyw jasny'}
                className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-[var(--text-secondary)] transition hover:border-white/25 hover:text-[var(--text-primary)]"
              >
                {theme === 'crystal-light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
              </button>

              {/* WCAG Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setWcagOpen((v) => !v)}
                  aria-label="Ustawienia wyglądu i dostępności"
                  title="Wygląd, motyw jasny/ciemny i WCAG"
                  className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-white/25 hover:text-[var(--text-primary)]"
                >
                  <Accessibility className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Widok</span>
                </button>

                <AnimatePresence>
                  {wcagOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      className="glass-panel-strong absolute right-0 mt-2.5 w-72 rounded-2xl p-4 shadow-2xl"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                          <Eye className="h-3.5 w-3.5 text-blue-400" /> Wygląd i dostępność WCAG
                        </span>
                        <button type="button" onClick={() => setWcagOpen(false)} className="rounded p-1 hover:bg-white/10">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mb-3.5">
                        <div className="mb-1.5 text-[11px] text-[var(--text-muted)]">Rozmiar tekstu</div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'normal', label: 'A' },
                              { id: 'large', label: 'A+' },
                              { id: 'xlarge', label: 'A++' },
                            ] as { id: FontScale; label: string }[]
                          ).map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => onChangeFontScale(f.id)}
                              className={`rounded-xl border py-1.5 text-sm font-semibold transition ${
                                fontScale === f.id
                                  ? 'border-blue-400 bg-blue-500/15 text-blue-300'
                                  : 'border-white/10 bg-white/5 hover:border-white/25'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 text-[11px] text-[var(--text-muted)]">Motyw i kontrast</div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {(
                            [
                              { id: 'ultra-dark', label: 'Ciemny (domyślny)', icon: <Moon className="h-3.5 w-3.5" />, badge: 'bg-slate-900 text-slate-200 border-slate-600' },
                              { id: 'crystal-light', label: 'Jasny', icon: <Sun className="h-3.5 w-3.5" />, badge: 'bg-white text-slate-900 border-slate-300' },
                              { id: 'hc-white-black', label: 'Kontrast: Biały na czarnym', icon: <span className="font-bold">A</span>, badge: 'bg-black text-white border-white' },
                              { id: 'hc-yellow-black', label: 'Kontrast: Żółty na czarnym', icon: <span className="font-bold">A</span>, badge: 'bg-black text-yellow-300 border-yellow-300' },
                              { id: 'hc-black-yellow', label: 'Kontrast: Czarny na żółtym', icon: <span className="font-bold">A</span>, badge: 'bg-yellow-300 text-black border-black' },
                            ] as const
                          ).map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => onChangeTheme(m.id)}
                              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                                theme === m.id
                                  ? 'border-blue-400 bg-blue-500/15'
                                  : 'border-white/10 bg-white/5 hover:border-white/25'
                              }`}
                            >
                              <span>{m.label}</span>
                              <span className={`flex h-6 w-6 items-center justify-center rounded-md border text-[11px] ${m.badge}`}>
                                {m.icon}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenu((v) => !v)}
                className="rounded-xl border border-white/10 bg-white/5 p-2 lg:hidden"
                aria-label="Menu"
              >
                {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenu && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden lg:hidden"
              >
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        setMobileMenu(false);
                      }}
                      className={`rounded-xl px-3 py-2 text-left text-xs font-medium ${
                        item.activeMatch.includes(route) ? 'bg-blue-600 text-white' : 'bg-white/5'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Non-sticky quiet breadcrumbs + Share current URL button */}
      {route !== 'home' && (
        <div className="mx-auto mt-4 flex max-w-6xl items-center justify-between gap-2 px-4 text-xs text-[var(--text-muted)] sm:px-6">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {breadcrumbTrail().map((crumb, idx, arr) => (
              <React.Fragment key={crumb}>
                {idx === 0 ? (
                  <button type="button" onClick={() => onNavigate('home')} className="transition hover:text-[var(--text-primary)]">
                    {crumb}
                  </button>
                ) : (
                  <span className={idx === arr.length - 1 ? 'font-medium text-[var(--text-primary)]' : ''}>{crumb}</span>
                )}
                {idx < arr.length - 1 && <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" />}
              </React.Fragment>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              showToast('Skopiowano bezpośredni link do tego widoku');
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] text-[var(--text-muted)] transition hover:bg-white/5 hover:text-[var(--text-primary)]"
            title="Skopiuj link do obecnego widoku"
          >
            <Link2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kopiuj link</span>
          </button>
        </div>
      )}
    </>
  );
};

export const FooterAndFloatingHud: React.FC<{
  onNavigate: (route: RouteView) => void;
  contactOpen: boolean;
  setContactOpen: (v: boolean) => void;
}> = ({ onNavigate, contactOpen, setContactOpen }) => {
  const { scrollY } = useScroll();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    return scrollY.on('change', (v) => setShowTop(v > 420));
  }, [scrollY]);

  return (
    <>
      <footer className="relative mt-24 border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-medium text-[var(--text-secondary)]">
              Statystyki Zdrowia · Open Source (MIT License)
            </div>
            <div>
              Niezależny projekt wizualizujący otwarte dane publiczne. Dane mają charakter statystyczny i nie stanowią źródła informacji finansowej.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => onNavigate('api-hub')} className="transition hover:text-[var(--text-primary)]">
              Otwarte API
            </button>
            <button type="button" onClick={() => onNavigate('accessibility')} className="transition hover:text-[var(--text-primary)]">
              Dostępność WCAG
            </button>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-1.5 transition hover:text-[var(--text-primary)]"
            >
              <Info className="h-3.5 w-3.5" />
              O projekcie
            </button>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="glass-panel-strong fixed bottom-20 right-5 z-40 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] shadow-lg transition hover:text-[var(--text-primary)]"
            aria-label="Przejdź do góry"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Do góry</span>
          </motion.button>
        )}
      </AnimatePresence>

      {createPortal(
        <AnimatePresence>
          {contactOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setContactOpen(false)}
              className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                initial={{ scale: 0.95, y: 12, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.96, y: 8, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-panel-strong w-full max-w-md rounded-2xl p-6"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold">O projekcie</h3>
                  <button type="button" onClick={() => setContactOpen(false)} className="rounded-lg p-1 hover:bg-white/10">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  To niezależny, otwartoźródłowy interfejs (licencja <strong className="text-[var(--text-primary)]">MIT</strong>) ułatwiający przeglądanie i filtrowanie publicznych statystyk medycznych pobieranych bezpośrednio z otwartych REST API (<code className="font-mono text-xs">api.nfz.gov.pl</code>). Projekt nie jest afiliowany z żadną instytucją państwową.
                </p>
                <div className="mt-6 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setContactOpen(false)}
                    className="rounded-xl border border-white/10 px-4 py-2 text-xs font-medium hover:bg-white/5"
                  >
                    Zamknij
                  </button>
                  <a
                    href="https://github.com/damiantomczyszyn/statystyki-api"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
                  >
                    GitHub
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
};
