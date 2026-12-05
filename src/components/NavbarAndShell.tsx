import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  Accessibility,
  ArrowUp,
  ChevronRight,
  Database,
  ExternalLink,
  Eye,
  HeartPulse,
  Mail,
  Menu,
  Moon,
  Pill,
  Search,
  Sparkles,
  Stethoscope,
  Sun,
  Terminal,
  Wifi,
  X,
} from 'lucide-react';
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
    return scrollY.on('change', (v) => setScrolled(v > 32));
  }, [scrollY]);

  const navItems: { id: RouteView; label: string; icon: React.ReactNode; activeMatch: RouteView[] }[] = [
    { id: 'home', label: 'Strona główna', icon: <Sparkles className="h-4 w-4" />, activeMatch: ['home'] },
    { id: 'benefits', label: 'Statystyka Świadczenia', icon: <Stethoscope className="h-4 w-4" />, activeMatch: ['benefits'] },
    { id: 'pharmacy', label: 'Statystyka Leki', icon: <Pill className="h-4 w-4" />, activeMatch: ['pharmacy', 'programs', 'chemotherapy'] },
    { id: 'api-hub', label: 'API Live', icon: <Terminal className="h-4 w-4" />, activeMatch: ['api-hub'] },
  ];

  const breadcrumbTrail = (): string[] => {
    if (route === 'home') return ['Strona główna'];
    if (route === 'benefits') {
      const cat = BENEFIT_CATALOGS.find((c) => c.id === catalog);
      return ['Strona główna', 'Statystyka świadczenia', cat?.shortName || 'Świadczenia JGP'];
    }
    if (route === 'pharmacy') return ['Strona główna', 'Statystyka leki', 'Refundacja apteczna'];
    if (route === 'programs') return ['Strona główna', 'Statystyka leki', 'Programy lekowe'];
    if (route === 'chemotherapy') return ['Strona główna', 'Statystyka leki', 'Chemioterapia'];
    if (route === 'api-hub') return ['Strona główna', 'Otwarte API'];
    if (route === 'accessibility') return ['Strona główna', 'Dostępność WCAG'];
    return ['Strona główna'];
  };

  return (
    <>
      {/* Glowing Scroll Progress Laser Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-[70] h-[3px] origin-left bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 shadow-[0_0_14px_rgba(56,189,248,0.9)]"
      />

      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
        <motion.div
          animate={{
            paddingTop: scrolled ? 8 : 12,
            paddingBottom: scrolled ? 8 : 12,
          }}
          className={`mx-auto max-w-7xl rounded-2xl px-4 transition-all duration-300 ${
            scrolled ? 'glass-panel-strong shadow-2xl' : 'glass-panel'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            {/* NFZ ULTRA Animated Brand */}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="group flex items-center gap-3 text-left focus:outline-none"
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-nfz-700 to-cyan-500 shadow-[0_0_24px_rgba(37,99,235,0.5)] transition group-hover:scale-105">
                <HeartPulse className="h-5 w-5 text-white" />
                <span className="absolute -right-1 -top-1 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-cyan-400" />
                </span>
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold tracking-tight sm:text-base">
                  <span>MedStat</span>
                  <span className="rounded-md bg-gradient-to-r from-cyan-400/20 to-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-cyan-300 ring-1 ring-cyan-400/30">
                    ULTRA
                  </span>
                </div>
                <div className="hidden text-[11px] text-[var(--text-muted)] sm:block">
                  Otwarte Statystyki Zdrowia · Open Source
                </div>
              </div>
            </button>

            {/* Primary Spring Pill Navigation */}
            <nav className="hidden items-center gap-0.5 rounded-xl bg-white/5 p-1 ring-1 ring-white/10 md:flex">
              {navItems.map((item) => {
                const isActive = item.activeMatch.includes(route);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition xl:px-3.5 xl:py-2 ${
                      isActive ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 shadow-[0_0_20px_rgba(56,189,248,0.45)]"
                      />
                    )}
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Search ⌘K, Live API Mode, WCAG Bar */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenSearch}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-xs text-[var(--text-secondary)] transition hover:border-cyan-400/40 hover:text-[var(--text-primary)]"
                title="Szybkie wyszukiwanie (Ctrl+K)"
              >
                <Search className="h-3.5 w-3.5 text-cyan-400" />
                <span className="hidden xl:inline">Szukaj...</span>
                <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
              </button>

              <button
                type="button"
                onClick={onToggleApiMode}
                title="Przełącz tryb pobierania danych: Live API NFZ lub natychmiastowy bufor Demo"
                className={`hidden items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition sm:flex ${
                  apiMode === 'auto'
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'border-amber-400/35 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                }`}
              >
                {apiMode === 'auto' ? <Wifi className="h-3.5 w-3.5" /> : <Database className="h-3.5 w-3.5" />}
                <span>{apiMode === 'auto' ? 'API LIVE' : 'TRYB DEMO'}</span>
              </button>

              {/* WCAG Accessibility Controls Popover Trigger */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setWcagOpen((v) => !v)}
                  aria-label="Zmiana kontrastu i wielkości czcionki"
                  title="Dostępność WCAG: czcionka (A/A+/A++) i kontrast"
                  className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-semibold transition hover:border-cyan-400/40"
                >
                  <Accessibility className="h-4 w-4 text-cyan-400" />
                  <span className="hidden md:inline">WCAG</span>
                </button>

                <AnimatePresence>
                  {wcagOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="glass-panel-strong absolute right-0 mt-2.5 w-72 rounded-2xl p-4 shadow-2xl"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-400">
                          <Eye className="h-3.5 w-3.5" /> Ustawienia WCAG 2.1
                        </span>
                        <button type="button" onClick={() => setWcagOpen(false)} className="rounded p-1 hover:bg-white/10">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mb-3">
                        <div className="mb-1.5 text-[11px] font-medium text-[var(--text-muted)]">Wielkość czcionki</div>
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
                              className={`rounded-xl border py-1.5 text-sm font-bold transition ${
                                fontScale === f.id
                                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                                  : 'border-white/10 bg-white/5 hover:border-white/30'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 text-[11px] font-medium text-[var(--text-muted)]">Motyw i kontrast</div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {(
                            [
                              { id: 'ultra-dark', label: 'Ultra Dark Glass (domyślny)', icon: <Moon className="h-3.5 w-3.5" />, badge: 'bg-slate-900 text-cyan-300 border-cyan-400/50' },
                              { id: 'crystal-light', label: 'Kryształowy Jasny (Vision)', icon: <Sun className="h-3.5 w-3.5" />, badge: 'bg-white text-blue-900 border-blue-400' },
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
                                  ? 'border-cyan-400 bg-cyan-500/15'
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

              {/* Mobile Menu Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenu((v) => !v)}
                className="rounded-xl border border-white/15 bg-white/5 p-2 md:hidden"
                aria-label="Menu dodatkowe"
              >
                {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          <AnimatePresence>
            {mobileMenu && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden md:hidden"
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
                      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold ${
                        item.activeMatch.includes(route) ? 'bg-blue-600 text-white' : 'bg-white/5'
                      }`}
                    >
                      {item.icon}
                      {item.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </header>

      {/* Non-sticky Breadcrumb Bar so scrolled tables never bleed behind it */}
      {route !== 'home' && (
        <div className="mx-auto mt-3 flex max-w-7xl items-center gap-1.5 px-5 text-xs text-[var(--text-muted)] sm:px-7">
          {breadcrumbTrail().map((crumb, idx, arr) => (
            <React.Fragment key={crumb}>
              {idx === 0 ? (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="transition hover:text-cyan-400"
                >
                  {crumb}
                </button>
              ) : (
                <span className={idx === arr.length - 1 ? 'font-semibold text-[var(--text-primary)]' : ''}>
                  {crumb}
                </span>
              )}
              {idx < arr.length - 1 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
            </React.Fragment>
          ))}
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
    return scrollY.on('change', (v) => setShowTop(v > 340));
  }, [scrollY]);

  return (
    <>
      <footer className="relative mt-24 border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <div className="font-semibold text-[var(--text-secondary)]">
              MedStat ULTRA · Open Source (MIT License) · Publiczne API otwartych danych zdrowotnych
            </div>
            <div>
              Niezależny projekt wizualizujący publiczne dane REST API. Dane reprezentują wartości statystyczne i nie stanowią źródła informacji finansowej.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('api-hub')}
              className="transition hover:text-cyan-400"
            >
              Otwarte API
            </button>
            <button
              type="button"
              onClick={() => onNavigate('accessibility')}
              className="transition hover:text-cyan-400"
            >
              Dostępność WCAG
            </button>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-cyan-400/50"
            >
              <Mail className="h-3.5 w-3.5 text-cyan-400" />
              O projekcie
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Back-to-Top Glass Pill */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 24, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.85 }}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="glass-panel-strong fixed bottom-24 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-cyan-300 shadow-[0_12px_36px_rgba(2,132,199,0.4)]"
          >
            <ArrowUp className="h-4 w-4" />
            <span className="hidden sm:inline">Przejdź do góry</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Official NFZ Contact Info Glass Modal */}
      <AnimatePresence>
        {contactOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setContactOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-strong w-full max-w-md rounded-3xl p-6"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">O projekcie — MedStat ULTRA</h3>
                <button type="button" onClick={() => setContactOpen(false)} className="rounded-lg p-1 hover:bg-white/10">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">MedStat ULTRA</strong> to niezależna, otwartoźródłowa aplikacja (licencja <strong className="text-cyan-400">MIT</strong>) prezentująca publiczne statystyki medyczne pobierane na żywo z otwartych publicznych REST API (<code className="font-mono text-xs">api.nfz.gov.pl</code>). Projekt nie jest powiązany z żadną instytucją państwową.
              </p>
              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold hover:bg-white/10"
                >
                  Zamknij
                </button>
                <a
                  href="https://github.com/damiantomczyszyn/statystyki-api"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:brightness-110"
                >
                  Repozytorium GitHub
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
