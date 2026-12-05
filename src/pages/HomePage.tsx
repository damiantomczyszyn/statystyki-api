import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  Database,
  ExternalLink,
  HeartPulse,
  Layers,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
  Terminal,
  Zap,
} from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { GlassCard } from '../components/GlassCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { GlassTooltip } from '../components/ChartsShared';
import {
  BENEFIT_CATALOGS,
  CURATED_BENEFITS,
  CURATED_CHEMOTHERAPY_DATA,
  CURATED_DRUG_PROGRAMS_DATA,
  CURATED_PHARMACY_DATA,
} from '../data/mockDatasets';
import { pingAllNfzApis } from '../services/nfzApi';
import type { BenefitCatalogId, BenefitListItem, RouteView } from '../types/nfz';
import { formatCompactCurrency, formatNumber } from '../utils/formatters';

interface HomePageProps {
  onNavigate: (route: RouteView, payload?: { catalog?: BenefitCatalogId; benefit?: BenefitListItem; query?: string }) => void;
  onOpenSearch: () => void;
}

const STORY_PILLARS = [
  {
    id: 'jgp',
    number: '01',
    route: 'benefits' as RouteView,
    badge: '5 katalogów · 2013–2024',
    title: 'Statystyki świadczeń opieki zdrowotnej',
    description:
      'Kompleksowe dane o hospitalizacjach w wymiarze ogólnym, rozliczeniowym, medycznym (ICD-9 / ICD-10) oraz w analizie przekrojowej dla katalogów: JGP, świadczeń odrębnych, do sumowania, radioterapii i wysokospecjalistycznych.',
    accent: 'from-cyan-400 via-blue-500 to-indigo-500',
    icon: Stethoscope,
    apiSlug: 'app-stat-api-jgp',
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-jgp/',
    highlights: ['883 grupy JGP (19 sekcji)', 'Podział na 16 OW NFZ i typy szpitali', 'Histogram czasu pobytu i procedury ICD-9'],
    chartData: [
      { name: '2019', val: 9420 },
      { name: '2020', val: 7650 },
      { name: '2021', val: 8410 },
      { name: '2022', val: 8890 },
      { name: '2023', val: 9120 },
      { name: '2024', val: 8995 },
    ],
    metricLabel: 'Przykład: E10 OZW — hospitalizacje',
    metricValue: '8 995',
  },
  {
    id: 'ra',
    number: '02',
    route: 'pharmacy' as RouteView,
    badge: '12 714 pozycji · Grupy ATC',
    title: 'Statystyki refundacji aptecznej',
    description:
      'Ilości opakowań i wartości leków refundowanych przez NFZ w podziale na produkty lecznicze (EAN/GTIN), substancje czynne, grupy ATC, obszary terytorialne aptek, płeć, wiek oraz uprawnienia 75+.',
    accent: 'from-emerald-400 via-teal-500 to-cyan-500',
    icon: Pill,
    apiSlug: 'app-stat-api-ra',
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-ra/',
    highlights: ['12,98 mld zł refundacji (2024)', 'TOP 10 wg kwoty i liczby opakowań', 'Wykresy dotacji i dopłat pacjenta'],
    chartData: CURATED_PHARMACY_DATA.monthly.slice(0, 6).map((m) => ({
      name: m.label,
      val: Math.round(m.refund / 1_000_000),
    })),
    metricLabel: 'Miesięczna refundacja (mln zł)',
    metricValue: '1 082 mln zł',
  },
  {
    id: 'pl',
    number: '03',
    route: 'programs' as RouteView,
    badge: '142 programy · Onkologia i choroby rzadkie',
    title: 'Statystyki leków w programach lekowych',
    description:
      'Liczba pacjentów oraz wartość refundacji (wg kwoty rozliczonej) innowacyjnych terapii biologicznych i onkologicznych w katalogu programów lekowych w podziale na programy, substancje czynne, płeć i grupy wiekowe.',
    accent: 'from-violet-400 via-purple-500 to-fuchsia-500',
    icon: Sparkles,
    apiSlug: 'app-stat-api-pl',
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-pl/',
    highlights: ['11,48 mld zł rocznej refundacji', 'Dwupierścieniowe wykresy demograficzne', 'Liderzy: B.06 Rak płuca, B.09FM Rak piersi'],
    chartData: CURATED_DRUG_PROGRAMS_DATA.yearly.map((y) => ({
      name: y.label,
      val: Math.round(y.refund / 1_000_000_000 * 10) / 10,
    })),
    metricLabel: 'Dynamika roczna (mld zł)',
    metricValue: '+21,9% r/r',
  },
  {
    id: 'ch',
    number: '04',
    route: 'chemotherapy' as RouteView,
    badge: '98 substancji czynnych',
    title: 'Statystyki leków w chemioterapii',
    description:
      'Szczegółowe zestawienia liczby pacjentów i wartości refundacji leków stosowanych w katalogu chemioterapii — z rozbiciem na substancje czynne, drogi podania, płeć i grupy wiekowe pacjentów.',
    accent: 'from-rose-400 via-pink-500 to-orange-500',
    icon: Syringe,
    apiSlug: 'app-stat-api-ch',
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-ch/',
    highlights: ['724,9 mln zł refundacji rocznie', 'Pełne profile demograficzne leków', 'Trendy miesięczne i wieloletnie 2018–2024'],
    chartData: CURATED_CHEMOTHERAPY_DATA.monthly.slice(0, 6).map((m) => ({
      name: m.label,
      val: Math.round(m.refund / 1_000_000),
    })),
    metricLabel: 'Średnio miesięcznie (mln zł)',
    metricValue: '60,4 mln zł',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenSearch }) => {
  // Hero scroll choreography
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroTitleY = useTransform(heroProgress, [0, 1], [0, -110]);
  const heroTitleOpacity = useTransform(heroProgress, [0, 0.75], [1, 0.08]);
  const consoleRotateX = useTransform(heroProgress, [0, 0.65], [13, 0]);
  const consoleScale = useTransform(heroProgress, [0, 0.65], [0.95, 1.03]);
  const consoleY = useTransform(heroProgress, [0, 1], [0, -55]);

  // Sticky showcase scroll choreography via exact IntersectionObserver
  const storyRef = useRef<HTMLDivElement | null>(null);
  const pillarRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activePillarIdx, setActivePillarIdx] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.pillarIndex);
            if (!Number.isNaN(idx)) setActivePillarIdx(idx);
          }
        });
      },
      { rootMargin: '-32% 0px -45% 0px', threshold: 0.1 },
    );
    pillarRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Parallax row for catalogs
  const catRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: catProgress } = useScroll({
    target: catRef,
    offset: ['start end', 'end start'],
  });
  const parallaxLeft = useTransform(catProgress, [0, 1], [28, -28]);
  const parallaxRight = useTransform(catProgress, [0, 1], [-24, 24]);

  // Live API ping telemetry
  const [apiStatus, setApiStatus] = useState<Record<'jgp' | 'ra' | 'pl' | 'ch', { ok: boolean; ms: number; version: string }> | null>(null);

  useEffect(() => {
    let active = true;
    pingAllNfzApis().then((res) => {
      if (active) setApiStatus(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const activePillar = STORY_PILLARS[activePillarIdx];
  const ActiveIcon = activePillar.icon;

  return (
    <div className="relative">
      {/* ================================================================
          SECTION 1: CINEMATIC 3D SCROLL-LINKED HERO + FLOATING GLASS CONSOLE
      ================================================================ */}
      <section ref={heroRef} className="relative mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:pt-16">
        <motion.div style={{ y: heroTitleY, opacity: heroTitleOpacity }} className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold text-cyan-300 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
            </span>
            <span>Połączono z 4 otwartymi publicznymi API zdrowotnymi</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl"
          >
            <span className="text-gradient-ultra">Statystyki Zdrowia</span>
            <br />
            <span className="text-[var(--text-primary)]">w nowej odsłonie</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
          >
            Niezależna platforma open-source analizująca publiczne otwarte dane medyczne: hospitalizacje JGP,
            refundację apteczną, programy lekowe i chemioterapię — z płynną wizualizacją w czasie rzeczywistym i eksportem CSV/JSON.
          </motion.p>

          {/* Primary Magnetic Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('benefits', { catalog: '1a' })}
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-[length:200%_100%] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_36px_rgba(37,99,235,0.45)] transition-all hover:bg-right"
            >
              <Stethoscope className="h-4 w-4" />
              <span>Statystyka Świadczenia (JGP)</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('pharmacy')}
              className="glass-panel inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-bold transition hover:border-cyan-400/50"
            >
              <Pill className="h-4 w-4 text-emerald-400" />
              <span>Statystyka Leki i Refundacja</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenSearch}
              className="glass-panel inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:border-cyan-400/40 hover:text-[var(--text-primary)]"
            >
              <Search className="h-4 w-4 text-cyan-400" />
              <span>Szybki skok</span>
              <kbd className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">Ctrl K</kbd>
            </motion.button>
          </motion.div>
        </motion.div>

        {/* 3D PERSPECTIVE SCROLL-FLATTENING GLASS TELEMETRY CONSOLE */}
        <div className="mt-14" style={{ perspective: '1400px' }}>
          <motion.div
            style={{
              rotateX: consoleRotateX,
              scale: consoleScale,
              y: consoleY,
              transformStyle: 'preserve-3d',
            }}
            initial={{ opacity: 0, y: 42 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <GlassCard strong className="relative overflow-hidden rounded-3xl p-5 sm:p-7">
              {/* Decorative top glass reflection bar */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 font-mono text-xs text-[var(--text-muted)]">
                    medstat://ultra/telemetry-2024
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                    <Zap className="h-3.5 w-3.5" /> 4 moduły · Live REST API
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('api-hub')}
                    className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-[var(--text-secondary)] ring-1 ring-white/10 transition hover:text-cyan-300"
                  >
                    <Terminal className="h-3.5 w-3.5" /> Konsola API
                  </button>
                </div>
              </div>

              {/* 4 Live Animated Hero KPI Tiles */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => onNavigate('pharmacy')}
                  className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-emerald-400/45 hover:bg-emerald-500/[0.07]"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>Refundacja apteczna (2024)</span>
                    <Pill className="h-4 w-4 text-emerald-400 transition group-hover:scale-110" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-emerald-300">
                    <AnimatedCounter value={12.98} formatter={(n) => `${n.toFixed(2).replace('.', ',')} mld zł`} />
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-secondary)]">458,9 mln opakowań · 12 714 pozycji</div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('programs')}
                  className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-violet-400/45 hover:bg-violet-500/[0.07]"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>Programy lekowe (2024)</span>
                    <Sparkles className="h-4 w-4 text-violet-400 transition group-hover:scale-110" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-violet-300">
                    <AnimatedCounter value={11.48} formatter={(n) => `${n.toFixed(2).replace('.', ',')} mld zł`} />
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-secondary)]">142 programy · 242 tys. pacjentów</div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('benefits', { catalog: '1a' })}
                  className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-cyan-400/45 hover:bg-cyan-500/[0.07]"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>Katalog Świadczeń JGP</span>
                    <Stethoscope className="h-4 w-4 text-cyan-400 transition group-hover:scale-110" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-cyan-300">
                    <AnimatedCounter value={883} formatter={(n) => `${Math.round(n)} grup`} />
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-secondary)]">5 katalogów (1a–1w) · 16 OW NFZ</div>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('chemotherapy')}
                  className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-rose-400/45 hover:bg-rose-500/[0.07]"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>Chemioterapia (2024)</span>
                    <Syringe className="h-4 w-4 text-rose-400 transition group-hover:scale-110" />
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-rose-300">
                    <AnimatedCounter value={724.9} formatter={(n) => `${n.toFixed(1).replace('.', ',')} mln zł`} />
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-secondary)]">98 substancji · 182 tys. pacjentów</div>
                </button>
              </div>

              {/* Live Monthly Multi-Stream Preview Chart inside Console */}
              <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 lg:col-span-2">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                      <Activity className="h-4 w-4 text-cyan-400" />
                      Puls wydatków refundacyjnych NFZ — 2024 (Apteki vs Programy lekowe)
                    </span>
                    <span className="font-mono text-[11px] text-cyan-300">mln zł / mies.</span>
                  </div>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={CURATED_PHARMACY_DATA.monthly.map((m, i) => ({
                          label: m.label,
                          Apteki: Math.round(m.refund / 1_000_000),
                          Programy: Math.round((CURATED_DRUG_PROGRAMS_DATA.monthly[i]?.refund || 930_000_000) / 1_000_000),
                        }))}
                      >
                        <defs>
                          <linearGradient id="heroCyan" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.5} />
                            <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="heroViolet" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<GlassTooltip />} />
                        <Area type="monotone" dataKey="Apteki" name="Refundacja apteczna (mln zł)" stroke="#38bdf8" strokeWidth={2.5} fill="url(#heroCyan)" />
                        <Area type="monotone" dataKey="Programy" name="Programy lekowe (mln zł)" stroke="#a78bfa" strokeWidth={2.5} fill="url(#heroViolet)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Quick Launch Hotspots */}
                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div>
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                      <HeartPulse className="h-4 w-4" /> Szybkie raporty 1-klik
                    </div>
                    <div className="space-y-2">
                      {[
                        {
                          label: 'E10 OZW — Kardiologia inwazyjna',
                          tag: 'JGP 1a',
                          onClick: () => onNavigate('benefits', { catalog: '1a', benefit: CURATED_BENEFITS[0] }),
                        },
                        {
                          label: 'Jardiance — lider refundacji 2024',
                          tag: 'Apteki',
                          onClick: () => onNavigate('pharmacy', { query: 'Jardiance' }),
                        },
                        {
                          label: 'B.09FM — Leczenie raka piersi',
                          tag: 'Programy',
                          onClick: () => onNavigate('programs', { query: 'PIERSI' }),
                        },
                        {
                          label: 'Cetuximabum — chemioterapia',
                          tag: 'Chemia',
                          onClick: () => onNavigate('chemotherapy', { query: 'CETUXIMABUM' }),
                        },
                      ].map((q) => (
                        <button
                          key={q.label}
                          type="button"
                          onClick={q.onClick}
                          className="group flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.04] px-3 py-2 text-left text-xs transition hover:border-cyan-400/40 hover:bg-cyan-500/10"
                        >
                          <span className="truncate font-medium">{q.label}</span>
                          <span className="ml-2 shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                            {q.tag}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Scroll down hint */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-12 flex flex-col items-center gap-1 text-xs text-[var(--text-muted)]"
        >
          <span>Przewiń w dół, aby odkryć 4 filary danych NFZ</span>
          <ChevronDown className="h-4 w-4 text-cyan-400" />
        </motion.div>
      </section>

      {/* ================================================================
          SECTION 2: STICKY SCROLL-DRIVEN 4 PILLARS STORYTELLING SHOWCASE
      ================================================================ */}
      <section ref={storyRef} className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mb-12 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
            <Layers className="h-3.5 w-3.5" /> Moduły Otwartych Danych
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Cztery filary otwartych danych <span className="text-gradient-ultra">medycznych</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Przewijaj płynnie przez moduły portalu — podgląd po prawej stronie dynamicznie dostosowuje się do aktywnej sekcji i pozwala natychmiast przejść do pełnej analityki.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: 4 Scroll Chapters */}
          <div className="space-y-6 lg:col-span-6">
            {STORY_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isActive = idx === activePillarIdx;
              return (
                <motion.div
                  key={pillar.id}
                  ref={(el) => {
                    pillarRefs.current[idx] = el;
                  }}
                  data-pillar-index={idx}
                  initial={{ opacity: 0.45, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ amount: 0.45 }}
                  transition={{ duration: 0.45 }}
                  onMouseEnter={() => setActivePillarIdx(idx)}
                  onClick={() => setActivePillarIdx(idx)}
                  className="cursor-pointer"
                >
                  <GlassCard
                    strong={isActive}
                    className={`relative p-6 transition-all duration-300 ${
                      isActive
                        ? 'border-cyan-400/50 shadow-[0_0_40px_rgba(56,189,248,0.18)]'
                        : 'opacity-70 hover:opacity-95'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${pillar.accent} text-white shadow-lg`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="font-mono text-xs font-bold text-cyan-400">
                            {pillar.number} · {pillar.badge}
                          </span>
                          <h3 className="font-display text-lg font-bold sm:text-xl">{pillar.title}</h3>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">{pillar.description}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {pillar.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">/{pillar.apiSlug}/</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate(pillar.route);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500 hover:text-white"
                      >
                        Otwórz moduł <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>

          {/* Right Column: STICKY GLASSMORPHIC MORPHING STAGE */}
          <div className="lg:col-span-6">
            <div className="sticky top-28">
              <GlassCard strong className="relative overflow-hidden rounded-3xl p-6 sm:p-7">
                {/* Scroll Step Indicator Pills */}
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {STORY_PILLARS.map((p, i) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActivePillarIdx(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          i === activePillarIdx ? 'w-10 bg-gradient-to-r from-cyan-400 to-blue-500' : 'w-2.5 bg-white/20 hover:bg-white/40'
                        }`}
                        aria-label={`Pokaż ${p.title}`}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-xs text-cyan-300">MODUŁ {activePillar.number} / 04</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePillar.id}
                    initial={{ opacity: 0, y: 20, scale: 0.97, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -16, scale: 0.97, filter: 'blur(6px)' }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${activePillar.accent} text-white shadow-xl`}>
                          <ActiveIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[var(--text-muted)]">{activePillar.metricLabel}</div>
                          <div className="font-display text-2xl font-bold">{activePillar.metricValue}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate(activePillar.route)}
                        className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
                      >
                        Analizuj →
                      </button>
                    </div>

                    {/* Interactive Preview Bar Chart */}
                    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                      <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <span className="flex items-center gap-1.5">
                          <BarChart3 className="h-3.5 w-3.5 text-cyan-400" /> Podgląd trendu danych NFZ
                        </span>
                        <span className="font-mono text-[11px]">{activePillar.badge}</span>
                      </div>
                      <div className="h-52 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={activePillar.chartData}>
                            <defs>
                              <linearGradient id={`grad-${activePillar.id}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.95} />
                                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.28} />
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<GlassTooltip />} />
                            <Bar dataKey="val" name="Wartość" fill={`url(#grad-${activePillar.id})`} radius={[10, 10, 4, 4]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Live Data Peek Rows */}
                    <div className="mt-4 space-y-2">
                      {activePillar.id === 'jgp' &&
                        CURATED_BENEFITS.slice(0, 3).map((b) => (
                          <button
                            key={b.code}
                            type="button"
                            onClick={() => onNavigate('benefits', { catalog: b.catalog, benefit: b })}
                            className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.04] px-3.5 py-2.5 text-left text-xs transition hover:border-cyan-400/40"
                          >
                            <span className="truncate font-semibold">{b.name}</span>
                            <span className="ml-2 font-mono text-[11px] text-cyan-300">{b.code}</span>
                          </button>
                        ))}
                      {activePillar.id === 'ra' &&
                        CURATED_PHARMACY_DATA.provisions.slice(0, 3).map((p) => (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => onNavigate('pharmacy', { query: p.medicineProduct })}
                            className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.04] px-3.5 py-2.5 text-left text-xs transition hover:border-emerald-400/40"
                          >
                            <span className="font-semibold">{p.medicineProduct} <span className="font-normal text-[var(--text-muted)]">({p.internationalName})</span></span>
                            <span className="font-mono text-emerald-300">{formatCompactCurrency(p.refund)}</span>
                          </button>
                        ))}
                      {activePillar.id === 'pl' &&
                        CURATED_DRUG_PROGRAMS_DATA.programs.slice(0, 3).map((pr) => (
                          <button
                            key={pr.programCode}
                            type="button"
                            onClick={() => onNavigate('programs', { query: pr.mzCode })}
                            className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.04] px-3.5 py-2.5 text-left text-xs transition hover:border-violet-400/40"
                          >
                            <span className="truncate font-semibold">{pr.mzCode} · {pr.programName.replace('LEKI W PROGRAMIE LEKOWYM - ', '')}</span>
                            <span className="ml-2 shrink-0 font-mono text-violet-300">{formatCompactCurrency(pr.refund)}</span>
                          </button>
                        ))}
                      {activePillar.id === 'ch' &&
                        CURATED_CHEMOTHERAPY_DATA.substances.slice(0, 3).map((s) => (
                          <button
                            key={s.substanceCode}
                            type="button"
                            onClick={() => onNavigate('chemotherapy', { query: s.substanceName.split(' - ')[0] })}
                            className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.04] px-3.5 py-2.5 text-left text-xs transition hover:border-rose-400/40"
                          >
                            <span className="truncate font-semibold">{s.substanceName.split(' - ')[0]}</span>
                            <span className="ml-2 shrink-0 font-mono text-rose-300">{formatNumber(s.patients)} pacj.</span>
                          </button>
                        ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </GlassCard>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3: PARALLAX 5 CATALOGS DECK (1a, 1b, 1c, 1d, 1w)
      ================================================================ */}
      <section ref={catRef} className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-400">
              Katalogi Świadczeń Szpitalnych
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              Wszystkie 5 katalogów NFZ pod ręką
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('benefits', { catalog: '1a' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-400 hover:underline"
          >
            Przejdź do wyszukiwarki świadczeń <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {BENEFIT_CATALOGS.map((cat, idx) => (
            <motion.div
              key={cat.id}
              style={{ y: idx % 2 === 0 ? parallaxLeft : parallaxRight }}
            >
              <GlassCard
                hoverLift
                onClick={() => onNavigate('benefits', { catalog: cat.id })}
                className="group flex h-full cursor-pointer flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`rounded-lg bg-gradient-to-r ${cat.accent} px-2.5 py-1 font-mono text-xs font-bold text-white shadow`}>
                      {cat.id.toUpperCase()}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">{cat.yearsRange}</span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold group-hover:text-cyan-300 transition">
                    {cat.shortName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1 text-xs font-semibold text-cyan-400">
                  <span>Eksploruj katalog</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================
          SECTION 4: LIVE PUBLIC NFZ API CONSTELLATION + DISCLAIMER
      ================================================================ */}
      <section className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <GlassCard strong className="overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Database className="h-3.5 w-3.5" /> Publiczne REST API (Otwarte Dane)
              </div>
              <h2 className="font-display text-2xl font-bold sm:text-4xl">
                Bezpośrednia integracja z <span className="text-gradient-ultra">api.nfz.gov.pl</span>
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
                Aplikacja pobiera dane bezpośrednio z 4 publicznych usług REST API (CORS) z automatycznym kolejkowaniem i lokalnym buforowaniem:
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('api-hub')}
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Terminal className="h-4 w-4" /> Otwórz Eksplorator API Live
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { key: 'jgp', label: 'Statystyki świadczeń', url: 'https://api.nfz.gov.pl/app-stat-api-jgp/', desc: 'JGP, katalogi 1a–1w, ICD-9/10' },
                { key: 'ra', label: 'Refundacja apteczna', url: 'https://api.nfz.gov.pl/app-stat-api-ra/', desc: 'Leki, EAN, grupy ATC, TOP 10' },
                { key: 'pl', label: 'Programy lekowe', url: 'https://api.nfz.gov.pl/app-stat-api-pl/', desc: 'Programy MZ, substancje, demografia' },
                { key: 'ch', label: 'Leki w chemioterapii', url: 'https://api.nfz.gov.pl/app-stat-api-ch/', desc: 'Substancje czynne, trendy, wiek/płeć' },
              ] as const
            ).map((api) => {
              const st = apiStatus?.[api.key];
              return (
                <div
                  key={api.key}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-cyan-400/40"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase text-cyan-300">/{api.key}</span>
                      {st ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            st.ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${st.ok ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                          {st.ok ? `ONLINE · ${st.ms}ms` : 'CACHE'}
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">ping...</span>
                      )}
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold">{api.label}</h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{api.desc}</p>
                  </div>
                  <a
                    href={api.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1 truncate font-mono text-[11px] text-cyan-400 hover:underline"
                  >
                    <span className="truncate">{api.url.replace('https://', '')}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-cyan-400/20 bg-cyan-500/5 px-4 py-3 text-xs text-[var(--text-secondary)]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" />
            <span>
              <strong>Nota o danych:</strong> Aplikacja jest niezależnym projektem open-source. Dane pochodzą z publicznego API i reprezentują wartości statystyczne (nie stanowią źródła informacji finansowej).
            </span>
          </div>
        </GlassCard>
      </section>
    </div>
  );
};
