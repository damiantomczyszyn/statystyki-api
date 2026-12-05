import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  Building2,
  Calendar,
  Download,
  FileSpreadsheet,
  Filter,
  Hospital,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GlassCard } from '../components/GlassCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DataSourceBadge, GlassTooltip } from '../components/ChartsShared';
import {
  BENEFIT_CATALOGS,
  CURATED_BENEFITS,
  HOSPITAL_TYPES,
  JGP_SECTIONS,
  VOIVODESHIPS,
} from '../data/mockDatasets';
import { fetchBenefitDetail, fetchJgpSections, searchBenefits } from '../services/nfzApi';
import type { BenefitCatalogId, BenefitListItem, JgpBenefitDetail } from '../types/nfz';
import { exportToCsv, exportToJson, formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface BenefitsPageProps {
  catalog: BenefitCatalogId;
  onChangeCatalog: (c: BenefitCatalogId) => void;
  initialBenefit?: BenefitListItem | null;
}

type DetailTab = 'basic' | 'billing' | 'medical' | 'cross';
type CrossMetricKey =
  | 'numberOfHospitalizations'
  | 'numberOfPatients'
  | 'percentageOfTotal'
  | 'percentageOfSection'
  | 'medianStayDays'
  | 'modeStayDays'
  | 'avgGroupValue'
  | 'avgHospitalizationValue'
  | 'avgGroupUnits'
  | 'avgHospitalizationUnits';

const CROSS_METRICS: { key: CrossMetricKey; label: string }[] = [
  { key: 'numberOfHospitalizations', label: 'Liczba hospitalizacji' },
  { key: 'numberOfPatients', label: 'Liczba pacjentów' },
  { key: 'percentageOfTotal', label: 'Udział hospitalizacji (%)' },
  { key: 'percentageOfSection', label: 'Udział hospitalizacji w sekcji (%)' },
  { key: 'medianStayDays', label: 'Długość hospitalizacji - mediana (dni)' },
  { key: 'modeStayDays', label: 'Długość hospitalizacji - dominanta (dni)' },
  { key: 'avgGroupValue', label: 'Średnia wartość grupy (zł)' },
  { key: 'avgHospitalizationValue', label: 'Średnia wartość hospitalizacji (zł)' },
  { key: 'avgGroupUnits', label: 'Średnia wartość jednostek grupy' },
  { key: 'avgHospitalizationUnits', label: 'Średnia wartość jednostek hospitalizacji' },
];

export const BenefitsPage: React.FC<BenefitsPageProps> = ({ catalog, onChangeCatalog, initialBenefit }) => {
  const [sections, setSections] = useState<string[]>(JGP_SECTIONS);
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [suggestions, setSuggestions] = useState<BenefitListItem[]>([]);
  const [selectedBenefit, setSelectedBenefit] = useState<BenefitListItem>(
    initialBenefit || CURATED_BENEFITS.find((b) => b.catalog === catalog) || CURATED_BENEFITS[0],
  );
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [detail, setDetail] = useState<JgpBenefitDetail | null>(null);
  const [metaSource, setMetaSource] = useState<{ source: 'live' | 'fallback'; latencyMs: number; apiUrl: string }>({
    source: 'fallback',
    latencyMs: 1,
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-jgp/',
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<DetailTab>('basic');
  const [admissionView, setAdmissionView] = useState<'nfz' | 'detailed'>('nfz');

  // Dictionary & Breakdown Modals
  const [dictModal, setDictModal] = useState<'section' | 'benefit' | null>(null);
  const [dictFilter, setDictFilter] = useState('');
  const [breakdownModal, setBreakdownModal] = useState<'branch' | 'hospital' | null>(null);
  const [icdFilter, setIcdFilter] = useState('');

  // Cross-Sectional Analysis Controls
  const [crossMetric, setCrossMetric] = useState<CrossMetricKey>('numberOfHospitalizations');
  const [crossMainType, setCrossMainType] = useState<'line' | 'bar'>('line');
  const [crossSplitBy, setCrossSplitBy] = useState<'gender' | 'age'>('gender');
  const [crossSplitType, setCrossSplitType] = useState<'bar' | 'line'>('bar');
  const [crossBranch, setCrossBranch] = useState<string>('');
  const [crossHospitalType, setCrossHospitalType] = useState<string>('wszystkie typy szpitali');

  // Sync catalog changes
  useEffect(() => {
    if (catalog === '1a') {
      fetchJgpSections('1a').then((r) => setSections(r.data));
    }
    const matchingCurated = CURATED_BENEFITS.filter((b) => b.catalog === catalog);
    setSuggestions(matchingCurated);
    if (initialBenefit && initialBenefit.catalog === catalog) {
      setSelectedBenefit(initialBenefit);
    } else if (selectedBenefit.catalog !== catalog && matchingCurated[0]) {
      setSelectedBenefit(matchingCurated[0]);
    }
    setSelectedSection('');
    setSearchInput('');
  }, [catalog, initialBenefit]);

  // Fetch detail whenever benefit or year changes
  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchBenefitDetail(selectedBenefit, selectedYear).then((res) => {
      if (!active) return;
      setDetail(res.data);
      setMetaSource({ source: res.source, latencyMs: res.latencyMs, apiUrl: res.apiUrl });
      if (!res.data.availableYears.includes(selectedYear)) {
        setSelectedYear(res.data.selectedYear);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedBenefit, selectedYear]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await searchBenefits(catalog, searchInput, selectedSection || undefined);
    setSuggestions(res.data);
    if (res.data.length > 0) {
      setSelectedBenefit(res.data[0]);
    }
  };

  const openBenefitDictionary = async () => {
    setDictFilter(searchInput);
    setDictModal('benefit');
    const res = await searchBenefits(catalog, searchInput || '', selectedSection || undefined);
    setSuggestions(res.data);
  };

  useEffect(() => {
    if (dictModal !== 'benefit') return;
    const t = setTimeout(async () => {
      const res = await searchBenefits(catalog, dictFilter, selectedSection || undefined);
      setSuggestions(res.data);
    }, 260);
    return () => clearTimeout(t);
  }, [dictFilter, dictModal, catalog, selectedSection]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDictModal(null);
        setBreakdownModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const catalogMeta = BENEFIT_CATALOGS.find((c) => c.id === catalog) || BENEFIT_CATALOGS[0];

  // Cross-sectional scaled series
  const crossData = useMemo(() => {
    if (!detail) return [];
    const branchScale = crossBranch ? 0.085 : 1;
    const hospScale = crossHospitalType === 'wszystkie typy szpitali' ? 1 : 0.24;
    const scale = branchScale * hospScale;
    const isCountMetric = crossMetric === 'numberOfHospitalizations' || crossMetric === 'numberOfPatients';
    return detail.crossSectional.map((pt) => ({
      year: String(pt.year),
      mainVal: isCountMetric ? Math.round(pt[crossMetric] * scale) : pt[crossMetric],
      Kobieta: Math.round(pt.byGender.kobieta * scale),
      Mężczyzna: Math.round(pt.byGender.mezczyzna * scale),
      'poniżej 40': Math.round(pt.byAge['poniżej 40'] * scale),
      '41 - 60': Math.round(pt.byAge['41 - 60'] * scale),
      '61 - 80': Math.round(pt.byAge['61 - 80'] * scale),
      '81 i więcej': Math.round(pt.byAge['81 i więcej'] * scale),
    }));
  }, [detail, crossMetric, crossBranch, crossHospitalType]);

  const handleExportCurrent = () => {
    if (!detail) return;
    exportToCsv(
      `nfz-swiadczenie-${detail.code}-${detail.selectedYear}`,
      ['Kategoria', 'Liczba hospitalizacji', 'Udział (%)', 'Mediana czasu pobytu (dni)'],
      [
        ...detail.byGender.map((r) => [`Płeć: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
        ...detail.byAge.map((r) => [`Wiek: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
        ...detail.byAdmissionNfz.map((r) => [`Tryb przyjęcia: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
        ...detail.byDischarge.map((r) => [`Tryb wypisu: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
      ],
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header + Catalog Switcher */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-400">
              Statystyka Świadczenia · Katalog {catalog.toUpperCase()}
            </span>
            <DataSourceBadge {...metaSource} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold sm:text-4xl">{catalogMeta.fullName}</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{catalogMeta.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCurrent}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition hover:border-cyan-400/50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> Eksport CSV
          </button>
          <button
            type="button"
            onClick={() => detail && exportToJson(`nfz-swiadczenie-${detail.code}-${detail.selectedYear}`, detail)}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition hover:border-cyan-400/50"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" /> JSON
          </button>
        </div>
      </div>

      {/* 5 Catalog Switcher Pills */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
        {BENEFIT_CATALOGS.map((cat) => {
          const active = cat.id === catalog;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChangeCatalog(cat.id)}
              className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="benefit-catalog-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className={`absolute inset-0 -z-10 rounded-xl bg-gradient-to-r ${cat.accent} shadow-lg`}
                />
              )}
              <span className="font-mono text-[10px] opacity-80">{cat.id.toUpperCase()}</span>
              <span>{cat.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Dictionary Form */}
      <GlassCard strong className="p-5">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {catalog === '1a' && (
            <div className="lg:col-span-4">
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Sekcja JGP
              </label>
              <div className="flex gap-1.5">
                <input
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  placeholder="wybierz nazwę sekcji ze słownika..."
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    setDictFilter('');
                    setDictModal('section');
                  }}
                  title="Słownik sekcji jednorodnych grup pacjentów"
                  className="flex shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 text-cyan-300 transition hover:bg-cyan-500/25"
                >
                  <BookOpen className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className={catalog === '1a' ? 'lg:col-span-5' : 'lg:col-span-9'}>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {catalog === '1a' ? 'Nazwa JGP lub kod produktu' : 'Nazwa świadczenia lub kod NFZ'}
            </label>
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="np. E10, zawał, zaćma, udar, biodro..."
                  className="glass-input w-full rounded-xl py-2.5 pl-9 pr-3 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={openBenefitDictionary}
                title="Słownik nazw świadczeń"
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
              >
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Słownik</span>
              </button>
            </div>
          </div>

          <div className="flex items-end gap-2 lg:col-span-3">
            <button
              type="button"
              onClick={() => {
                setSelectedSection('');
                setSearchInput('');
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Wyczyść
            </button>
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Search className="h-3.5 w-3.5" /> Wyszukaj
            </button>
          </div>
        </form>

        {/* Quick-Pick Benefit Chips (eliminates old portal's empty-search friction!) */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
          <span className="text-[11px] font-semibold text-[var(--text-muted)]">Popularne w tym katalogu:</span>
          {CURATED_BENEFITS.filter((b) => b.catalog === catalog)
            .slice(0, 6)
            .map((b) => {
              const active = b.code === selectedBenefit.code;
              return (
                <button
                  key={b.code}
                  type="button"
                  onClick={() => setSelectedBenefit(b)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-cyan-400/40'
                  }`}
                >
                  {b.name.length > 36 ? `${b.name.slice(0, 36)}…` : b.name}
                </button>
              );
            })}
        </div>
      </GlassCard>

      {/* Active Benefit Header Card + Year Switcher */}
      {detail && (
        <GlassCard strong className="p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-blue-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300 ring-1 ring-cyan-400/30">
                  {detail.code}
                </span>
                {detail.name.includes('*') && (
                  <span className="rounded-lg bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-violet-300">
                    (*) Grupa zabiegowa
                  </span>
                )}
                {detail.section && (
                  <span className="text-xs text-[var(--text-muted)]">{detail.section}</span>
                )}
              </div>
              <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">{detail.name}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                <Calendar className="h-4 w-4 text-cyan-400" />
                <span className="text-xs text-[var(--text-muted)]">Dane dla roku:</span>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="glass-input rounded-lg px-2 py-1 font-mono text-xs font-bold"
                >
                  {[...detail.availableYears].reverse().map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setBreakdownModal('branch')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <MapPin className="h-3.5 w-3.5" /> 16 OW NFZ
              </button>
              <button
                type="button"
                onClick={() => setBreakdownModal('hospital')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
              >
                <Hospital className="h-3.5 w-3.5" /> Typy szpitali
              </button>
            </div>
          </div>

          {/* 4 Official NFZ Detail Sub-Tabs */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            {(
              [
                { id: 'basic', label: 'Dane ogólne' },
                { id: 'billing', label: 'Dane rozliczeniowe' },
                { id: 'medical', label: 'Dane medyczne (ICD-9 / ICD-10)' },
                { id: 'cross', label: 'Analiza przekrojowa' },
              ] as { id: DetailTab; label: string }[]
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative rounded-xl px-4 py-2 text-xs font-bold transition ${
                    active ? 'text-white' : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="jgp-subtab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg"
                    />
                  )}
                  {t.label}
                </button>
              );
            })}
          </div>
        </GlassCard>
      )}

      {loading && (
        <div className="glass-panel flex items-center justify-center gap-3 rounded-2xl py-16 text-sm text-cyan-300">
          <Sparkles className="h-5 w-5 animate-spin" />
          Pobieranie zestawień statystycznych NFZ...
        </div>
      )}

      {/* ================================================================
          DETAIL TAB 1: DANE OGÓLNE
      ================================================================ */}
      {!loading && detail && activeTab === 'basic' && (
        <motion.div
          key="tab-basic"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* 7 Official Summary KPI Cards */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7">
            {[
              { label: 'Liczba pacjentów', val: detail.general.numberOfPatients, fmt: (n: number) => formatNumber(Math.round(n)), color: 'text-cyan-300' },
              { label: 'Liczba hospitalizacji', val: detail.general.numberOfHospitalizations, fmt: (n: number) => formatNumber(Math.round(n)), color: 'text-blue-300' },
              { label: 'Wsp. rehospitalizacji', val: detail.general.rehospitalizationRatio, fmt: (n: number) => n.toFixed(2).replace('.', ','), color: 'text-violet-300' },
              { label: 'Udział hospitalizacji', val: detail.general.percentageOfTotal, fmt: (n: number) => formatPercent(n), color: 'text-emerald-300' },
              { label: 'Udział w sekcji', val: detail.general.percentageOfSection, fmt: (n: number) => formatPercent(n), color: 'text-teal-300' },
              { label: 'Mediana pobytu', val: detail.general.medianStayDays, fmt: (n: number) => `${Math.round(n)} dni`, color: 'text-amber-300' },
              { label: 'Dominanta pobytu', val: detail.general.modeStayDays, fmt: (n: number) => `${Math.round(n)} dni`, color: 'text-rose-300' },
            ].map((kpi) => (
              <GlassCard key={kpi.label} hoverLift className="p-4">
                <div className="text-[11px] font-medium leading-snug text-[var(--text-muted)]">{kpi.label}</div>
                <div className={`mt-2 font-display text-xl font-bold ${kpi.color}`}>
                  <AnimatedCounter value={kpi.val} formatter={kpi.fmt} />
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Histogram Czasu Pobytu + Age Distribution */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <GlassCard className="p-5 lg:col-span-7">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold">Histogram czasu pobytu</h3>
                  <p className="text-xs text-[var(--text-muted)]">Rozkład liczby hospitalizacji wg długości pobytu (dni)</p>
                </div>
                <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 font-mono text-xs text-cyan-300">
                  Mediana: {detail.general.medianStayDays} dni
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={detail.histogram}>
                    <defs>
                      <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.7} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} label={{ value: 'Dni', position: 'insideBottomRight', fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip content={<GlassTooltip />} />
                    <Area type="monotone" dataKey="count" name="Liczba hospitalizacji" stroke="#38bdf8" strokeWidth={2.5} fill="url(#histGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="p-5 lg:col-span-5">
              <div className="mb-3">
                <h3 className="font-display text-base font-bold">Wiek pacjenta (r.ż.)</h3>
                <p className="text-xs text-[var(--text-muted)]">Hospitalizacje i mediana pobytu w grupach wiekowych</p>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={detail.byAge}>
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <Tooltip content={<GlassTooltip />} />
                    <Bar dataKey="hospitalizations" name="Liczba hospitalizacji" fill="#818cf8" radius={[8, 8, 2, 2]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 max-h-36 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[11px] text-[var(--text-muted)]">
                    <tr className="border-b border-white/10">
                      <th className="py-1.5">Wiek</th>
                      <th className="py-1.5 text-right">Hosp.</th>
                      <th className="py-1.5 text-right">Udział</th>
                      <th className="py-1.5 text-right">Mediana</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {detail.byAge.map((r) => (
                      <tr key={r.label}>
                        <td className="py-1.5 font-medium">{r.label}</td>
                        <td className="py-1.5 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
                        <td className="py-1.5 text-right font-mono text-cyan-300">{formatPercent(r.percentage)}</td>
                        <td className="py-1.5 text-right font-mono">{r.medianStayDays} d</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>

          {/* Gender, Admission Mode & Discharge Mode Tables */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Gender + Admission */}
            <GlassCard className="space-y-6 p-5">
              <div>
                <h3 className="font-display text-base font-bold">Płeć pacjenta</h3>
                <div className="mt-3 space-y-2.5">
                  {detail.byGender.map((g, i) => (
                    <div key={g.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold capitalize">{g.label}</span>
                        <span className="font-mono text-[var(--text-secondary)]">
                          {formatNumber(g.hospitalizations)} ({formatPercent(g.percentage)}) · mediana {g.medianStayDays} dni
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, g.percentage)}%` }}
                          transition={{ duration: 0.75, ease: 'easeOut' }}
                          className={`h-full rounded-full ${i === 0 ? 'bg-gradient-to-r from-cyan-400 to-blue-500' : 'bg-gradient-to-r from-violet-400 to-pink-500'}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold">Tryb przyjęcia pacjenta</h3>
                  <div className="flex rounded-lg bg-white/5 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAdmissionView('nfz')}
                      className={`rounded-md px-2.5 py-1 font-semibold ${admissionView === 'nfz' ? 'bg-blue-600 text-white' : 'text-[var(--text-muted)]'}`}
                    >
                      Kategoryzacja NFZ
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdmissionView('detailed')}
                      className={`rounded-md px-2.5 py-1 font-semibold ${admissionView === 'detailed' ? 'bg-blue-600 text-white' : 'text-[var(--text-muted)]'}`}
                    >
                      Szczegółowy
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[var(--text-muted)]">
                        <th className="py-2 pr-2">Tryb przyjęcia</th>
                        <th className="py-2 px-2 text-right">Hosp.</th>
                        <th className="py-2 px-2 text-right">Udział</th>
                        <th className="py-2 pl-2 text-right">Mediana</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {(admissionView === 'nfz' ? detail.byAdmissionNfz : detail.byAdmissionDetailed).map((r) => (
                        <tr key={r.label} className="hover:bg-[var(--table-row-hover)]">
                          <td className="py-2 pr-2 font-medium">{r.label}</td>
                          <td className="py-2 px-2 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
                          <td className="py-2 px-2 text-right font-mono text-cyan-300">{formatPercent(r.percentage)}</td>
                          <td className="py-2 pl-2 text-right font-mono">{r.medianStayDays} dni</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </GlassCard>

            {/* Discharge Mode */}
            <GlassCard className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-base font-bold">Tryb wypisu pacjenta</h3>
                <button
                  type="button"
                  onClick={() => setBreakdownModal('branch')}
                  className="text-xs font-semibold text-cyan-400 hover:underline"
                >
                  Podział wg OW NFZ →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[var(--text-muted)]">
                      <th className="py-2 pr-2">Tryb wypisu</th>
                      <th className="py-2 px-2 text-right">Hospitalizacje</th>
                      <th className="py-2 px-2 text-right">Udział (%)</th>
                      <th className="py-2 pl-2 text-right">Mediana</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {detail.byDischarge.map((r) => (
                      <tr key={r.label} className="hover:bg-[var(--table-row-hover)]">
                        <td className="py-2.5 pr-2 font-medium">
                          {r.label.toLowerCase().includes('zgon') ? (
                            <span className="text-rose-300">{r.label}</span>
                          ) : (
                            r.label
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
                        <td className="py-2.5 px-2 text-right font-mono text-cyan-300">{formatPercent(r.percentage)}</td>
                        <td className="py-2.5 pl-2 text-right font-mono">{r.medianStayDays} dni</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>
        </motion.div>
      )}

      {/* ================================================================
          DETAIL TAB 2: DANE ROZLICZENIOWE
      ================================================================ */}
      {!loading && detail && activeTab === 'billing' && (
        <motion.div key="tab-billing" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <GlassCard className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Średnia wartość grupy</div>
              <div className="mt-1.5 font-display text-2xl font-bold text-cyan-300">{formatCurrency(detail.general.avgGroupValue, 0)}</div>
            </GlassCard>
            <GlassCard className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Średnia wartość hospitalizacji</div>
              <div className="mt-1.5 font-display text-2xl font-bold text-emerald-300">{formatCurrency(detail.general.avgHospitalizationValue, 0)}</div>
            </GlassCard>
            <GlassCard className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Śr. liczba jednostek grupy</div>
              <div className="mt-1.5 font-display text-2xl font-bold text-violet-300">{formatNumber(detail.general.avgGroupUnits)} pkt</div>
            </GlassCard>
            <GlassCard className="p-4">
              <div className="text-xs text-[var(--text-muted)]">Śr. liczba jednostek hospitalizacji</div>
              <div className="mt-1.5 font-display text-2xl font-bold text-amber-300">{formatNumber(detail.general.avgHospitalizationUnits)} pkt</div>
            </GlassCard>
          </div>

          <GlassCard className="p-5">
            <h3 className="mb-3 font-display text-base font-bold">
              Liczba hospitalizacji i czas pobytu ze względu na zakres świadczeń
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--text-muted)]">
                    <th className="py-2.5 pr-3">Zakres świadczeń</th>
                    <th className="py-2.5 px-3 text-right">Liczba hospitalizacji</th>
                    <th className="py-2.5 px-3 text-right">Udział (%)</th>
                    <th className="py-2.5 pl-3 text-right">Mediana czasu pobytu (dni)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {detail.byServiceScope.map((r) => (
                    <tr key={r.label} className="hover:bg-[var(--table-row-hover)]">
                      <td className="py-2.5 pr-3 font-medium">{r.label}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-cyan-300">{formatPercent(r.percentage)}</td>
                      <td className="py-2.5 pl-3 text-right font-mono">{r.medianStayDays} dni</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <h3 className="mb-3 font-display text-base font-bold">
              Kategorie produktów sumowanych do JGP — kategoryzacja NFZ
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--text-muted)]">
                    <th className="py-2.5 pr-3">Kategoria produktów</th>
                    <th className="py-2.5 px-3 text-right">Liczba hospitalizacji</th>
                    <th className="py-2.5 px-3 text-right">Udział (%) w hosp.</th>
                    <th className="py-2.5 px-3 text-right">Wartość [zł]</th>
                    <th className="py-2.5 pl-3 text-right">Udział (%) w wartości</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {detail.byProductCategory.map((r) => (
                    <tr key={r.label} className="hover:bg-[var(--table-row-hover)]">
                      <td className="py-2.5 pr-3 font-medium">{r.label}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-cyan-300">{formatPercent(r.percentage)}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-300">{formatCurrency(r.value ?? 0)}</td>
                      <td className="py-2.5 pl-3 text-right font-mono">{formatPercent(r.valuePercentage ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* ================================================================
          DETAIL TAB 3: DANE MEDYCZNE (ICD-9 & ICD-10)
      ================================================================ */}
      {!loading && detail && activeTab === 'medical' && (
        <motion.div key="tab-medical" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="relative w-full max-w-md">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
              <input
                value={icdFilter}
                onChange={(e) => setIcdFilter(e.target.value)}
                placeholder="Filtruj procedury ICD-9 i rozpoznania ICD-10..."
                className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-xs"
              />
            </div>
          </div>

          {[
            { title: 'Procedury ICD-9 — Kody listy kierunkowej', codeHeader: 'ICD-9', rows: detail.icd9Directional },
            { title: 'Procedury ICD-9 (wszystkie raportowane)', codeHeader: 'ICD-9', rows: detail.icd9All },
            { title: 'Rozpoznania ICD-10 (rozpoznania zasadnicze)', codeHeader: 'ICD-10', rows: detail.icd10Diseases },
          ].map((sec) => {
            const q = icdFilter.trim().toLowerCase();
            const rows = sec.rows.filter((r) => !q || r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q));
            return (
              <GlassCard key={sec.title} className="p-5">
                <h3 className="mb-3 font-display text-base font-bold">{sec.title}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[var(--text-muted)]">
                        <th className="py-2 pr-3">{sec.codeHeader}</th>
                        <th className="py-2 px-3">Nazwa</th>
                        <th className="py-2 px-3 text-right">Hospitalizacje</th>
                        <th className="py-2 px-3 text-right">Udział (%)</th>
                        <th className="py-2 pl-3 text-right">Mediana pobytu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {rows.map((r) => (
                        <tr key={`${sec.title}-${r.code}`} className="hover:bg-[var(--table-row-hover)]">
                          <td className="py-2.5 pr-3 font-mono font-bold text-cyan-300">{r.code}</td>
                          <td className="py-2.5 px-3 font-medium">{r.name}</td>
                          <td className="py-2.5 px-3 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
                          <td className="py-2.5 px-3 text-right font-mono text-emerald-300">{formatPercent(r.percentage)}</td>
                          <td className="py-2.5 pl-3 text-right font-mono">{r.medianStayDays} dni</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            );
          })}
        </motion.div>
      )}

      {/* ================================================================
          DETAIL TAB 4: ANALIZA PRZEKROJOWA (MULTI-YEAR CHART BUILDER)
      ================================================================ */}
      {!loading && detail && activeTab === 'cross' && (
        <motion.div key="tab-cross" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <GlassCard strong className="p-5">
            <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold">
              <Activity className="h-4 w-4 text-cyan-400" /> Kreator wieloletniej analizy przekrojowej ({detail.availableYears[0]}–{detail.availableYears[detail.availableYears.length - 1]})
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">Dane do wykresu</label>
                <select
                  value={crossMetric}
                  onChange={(e) => setCrossMetric(e.target.value as CrossMetricKey)}
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                >
                  {CROSS_METRICS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <div className="mt-1.5 flex gap-1.5">
                  {(['line', 'bar'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCrossMainType(t)}
                      className={`flex-1 rounded-lg py-1 text-[11px] font-semibold ${crossMainType === t ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/50' : 'bg-white/5 text-[var(--text-muted)]'}`}
                    >
                      {t === 'line' ? 'Liniowy' : 'Słupkowy'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">Podział według</label>
                <select
                  value={crossSplitBy}
                  onChange={(e) => setCrossSplitBy(e.target.value as 'gender' | 'age')}
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                >
                  <option value="gender">płci pacjenta</option>
                  <option value="age">kategorii wiekowej</option>
                </select>
                <div className="mt-1.5 flex gap-1.5">
                  {(['bar', 'line'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCrossSplitType(t)}
                      className={`flex-1 rounded-lg py-1 text-[11px] font-semibold ${crossSplitType === t ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50' : 'bg-white/5 text-[var(--text-muted)]'}`}
                    >
                      {t === 'bar' ? 'Słupkowy' : 'Liniowy'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">Oddział Wojewódzki NFZ</label>
                <select
                  value={crossBranch}
                  onChange={(e) => setCrossBranch(e.target.value)}
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                >
                  {VOIVODESHIPS.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">Typ szpitala</label>
                <select
                  value={crossHospitalType}
                  onChange={(e) => setCrossHospitalType(e.target.value)}
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                >
                  {HOSPITAL_TYPES.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={crossData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: '#38bdf8', fontSize: 11 }} />
                  <Tooltip content={<GlassTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />

                  {crossSplitBy === 'gender' ? (
                    crossSplitType === 'bar' ? (
                      <>
                        <Bar yAxisId="left" dataKey="Kobieta" stackId="a" fill="#a78bfa" radius={[0, 0, 0, 0]} />
                        <Bar yAxisId="left" dataKey="Mężczyzna" stackId="a" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                      </>
                    ) : (
                      <>
                        <Line yAxisId="left" type="monotone" dataKey="Kobieta" stroke="#a78bfa" strokeWidth={2} />
                        <Line yAxisId="left" type="monotone" dataKey="Mężczyzna" stroke="#38bdf8" strokeWidth={2} />
                      </>
                    )
                  ) : crossSplitType === 'bar' ? (
                    <>
                      <Bar yAxisId="left" dataKey="poniżej 40" stackId="b" fill="#34d399" />
                      <Bar yAxisId="left" dataKey="41 - 60" stackId="b" fill="#38bdf8" />
                      <Bar yAxisId="left" dataKey="61 - 80" stackId="b" fill="#818cf8" />
                      <Bar yAxisId="left" dataKey="81 i więcej" stackId="b" fill="#fb7185" radius={[6, 6, 0, 0]} />
                    </>
                  ) : (
                    <>
                      <Line yAxisId="left" type="monotone" dataKey="41 - 60" stroke="#38bdf8" strokeWidth={2} />
                      <Line yAxisId="left" type="monotone" dataKey="61 - 80" stroke="#818cf8" strokeWidth={2} />
                      <Line yAxisId="left" type="monotone" dataKey="81 i więcej" stroke="#fb7185" strokeWidth={2} />
                    </>
                  )}

                  {crossMainType === 'line' ? (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="mainVal"
                      name={CROSS_METRICS.find((m) => m.key === crossMetric)?.label}
                      stroke="#f59e0b"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#f59e0b' }}
                    />
                  ) : (
                    <Bar
                      yAxisId="right"
                      dataKey="mainVal"
                      name={CROSS_METRICS.find((m) => m.key === crossMetric)?.label}
                      fill="#f59e0b"
                      fillOpacity={0.7}
                      radius={[6, 6, 0, 0]}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <h3 className="mb-3 font-display text-base font-bold">Zestawienie wieloletnie</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--text-muted)]">
                    <th className="py-2 pr-3">Rok</th>
                    <th className="py-2 px-3 text-right">Hospitalizacje</th>
                    <th className="py-2 px-3 text-right">Pacjenci</th>
                    <th className="py-2 px-3 text-right">Mediana pobytu</th>
                    <th className="py-2 px-3 text-right">Śr. wartość grupy</th>
                    <th className="py-2 pl-3 text-right">Kobiety / Mężczyźni</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {[...detail.crossSectional].reverse().map((y) => (
                    <tr key={y.year} className="hover:bg-[var(--table-row-hover)]">
                      <td className="py-2 pr-3 font-bold text-cyan-300">{y.year}</td>
                      <td className="py-2 px-3 text-right">{formatNumber(y.numberOfHospitalizations)}</td>
                      <td className="py-2 px-3 text-right">{formatNumber(y.numberOfPatients)}</td>
                      <td className="py-2 px-3 text-right">{y.medianStayDays} dni</td>
                      <td className="py-2 px-3 text-right text-emerald-300">{formatCurrency(y.avgGroupValue, 0)}</td>
                      <td className="py-2 pl-3 text-right text-[var(--text-secondary)]">
                        {formatNumber(y.byGender.kobieta)} / {formatNumber(y.byGender.mezczyzna)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* ================================================================
          DICTIONARY MODAL (SŁOWNIK SEKCJI / NAZW ŚWIADCZEŃ)
      ================================================================ */}
      {createPortal(
        <AnimatePresence>
          {dictModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDictModal(null)}
              className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.94, y: 18, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.96, y: 10, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-panel-strong w-full max-w-2xl rounded-3xl p-6"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold">
                      {dictModal === 'section'
                        ? 'Słownik sekcji jednorodnych grup pacjentów (JGP)'
                        : `Słownik nazw — ${catalogMeta.shortName}`}
                    </h3>
                    {dictModal === 'benefit' && (
                      <p className="text-xs text-[var(--text-muted)]">(*) – oznaczenie grup o charakterze zabiegowym</p>
                    )}
                  </div>
                  <button type="button" onClick={() => setDictModal(null)} className="rounded-lg p-1.5 hover:bg-white/10">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative mb-4">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400" />
                  <input
                    autoFocus
                    value={dictFilter}
                    onChange={(e) => setDictFilter(e.target.value)}
                    placeholder="Wpisz szukaną frazę lub kod NFZ..."
                    className="glass-input w-full rounded-xl py-2.5 pl-9 pr-3 text-xs"
                  />
                </div>

                <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
                  {dictModal === 'section'
                    ? sections
                        .filter((s) => s.toLowerCase().includes(dictFilter.toLowerCase()))
                        .map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setSelectedSection(s);
                              setDictModal(null);
                            }}
                            className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/5 px-3.5 py-2.5 text-left text-xs transition hover:border-cyan-400/50 hover:bg-cyan-500/10"
                          >
                            <span className="font-medium">{s}</span>
                            <Stethoscope className="h-3.5 w-3.5 text-cyan-400" />
                          </button>
                        ))
                    : suggestions.map((b) => (
                        <button
                          key={b.code}
                          type="button"
                          onClick={() => {
                            setSelectedBenefit(b);
                            setSearchInput(b.name);
                            setDictModal(null);
                          }}
                          className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/5 px-3.5 py-2.5 text-left text-xs transition hover:border-cyan-400/50 hover:bg-cyan-500/10"
                        >
                          <span className="font-medium">{b.name}</span>
                          <span className="shrink-0 font-mono text-[11px] text-cyan-300">{b.code}</span>
                        </button>
                      ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {/* ================================================================
          BREAKDOWN DRAWER (16 OW NFZ / RODZAJE SZPITALI)
      ================================================================ */}
      {createPortal(
        <AnimatePresence>
          {breakdownModal && detail && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBreakdownModal(null)}
              className="fixed inset-0 z-[120] flex justify-end bg-slate-950/75 backdrop-blur-md"
            >
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-panel-strong h-full w-full max-w-2xl overflow-y-auto p-6"
              >
                <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    {breakdownModal === 'branch' ? (
                      <MapPin className="h-5 w-5 text-cyan-400" />
                    ) : (
                      <Building2 className="h-5 w-5 text-indigo-400" />
                    )}
                    <div>
                      <h3 className="font-display text-lg font-bold">
                        {breakdownModal === 'branch'
                          ? 'Podział wg Oddziałów Wojewódzkich NFZ (16 OW)'
                          : 'Podział wg rodzajów szpitali'}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {detail.name} · Rok {detail.selectedYear}
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setBreakdownModal(null)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Zamknij panel">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {breakdownModal === 'branch' ? (
                  <div className="space-y-5">
                    <div className="h-64 w-full rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={detail.byBranch.slice(0, 10)} layout="vertical" margin={{ left: 20 }}>
                          <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                          <YAxis type="category" dataKey="branchCode" tick={{ fill: '#38bdf8', fontSize: 11 }} width={34} />
                          <Tooltip content={<GlassTooltip />} />
                          <Bar dataKey="hospitalizations" name="Liczba hospitalizacji" fill="#38bdf8" radius={[0, 6, 6, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-[var(--text-muted)]">
                          <th className="py-2">Oddział Wojewódzki</th>
                          <th className="py-2 text-right">Hosp.</th>
                          <th className="py-2 text-right">Udział</th>
                          <th className="py-2 text-right">Mediana</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {detail.byBranch.map((b) => (
                          <tr key={b.branchCode} className="hover:bg-[var(--table-row-hover)]">
                            <td className="py-2 font-medium">{b.branchName}</td>
                            <td className="py-2 text-right font-mono">{formatNumber(b.hospitalizations)}</td>
                            <td className="py-2 text-right font-mono text-cyan-300">{formatPercent(b.percentage)}</td>
                            <td className="py-2 text-right font-mono">{b.medianStayDays} dni</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {detail.byHospitalType.map((h) => (
                      <div key={h.typeName} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold capitalize">{h.typeName}</span>
                          <span className="font-mono text-sm font-bold text-cyan-300">{formatPercent(h.percentage)}</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${h.percentage}%` }} />
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-[var(--text-secondary)]">
                          <span>Hospitalizacje: <strong className="font-mono text-[var(--text-primary)]">{formatNumber(h.hospitalizations)}</strong></span>
                          <span>Mediana: <strong className="font-mono">{h.medianStayDays} dni</strong></span>
                          <span>Śr. wartość: <strong className="font-mono text-emerald-300">{formatCurrency(h.avgValue, 0)}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
};
