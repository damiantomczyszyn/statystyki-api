import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ExternalLink,
  Pill,
  Search,
  Sparkles,
  Stethoscope,
  Syringe,
  Terminal,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { GlassCard } from '../components/GlassCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { GlassTooltip } from '../components/ChartsShared';
import {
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

const MODULES = [
  {
    id: 'jgp',
    index: '01',
    route: 'benefits' as RouteView,
    eyebrow: '5 katalogów · 2013–2024',
    title: 'Świadczenia szpitalne i JGP',
    description:
      'Hospitalizacje, czas pobytu, procedury ICD-9, rozpoznania ICD-10 oraz podziały na oddziały wojewódzkie i typy szpitali.',
    icon: Stethoscope,
    metricLabel: 'Dostępne grupy w katalogu JGP (1a)',
    metricValue: '883 grupy',
    chartLabel: 'Przykład trendu: E10 OZW — liczba hospitalizacji',
    chartData: [
      { name: '2019', val: 9420 },
      { name: '2020', val: 7650 },
      { name: '2021', val: 8410 },
      { name: '2022', val: 8890 },
      { name: '2023', val: 9120 },
      { name: '2024', val: 8995 },
    ],
  },
  {
    id: 'ra',
    index: '02',
    route: 'pharmacy' as RouteView,
    eyebrow: 'Produkty lecznicze · Grupy ATC',
    title: 'Refundacja apteczna',
    description:
      'Ilości opakowań, kwoty refundacji, dotacje 75+ i dopłaty pacjentów w podziale na konkretne leki, substancje i województwa.',
    icon: Pill,
    metricLabel: 'Łączna refundacja apteczna (2024)',
    metricValue: '12,98 mld zł',
    chartLabel: 'Refundacja miesięczna 2024 (mln zł)',
    chartData: CURATED_PHARMACY_DATA.monthly.slice(0, 6).map((m) => ({
      name: m.label,
      val: Math.round(m.refund / 1_000_000),
    })),
  },
  {
    id: 'pl',
    index: '03',
    route: 'programs' as RouteView,
    eyebrow: '142 programy · Onkologia i terapie biologiczne',
    title: 'Programy lekowe',
    description:
      'Zestawienie kosztów i liczby pacjentów w programach lekowych z podziałem na substancje czynne, płeć oraz grupy wiekowe.',
    icon: Sparkles,
    metricLabel: 'Wartość refundacji rocznej (2024)',
    metricValue: '11,48 mld zł',
    chartLabel: 'Wzrost roczny wydatków (mld zł)',
    chartData: CURATED_DRUG_PROGRAMS_DATA.yearly.map((y) => ({
      name: y.label,
      val: Math.round((y.refund / 1_000_000_000) * 10) / 10,
    })),
  },
  {
    id: 'ch',
    index: '04',
    route: 'chemotherapy' as RouteView,
    eyebrow: '98 substancji czynnych',
    title: 'Leki w chemioterapii',
    description:
      'Koszty i wolumen pacjentów dla substancji czynnych stosowanych w katalogu chemioterapii wraz ze strukturą demograficzną.',
    icon: Syringe,
    metricLabel: 'Refundacja roczna (2024)',
    metricValue: '724,9 mln zł',
    chartLabel: 'Wydatki miesięczne 2024 (mln zł)',
    chartData: CURATED_CHEMOTHERAPY_DATA.monthly.slice(0, 6).map((m) => ({
      name: m.label,
      val: Math.round(m.refund / 1_000_000),
    })),
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenSearch }) => {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(heroProgress, [0, 1], [0, -70]);
  const heroOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.25]);
  const summaryY = useTransform(heroProgress, [0, 1], [0, -28]);

  // Smooth scroll-synced active pillar
  const pillarRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.pillarIndex);
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        });
      },
      { rootMargin: '-34% 0px -44% 0px', threshold: 0.1 },
    );
    pillarRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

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

  const activeModule = MODULES[activeIdx];
  const ActiveIcon = activeModule.icon;

  return (
    <div className="relative">
      {/* ================================================================
          CHAPTER 1: CALM, SPACIOUS EDITORIAL HERO
      ================================================================ */}
      <section ref={heroRef} className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 lg:pt-24">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="mx-auto max-w-3xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-xs font-medium tracking-wide text-blue-400"
          >
            Publiczne otwarte dane zdrowotne · aktualizacja 2024
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl"
          >
            <span className="text-gradient-ultra">Statystyki zdrowia</span>
            <br />
            <span className="text-[var(--text-primary)]">w czytelnej formie</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]"
          >
            Przeglądaj hospitalizacje JGP, refundację apteczną, programy lekowe i chemioterapię — na żywo z publicznych REST API, z sortowaniem tabel i eksportem CSV.
          </motion.p>

          {/* Clean single search trigger */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mx-auto mt-8 max-w-xl"
          >
            <button
              type="button"
              onClick={onOpenSearch}
              className="glass-panel flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left text-sm text-[var(--text-muted)] transition hover:border-blue-400/40"
            >
              <span className="flex items-center gap-3 truncate">
                <Search className="h-4 w-4 shrink-0 text-blue-400" />
                <span className="truncate">Szukaj grupy JGP, leku lub programu lekowego...</span>
              </span>
              <kbd className="shrink-0 rounded-lg bg-white/10 px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                Ctrl K
              </kbd>
            </button>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--text-muted)]">
              <span>Na przykład:</span>
              <button
                type="button"
                onClick={() => onNavigate('benefits', { catalog: '1a', benefit: CURATED_BENEFITS[0] })}
                className="rounded-lg bg-white/5 px-2.5 py-1 text-[var(--text-secondary)] transition hover:bg-white/10 hover:text-[var(--text-primary)]"
              >
                E10 OZW (kardiologia)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pharmacy', { query: 'Jardiance' })}
                className="rounded-lg bg-white/5 px-2.5 py-1 text-[var(--text-secondary)] transition hover:bg-white/10 hover:text-[var(--text-primary)]"
              >
                Jardiance
              </button>
              <button
                type="button"
                onClick={() => onNavigate('programs', { query: 'PIERSI' })}
                className="rounded-lg bg-white/5 px-2.5 py-1 text-[var(--text-secondary)] transition hover:bg-white/10 hover:text-[var(--text-primary)]"
              >
                B.09FM Rak piersi
              </button>
            </div>
          </motion.div>

          {/* 2 calm primary actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={() => onNavigate('benefits', { catalog: '1a' })}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-blue-500"
            >
              <span>Przeglądaj świadczenia</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pharmacy')}
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition hover:border-blue-400/40"
            >
              <span>Przeglądaj leki i refundację</span>
            </button>
          </motion.div>
        </motion.div>

        {/* Quiet 4-metric glass strip with generous whitespace */}
        <motion.div style={{ y: summaryY }} className="mt-16">
          <GlassCard className="grid grid-cols-2 divide-y divide-white/10 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {[
              { label: 'Refundacja apteczna (2024)', val: 12.98, fmt: (n: number) => `${n.toFixed(2).replace('.', ',')} mld zł`, sub: '12 714 pozycji lekowych', onClick: () => onNavigate('pharmacy') },
              { label: 'Programy lekowe (2024)', val: 11.48, fmt: (n: number) => `${n.toFixed(2).replace('.', ',')} mld zł`, sub: '142 programy terapeutyczne', onClick: () => onNavigate('programs') },
              { label: 'Katalogi świadczeń', val: 883, fmt: (n: number) => `${Math.round(n)} grup`, sub: '5 katalogów (1a – 1w)', onClick: () => onNavigate('benefits', { catalog: '1a' }) },
              { label: 'Chemioterapia (2024)', val: 724.9, fmt: (n: number) => `${n.toFixed(1).replace('.', ',')} mln zł`, sub: '98 substancji czynnych', onClick: () => onNavigate('chemotherapy') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="group p-6 text-left transition hover:bg-white/[0.03]"
              >
                <div className="text-xs text-[var(--text-muted)]">{item.label}</div>
                <div className="mt-2 font-display text-2xl font-semibold text-[var(--text-primary)] transition group-hover:text-blue-400">
                  <AnimatedCounter value={item.val} formatter={item.fmt} />
                </div>
                <div className="mt-1 text-xs text-[var(--text-secondary)]">{item.sub}</div>
              </button>
            ))}
          </GlassCard>
        </motion.div>
      </section>

      {/* ================================================================
          CHAPTER 2: SCROLL-DRIVEN 4 MODULES (AIRY, FOCUSED STICKY VIEW)
      ================================================================ */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-14 max-w-xl">
          <p className="text-xs font-medium text-blue-400">Cztery główne obszary</p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Wszystkie statystyki uporządkowane tematycznie
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left scroll chapters */}
          <div className="space-y-5 lg:col-span-5">
            {MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              const isActive = idx === activeIdx;
              return (
                <motion.div
                  key={mod.id}
                  ref={(el) => {
                    pillarRefs.current[idx] = el;
                  }}
                  data-pillar-index={idx}
                  initial={{ opacity: 0.5 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ amount: 0.5 }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className="cursor-pointer"
                >
                  <GlassCard
                    strong={isActive}
                    className={`p-6 transition-all duration-300 ${
                      isActive ? 'border-blue-400/40' : 'opacity-65 hover:opacity-95'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-400 ring-1 ring-blue-400/20">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">{mod.eyebrow}</div>
                        <h3 className="font-display text-lg font-semibold">{mod.title}</h3>
                      </div>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {mod.description}
                    </p>

                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate(mod.route);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 transition hover:underline"
                      >
                        Otwórz zestawienie <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>

          {/* Right sticky quiet preview pane */}
          <div className="lg:col-span-7">
            <div className="sticky top-28">
              <GlassCard strong className="rounded-3xl p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {MODULES.map((m, i) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setActiveIdx(i)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          i === activeIdx ? 'w-8 bg-blue-400' : 'w-2 bg-white/15 hover:bg-white/30'
                        }`}
                        aria-label={m.title}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)]">{activeModule.index} / 04</span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeModule.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
                          <ActiveIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-xs text-[var(--text-muted)]">{activeModule.metricLabel}</div>
                          <div className="font-display text-2xl font-semibold">{activeModule.metricValue}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate(activeModule.route)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
                      >
                        Otwórz <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-7">
                      <div className="mb-2 text-xs text-[var(--text-muted)]">{activeModule.chartLabel}</div>
                      <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={activeModule.chartData}>
                            <XAxis dataKey="name" tick={{ fill: '#8b99b0', fontSize: 11 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<GlassTooltip />} />
                            <Bar dataKey="val" name="Wartość" fill="#3b82f6" fillOpacity={0.85} radius={[6, 6, 2, 2]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="mt-6 space-y-1.5 border-t border-white/10 pt-5">
                      <div className="mb-2 text-[11px] font-medium text-[var(--text-muted)]">Najważniejsze pozycje</div>
                      {activeModule.id === 'jgp' &&
                        CURATED_BENEFITS.slice(0, 3).map((b) => (
                          <button
                            key={b.code}
                            type="button"
                            onClick={() => onNavigate('benefits', { catalog: b.catalog, benefit: b })}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition hover:bg-white/5"
                          >
                            <span className="truncate font-medium">{b.name}</span>
                            <span className="ml-3 shrink-0 font-mono text-[11px] text-[var(--text-muted)]">{b.code}</span>
                          </button>
                        ))}
                      {activeModule.id === 'ra' &&
                        CURATED_PHARMACY_DATA.provisions.slice(0, 3).map((p) => (
                          <button
                            key={p.code}
                            type="button"
                            onClick={() => onNavigate('pharmacy', { query: p.medicineProduct })}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition hover:bg-white/5"
                          >
                            <span className="font-medium">
                              {p.medicineProduct}{' '}
                              <span className="font-normal text-[var(--text-muted)]">({p.internationalName})</span>
                            </span>
                            <span className="ml-3 shrink-0 font-mono text-[var(--text-secondary)]">
                              {formatCompactCurrency(p.refund)}
                            </span>
                          </button>
                        ))}
                      {activeModule.id === 'pl' &&
                        CURATED_DRUG_PROGRAMS_DATA.programs.slice(0, 3).map((pr) => (
                          <button
                            key={pr.programCode}
                            type="button"
                            onClick={() => onNavigate('programs', { query: pr.mzCode })}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition hover:bg-white/5"
                          >
                            <span className="truncate font-medium">
                              {pr.mzCode} · {pr.programName.replace('LEKI W PROGRAMIE LEKOWYM - ', '')}
                            </span>
                            <span className="ml-3 shrink-0 font-mono text-[var(--text-secondary)]">
                              {formatCompactCurrency(pr.refund)}
                            </span>
                          </button>
                        ))}
                      {activeModule.id === 'ch' &&
                        CURATED_CHEMOTHERAPY_DATA.substances.slice(0, 3).map((s) => (
                          <button
                            key={s.substanceCode}
                            type="button"
                            onClick={() => onNavigate('chemotherapy', { query: s.substanceName.split(' - ')[0] })}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition hover:bg-white/5"
                          >
                            <span className="truncate font-medium">{s.substanceName.split(' - ')[0]}</span>
                            <span className="ml-3 shrink-0 font-mono text-[var(--text-secondary)]">
                              {formatNumber(s.patients)} pacj.
                            </span>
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
          CHAPTER 3: QUIET OPEN API STATUS TABLE
      ================================================================ */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <GlassCard className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-xl font-semibold">Źródła danych (publiczne REST API)</h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Dane pobierane są bezpośrednio z czterech otwartych usług API — w razie niedostępności automatycznie włącza się bufor lokalny.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('api-hub')}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium transition hover:border-blue-400/40"
            >
              <Terminal className="h-3.5 w-3.5 text-blue-400" />
              Eksplorator zapytań API
            </button>
          </div>

          <div className="mt-6 divide-y divide-white/10">
            {(
              [
                { key: 'jgp', label: 'Statystyki świadczeń (JGP i katalogi 1a–1w)', url: 'https://api.nfz.gov.pl/app-stat-api-jgp/' },
                { key: 'ra', label: 'Statystyki refundacji aptecznej', url: 'https://api.nfz.gov.pl/app-stat-api-ra/' },
                { key: 'pl', label: 'Statystyki leków w programach lekowych', url: 'https://api.nfz.gov.pl/app-stat-api-pl/' },
                { key: 'ch', label: 'Statystyki leków w chemioterapii', url: 'https://api.nfz.gov.pl/app-stat-api-ch/' },
              ] as const
            ).map((api) => {
              const st = apiStatus?.[api.key];
              return (
                <div key={api.key} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">{api.label}</div>
                    <a
                      href={api.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)] transition hover:text-blue-400"
                    >
                      {api.url}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] ${
                      st?.ok ? 'bg-emerald-500/10 text-emerald-300' : 'bg-white/5 text-[var(--text-muted)]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${st?.ok ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                    {st ? (st.ok ? `Online · ${st.ms} ms` : 'Bufor lokalny') : 'Sprawdzanie...'}
                  </span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </section>
    </div>
  );
};
