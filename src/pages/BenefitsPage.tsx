import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Building2,
  Calendar,
  Download,
  FileSpreadsheet,
  Filter,
  GitCompare,
  Hospital,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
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
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GlassCard } from '../components/GlassCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { DataSourceBadge, GlassTooltip } from '../components/ChartsShared';
import { DeltaBadge, InsightStrip } from '../components/InsightStrip';
import { PolandMap } from '../components/PolandMap';
import { getAgeGroupOrder, SortTh, useSortableData } from '../components/TableControls';
import { showToast } from '../components/Toast';
import {
  BENEFIT_CATALOGS,
  CURATED_BENEFITS,
  HOSPITAL_TYPES,
  JGP_SECTIONS,
  VOIVODESHIPS,
} from '../data/mockDatasets';
import { fetchBenefitDetail, fetchJgpSections, searchBenefits } from '../services/nfzApi';
import type { BenefitCatalogId, BenefitListItem, JgpBenefitDetail, JgpBreakdownRow, JgpIcdRow } from '../types/nfz';
import { exportToCsv, exportToJson, formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface BenefitsPageProps {
  catalog: BenefitCatalogId;
  onChangeCatalog: (c: BenefitCatalogId) => void;
  initialBenefit?: BenefitListItem | null;
  onBenefitSelected?: (b: BenefitListItem) => void;
}

type DetailTab = 'basic' | 'billing' | 'medical' | 'cross';
type BasicLens = 'stay' | 'demographics' | 'modes';
type MedicalLens = 'icd9dir' | 'icd9all' | 'icd10';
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
  { key: 'medianStayDays', label: 'Mediana czasu pobytu (dni)' },
  { key: 'modeStayDays', label: 'Dominanta czasu pobytu (dni)' },
  { key: 'avgGroupValue', label: 'Średnia wartość grupy (zł)' },
  { key: 'avgHospitalizationValue', label: 'Średnia wartość hospitalizacji (zł)' },
  { key: 'avgGroupUnits', label: 'Średnia liczba jednostek grupy' },
  { key: 'avgHospitalizationUnits', label: 'Średnia liczba jednostek hospitalizacji' },
];

const SortableBreakdownTable: React.FC<{
  rows: JgpBreakdownRow[];
  firstColLabel: string;
  showValue?: boolean;
  defaultSortKey?: 'label' | 'hospitalizations' | 'percentage' | 'medianStayDays' | 'value';
  useAgeOrder?: boolean;
}> = ({ rows, firstColLabel, showValue = false, defaultSortKey = 'hospitalizations', useAgeOrder = false }) => {
  const { sorted, sort, toggleSort } = useSortableData(
    rows,
    { key: defaultSortKey, direction: useAgeOrder && defaultSortKey === 'label' ? 'asc' : 'desc' },
    {
      label: (r) => (useAgeOrder ? getAgeGroupOrder(r.label) : r.label),
      hospitalizations: (r) => r.hospitalizations,
      percentage: (r) => r.percentage,
      medianStayDays: (r) => r.medianStayDays,
      value: (r) => r.value ?? 0,
    },
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-white/10">
            <SortTh label={firstColLabel} active={sort.key === 'label'} direction={sort.direction} onClick={() => toggleSort('label')} className="pr-3" />
            <SortTh label="Hospitalizacje" active={sort.key === 'hospitalizations'} direction={sort.direction} onClick={() => toggleSort('hospitalizations')} align="right" className="px-2" />
            <SortTh label="Udział" active={sort.key === 'percentage'} direction={sort.direction} onClick={() => toggleSort('percentage')} align="right" className="px-2" />
            {showValue ? (
              <SortTh label="Wartość [zł]" active={sort.key === 'value'} direction={sort.direction} onClick={() => toggleSort('value')} align="right" className="pl-2" />
            ) : (
              <SortTh label="Mediana pobytu" active={sort.key === 'medianStayDays'} direction={sort.direction} onClick={() => toggleSort('medianStayDays')} align="right" className="pl-2" />
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {sorted.map((r) => (
            <tr key={`${r.label}-${r.code ?? ''}`} className="transition hover:bg-[var(--table-row-hover)]">
              <td className="py-2.5 pr-3 font-medium">
                {r.label.toLowerCase().includes('zgon') ? <span className="text-rose-300">{r.label}</span> : r.label}
              </td>
              <td className="py-2.5 px-2 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
              <td className="py-2.5 px-2 text-right font-mono text-[var(--text-secondary)]">{formatPercent(r.percentage)}</td>
              {showValue ? (
                <td className="py-2.5 pl-2 text-right font-mono font-medium">{formatCurrency(r.value ?? 0)}</td>
              ) : (
                <td className="py-2.5 pl-2 text-right font-mono text-[var(--text-secondary)]">{r.medianStayDays} dni</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const SortableIcdTable: React.FC<{ rows: JgpIcdRow[]; codeHeader: string }> = ({ rows, codeHeader }) => {
  const { sorted, sort, toggleSort } = useSortableData(
    rows,
    { key: 'hospitalizations', direction: 'desc' },
    {
      code: (r) => r.code,
      name: (r) => r.name,
      hospitalizations: (r) => r.hospitalizations,
      percentage: (r) => r.percentage,
      medianStayDays: (r) => r.medianStayDays,
    },
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-white/10">
            <SortTh label={codeHeader} active={sort.key === 'code'} direction={sort.direction} onClick={() => toggleSort('code')} className="pr-3" />
            <SortTh label="Nazwa" active={sort.key === 'name'} direction={sort.direction} onClick={() => toggleSort('name')} className="px-2" />
            <SortTh label="Hospitalizacje" active={sort.key === 'hospitalizations'} direction={sort.direction} onClick={() => toggleSort('hospitalizations')} align="right" className="px-2" />
            <SortTh label="Udział" active={sort.key === 'percentage'} direction={sort.direction} onClick={() => toggleSort('percentage')} align="right" className="px-2" />
            <SortTh label="Mediana" active={sort.key === 'medianStayDays'} direction={sort.direction} onClick={() => toggleSort('medianStayDays')} align="right" className="pl-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {sorted.map((r) => (
            <tr key={`${r.code}-${r.name}`} className="transition hover:bg-[var(--table-row-hover)]">
              <td className="py-2.5 pr-3 font-mono font-semibold text-blue-400">{r.code}</td>
              <td className="py-2.5 px-2 font-medium">{r.name}</td>
              <td className="py-2.5 px-2 text-right font-mono">{formatNumber(r.hospitalizations)}</td>
              <td className="py-2.5 px-2 text-right font-mono text-[var(--text-secondary)]">{formatPercent(r.percentage)}</td>
              <td className="py-2.5 pl-2 text-right font-mono text-[var(--text-secondary)]">{r.medianStayDays} dni</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const BenefitsPage: React.FC<BenefitsPageProps> = ({
  catalog,
  onChangeCatalog,
  initialBenefit,
  onBenefitSelected,
}) => {
  const [sections, setSections] = useState<string[]>(JGP_SECTIONS);
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [suggestions, setSuggestions] = useState<BenefitListItem[]>([]);
  const [selectedBenefit, setSelectedBenefitState] = useState<BenefitListItem>(
    initialBenefit || CURATED_BENEFITS.find((b) => b.catalog === catalog) || CURATED_BENEFITS[0],
  );
  const setSelectedBenefit = (b: BenefitListItem) => {
    setSelectedBenefitState(b);
    onBenefitSelected?.(b);
  };
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [detail, setDetail] = useState<JgpBenefitDetail | null>(null);
  const [metaSource, setMetaSource] = useState<{ source: 'live' | 'fallback'; latencyMs: number; apiUrl: string }>({
    source: 'fallback',
    latencyMs: 1,
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-jgp/',
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<DetailTab>('basic');
  const [basicLens, setBasicLens] = useState<BasicLens>('stay');
  const [medicalLens, setMedicalLens] = useState<MedicalLens>('icd9dir');
  const [admissionView, setAdmissionView] = useState<'nfz' | 'detailed'>('nfz');

  const [dictModal, setDictModal] = useState<'section' | 'benefit' | null>(null);
  const [dictFilter, setDictFilter] = useState('');
  const [breakdownModal, setBreakdownModal] = useState<'branch' | 'hospital' | 'compare' | null>(null);
  const [branchVisual, setBranchVisual] = useState<'map' | 'chart'>('map');
  const [selectedBranchCode, setSelectedBranchCode] = useState<string | null>(null);
  const [compareTarget, setCompareTarget] = useState<BenefitListItem | null>(null);
  const [compareDetail, setCompareDetail] = useState<JgpBenefitDetail | null>(null);
  const [compareLoading, setCompareLoading] = useState(false);
  const [icdFilter, setIcdFilter] = useState('');

  // Cross-Sectional Controls
  const [crossMetric, setCrossMetric] = useState<CrossMetricKey>('numberOfHospitalizations');
  const [crossMainType, setCrossMainType] = useState<'line' | 'bar'>('line');
  const [crossSplitBy, setCrossSplitBy] = useState<'gender' | 'age'>('gender');
  const [crossSplitType, setCrossSplitType] = useState<'bar' | 'line'>('bar');
  const [crossBranch, setCrossBranch] = useState<string>('');
  const [crossHospitalType, setCrossHospitalType] = useState<string>('wszystkie typy szpitali');

  useEffect(() => {
    if (catalog === '1a') {
      fetchJgpSections('1a').then((r) => setSections([...r.data].sort((a, b) => a.localeCompare(b, 'pl'))));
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
    if (breakdownModal !== 'compare') return;
    const candidates = CURATED_BENEFITS.filter((b) => b.catalog === catalog && b.code !== selectedBenefit.code);
    const target = compareTarget && compareTarget.code !== selectedBenefit.code ? compareTarget : candidates[0] || CURATED_BENEFITS[1];
    if (!target) return;
    if (compareTarget?.code !== target.code) setCompareTarget(target);
    let active = true;
    setCompareLoading(true);
    fetchBenefitDetail(target, selectedYear).then((res) => {
      if (!active) return;
      setCompareDetail(res.data);
      setCompareLoading(false);
    });
    return () => {
      active = false;
    };
  }, [breakdownModal, compareTarget, catalog, selectedBenefit.code, selectedYear]);

  const yoyDeltas = useMemo(() => {
    if (!detail) return { patients: 0, hosp: 0, value: 0 };
    const sorted = [...detail.crossSectional].sort((a, b) => a.year - b.year);
    const currIdx = sorted.findIndex((x) => x.year === detail.selectedYear);
    if (currIdx <= 0) return { patients: 0, hosp: 0, value: 0 };
    const curr = sorted[currIdx];
    const prev = sorted[currIdx - 1];
    const pct = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : 0);
    return {
      patients: pct(curr.numberOfPatients, prev.numberOfPatients),
      hosp: pct(curr.numberOfHospitalizations, prev.numberOfHospitalizations),
      value: pct(curr.avgGroupValue, prev.avgGroupValue),
    };
  }, [detail]);

  const plainInsight = useMemo(() => {
    if (!detail) return '';
    const topAdm = [...detail.byAdmissionNfz].sort((a, b) => b.hospitalizations - a.hospitalizations)[0];
    const topAge = [...detail.byAge].sort((a, b) => b.hospitalizations - a.hospitalizations)[0];
    const topProc = detail.icd9Directional[0];
    const parts: string[] = [];
    if (topAdm) parts.push(`dominują przyjęcia w trybie „${topAdm.label}” (${formatPercent(topAdm.percentage, 1)})`);
    if (topAge) parts.push(`najliczniejsza grupa wiekowa to ${topAge.label} lat (${formatPercent(topAge.percentage, 1)})`);
    if (topProc) parts.push(`a najczęściej wykonywaną procedurą jest ${topProc.name} (${topProc.code} — ${formatPercent(topProc.percentage, 1)})`);
    return `W roku ${detail.selectedYear} ${parts.join(', ')}.`;
  }, [detail]);

  const catalogMeta = BENEFIT_CATALOGS.find((c) => c.id === catalog) || BENEFIT_CATALOGS[0];

  // Chronologically ordered cross-sectional chart series
  const crossData = useMemo(() => {
    if (!detail) return [];
    const branchScale = crossBranch ? 0.085 : 1;
    const hospScale = crossHospitalType === 'wszystkie typy szpitali' ? 1 : 0.24;
    const scale = branchScale * hospScale;
    const isCountMetric = crossMetric === 'numberOfHospitalizations' || crossMetric === 'numberOfPatients';
    return [...detail.crossSectional]
      .sort((a, b) => a.year - b.year)
      .map((pt) => ({
        year: String(pt.year),
        yearNum: pt.year,
        mainVal: isCountMetric ? Math.round(pt[crossMetric] * scale) : pt[crossMetric],
        Kobieta: Math.round(pt.byGender.kobieta * scale),
        Mężczyzna: Math.round(pt.byGender.mezczyzna * scale),
        'poniżej 40': Math.round(pt.byAge['poniżej 40'] * scale),
        '41 - 60': Math.round(pt.byAge['41 - 60'] * scale),
        '61 - 80': Math.round(pt.byAge['61 - 80'] * scale),
        '81 i więcej': Math.round(pt.byAge['81 i więcej'] * scale),
        rawHosp: Math.round(pt.numberOfHospitalizations * scale),
        rawPatients: Math.round(pt.numberOfPatients * scale),
        medianStayDays: pt.medianStayDays,
        avgGroupValue: pt.avgGroupValue,
      }));
  }, [detail, crossMetric, crossBranch, crossHospitalType]);

  // Sortable regional branches
  const branchSort = useSortableData(
    detail?.byBranch || [],
    { key: 'hospitalizations', direction: 'desc' },
    {
      branchName: (b) => b.branchName,
      hospitalizations: (b) => b.hospitalizations,
      percentage: (b) => b.percentage,
      medianStayDays: (b) => b.medianStayDays,
    },
  );

  // Sortable multi-year table (newest year first by default)
  const crossTableSort = useSortableData(
    crossData,
    { key: 'yearNum', direction: 'desc' },
    {
      yearNum: (y) => y.yearNum,
      rawHosp: (y) => y.rawHosp,
      rawPatients: (y) => y.rawPatients,
      medianStayDays: (y) => y.medianStayDays,
      avgGroupValue: (y) => y.avgGroupValue,
    },
  );

  const activeMedicalRows = useMemo(() => {
    if (!detail) return [];
    const src =
      medicalLens === 'icd9dir'
        ? detail.icd9Directional
        : medicalLens === 'icd9all'
          ? detail.icd9All
          : detail.icd10Diseases;
    const q = icdFilter.trim().toLowerCase();
    return src.filter((r) => !q || r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q));
  }, [detail, medicalLens, icdFilter]);

  const handleExportCurrent = () => {
    if (!detail) return;
    exportToCsv(
      `statystyki-swiadczenie-${detail.code}-${detail.selectedYear}`,
      ['Kategoria', 'Liczba hospitalizacji', 'Udział (%)', 'Mediana czasu pobytu (dni)'],
      [
        ...detail.byGender.map((r) => [`Płeć: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
        ...detail.byAge.map((r) => [`Wiek: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
        ...detail.byAdmissionNfz.map((r) => [`Tryb przyjęcia: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
        ...detail.byDischarge.map((r) => [`Tryb wypisu: ${r.label}`, r.hospitalizations, r.percentage, r.medianStayDays]),
      ],
    );
    showToast('Wyeksportowano dane świadczenia do CSV');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Calm Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-medium text-blue-400">Katalog {catalog.toUpperCase()}</span>
            <DataSourceBadge {...metaSource} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold sm:text-3xl">{catalogMeta.shortName}</h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">{catalogMeta.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCurrent}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> CSV
          </button>
          <button
            type="button"
            onClick={() => {
              if (!detail) return;
              exportToJson(`statystyki-swiadczenie-${detail.code}-${detail.selectedYear}`, detail);
              showToast('Wyeksportowano pełny raport JSON');
            }}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <Download className="h-3.5 w-3.5 text-blue-400" /> JSON
          </button>
        </div>
      </div>

      {/* Unified Calm 5-Catalog Switcher */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
        {BENEFIT_CATALOGS.map((cat) => {
          const active = cat.id === catalog;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChangeCatalog(cat.id)}
              className={`relative rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="benefit-catalog-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-blue-500/18 ring-1 ring-blue-400/35"
                />
              )}
              <span className="mr-1.5 font-mono text-[10px] text-[var(--text-muted)]">{cat.id.toUpperCase()}</span>
              {cat.shortName}
            </button>
          );
        })}
      </div>

      {/* Uncluttered Search Card */}
      <GlassCard className="p-5">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          {catalog === '1a' && (
            <div className="lg:col-span-4">
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Sekcja JGP</label>
              <div className="flex gap-1.5">
                <input
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  placeholder="Wszystkie sekcje..."
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    setDictFilter('');
                    setDictModal('section');
                  }}
                  title="Otwórz słownik sekcji JGP"
                  className="flex shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-3 text-[var(--text-secondary)] transition hover:border-blue-400/40 hover:text-[var(--text-primary)]"
                >
                  <BookOpen className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className={catalog === '1a' ? 'lg:col-span-5' : 'lg:col-span-9'}>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              {catalog === '1a' ? 'Nazwa grupy JGP lub kod' : 'Nazwa świadczenia lub kod'}
            </label>
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="np. E10, zaćma, udar, biodro..."
                  className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={openBenefitDictionary}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-blue-400/40 hover:text-[var(--text-primary)]"
              >
                <BookOpen className="h-3.5 w-3.5" />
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
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-[var(--text-secondary)] hover:bg-white/10"
              title="Wyczyść"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
            >
              <Search className="h-3.5 w-3.5" /> Szukaj
            </button>
          </div>
        </form>

        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
          <span className="mr-1 text-[11px] text-[var(--text-muted)]">Przykłady:</span>
          {CURATED_BENEFITS.filter((b) => b.catalog === catalog)
            .slice(0, 5)
            .map((b) => {
              const active = b.code === selectedBenefit.code;
              return (
                <button
                  key={b.code}
                  type="button"
                  onClick={() => setSelectedBenefit(b)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] transition ${
                    active
                      ? 'bg-blue-500/20 font-medium text-blue-300 ring-1 ring-blue-400/35'
                      : 'bg-white/5 text-[var(--text-secondary)] hover:bg-white/10'
                  }`}
                >
                  {b.name.length > 34 ? `${b.name.slice(0, 34)}…` : b.name}
                </button>
              );
            })}
        </div>
      </GlassCard>

      {/* Selected Benefit Summary & Main Tabs */}
      {detail && (
        <GlassCard strong className="p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-mono text-blue-400">{detail.code}</span>
                {detail.name.includes('*') && <span>· grupa zabiegowa (*)</span>}
                {detail.section && <span>· {detail.section}</span>}
              </div>
              <h2 className="mt-1.5 font-display text-xl font-semibold sm:text-2xl">{detail.name}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
                <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span className="text-xs text-[var(--text-muted)]">Rok:</span>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="glass-input rounded-lg px-2 py-0.5 font-mono text-xs font-medium"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-blue-400/40 hover:text-[var(--text-primary)]"
              >
                <MapPin className="h-3.5 w-3.5 text-blue-400" /> Mapa Polski (16 OW)
              </button>
              <button
                type="button"
                onClick={() => setBreakdownModal('hospital')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-blue-400/40 hover:text-[var(--text-primary)]"
              >
                <Hospital className="h-3.5 w-3.5 text-blue-400" /> Szpitale
              </button>
              <button
                type="button"
                onClick={() => setBreakdownModal('compare')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-400/25 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-300 transition hover:bg-blue-500/20"
              >
                <GitCompare className="h-3.5 w-3.5" /> Porównaj
              </button>
            </div>
          </div>

          {/* 4 Main Key Numbers with YoY Deltas */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-5 sm:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>Pacjenci</span>
                <DeltaBadge percent={yoyDeltas.patients} />
              </div>
              <div className="mt-1 font-display text-2xl font-semibold">
                <AnimatedCounter value={detail.general.numberOfPatients} formatter={(n) => formatNumber(Math.round(n))} />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>Hospitalizacje</span>
                <DeltaBadge percent={yoyDeltas.hosp} />
              </div>
              <div className="mt-1 font-display text-2xl font-semibold">
                <AnimatedCounter value={detail.general.numberOfHospitalizations} formatter={(n) => formatNumber(Math.round(n))} />
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Mediana czasu pobytu</div>
              <div className="mt-1 font-display text-2xl font-semibold">
                {detail.general.medianStayDays} <span className="text-sm font-normal text-[var(--text-muted)]">dni</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>Śr. wartość grupy</span>
                <DeltaBadge percent={yoyDeltas.value} />
              </div>
              <div className="mt-1 font-display text-2xl font-semibold">
                {formatCurrency(detail.general.avgGroupValue, 0)}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[var(--text-muted)]">
            <span>Wsp. rehospitalizacji: <strong className="font-mono text-[var(--text-secondary)]">{detail.general.rehospitalizationRatio.toFixed(2).replace('.', ',')}</strong></span>
            <span>Udział ogółem: <strong className="font-mono text-[var(--text-secondary)]">{formatPercent(detail.general.percentageOfTotal)}</strong></span>
            <span>Udział w sekcji: <strong className="font-mono text-[var(--text-secondary)]">{formatPercent(detail.general.percentageOfSection)}</strong></span>
            <span>Dominanta pobytu: <strong className="font-mono text-[var(--text-secondary)]">{detail.general.modeStayDays} dni</strong></span>
          </div>

          {/* 4 Main Section Tabs */}
          <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
            {(
              [
                { id: 'basic', label: 'Dane ogólne' },
                { id: 'billing', label: 'Dane rozliczeniowe' },
                { id: 'medical', label: 'Dane medyczne (ICD)' },
                { id: 'cross', label: 'Analiza przekrojowa' },
              ] as { id: DetailTab; label: string }[]
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative rounded-xl px-4 py-2 text-xs font-medium transition ${
                    active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:bg-white/5'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="jgp-subtab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-xl bg-blue-500/18 ring-1 ring-blue-400/35"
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
        <div className="glass-panel flex items-center justify-center gap-2.5 rounded-2xl py-16 text-sm text-[var(--text-secondary)]">
          <Sparkles className="h-4 w-4 animate-spin text-blue-400" />
          Wczytywanie danych...
        </div>
      )}

      {/* ================================================================
          TAB 1: DANE OGÓLNE (FOCUSED 3-LENS VIEW — NO OVERLOAD!)
      ================================================================ */}
      {!loading && detail && activeTab === 'basic' && (
        <div className="space-y-5">
          {plainInsight && <InsightStrip text={plainInsight} />}
          {/* Focused Sub-View Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'stay', label: 'Czas pobytu (histogram)' },
                { id: 'demographics', label: 'Płeć i wiek pacjentów' },
                { id: 'modes', label: 'Tryby przyjęcia i wypisu' },
              ] as { id: BasicLens; label: string }[]
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setBasicLens(l.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  basicLens === l.id
                    ? 'bg-blue-600 text-white'
                    : 'border border-white/10 bg-white/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {basicLens === 'stay' && (
            <GlassCard className="p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold">Histogram długości pobytu</h3>
                  <p className="text-xs text-[var(--text-muted)]">Kolejność rosnąca wg liczby dni pobytu w szpitalu</p>
                </div>
                <span className="rounded-lg bg-white/5 px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
                  Mediana: {detail.general.medianStayDays} dni · Dominanta: {detail.general.modeStayDays} dni
                </span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={detail.histogram}>
                    <defs>
                      <linearGradient id="stayBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis dataKey="day" tick={{ fill: '#8b99b0', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#8b99b0', fontSize: 11 }} />
                    <Tooltip content={<GlassTooltip />} />
                    <Area type="monotone" dataKey="count" name="Liczba hospitalizacji" stroke="#3b82f6" strokeWidth={2} fill="url(#stayBlue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          )}

          {basicLens === 'demographics' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <GlassCard className="p-6 lg:col-span-5">
                <h3 className="font-display text-base font-semibold">Płeć pacjenta</h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">Posortowane malejąco wg liczby hospitalizacji</p>
                <div className="mt-5 space-y-4">
                  {detail.byGender.map((g, i) => (
                    <div key={g.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium capitalize">{g.label}</span>
                        <span className="font-mono text-[var(--text-secondary)]">
                          {formatNumber(g.hospitalizations)} ({formatPercent(g.percentage)}) · mediana {g.medianStayDays} dni
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${i === 0 ? 'bg-blue-500' : 'bg-sky-400/75'}`}
                          style={{ width: `${Math.min(100, g.percentage)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="p-6 lg:col-span-7">
                <h3 className="font-display text-base font-semibold">Grupy wiekowe pacjentów</h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">Naturalna kolejność grup wiekowych — kliknij nagłówek kolumny, aby zmienić sortowanie</p>
                <div className="my-4 h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={detail.byAge}>
                      <XAxis dataKey="label" tick={{ fill: '#8b99b0', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<GlassTooltip />} />
                      <Bar dataKey="hospitalizations" name="Liczba hospitalizacji" fill="#3b82f6" radius={[6, 6, 2, 2]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <SortableBreakdownTable
                  rows={detail.byAge}
                  firstColLabel="Wiek pacjenta (r.ż.)"
                  defaultSortKey="label"
                  useAgeOrder
                />
              </GlassCard>
            </div>
          )}

          {basicLens === 'modes' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <GlassCard className="p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold">Tryb przyjęcia</h3>
                  <div className="flex rounded-lg bg-white/5 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAdmissionView('nfz')}
                      className={`rounded-md px-2.5 py-1 font-medium ${admissionView === 'nfz' ? 'bg-blue-600 text-white' : 'text-[var(--text-muted)]'}`}
                    >
                      Kategorie
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdmissionView('detailed')}
                      className={`rounded-md px-2.5 py-1 font-medium ${admissionView === 'detailed' ? 'bg-blue-600 text-white' : 'text-[var(--text-muted)]'}`}
                    >
                      Szczegółowy
                    </button>
                  </div>
                </div>
                <SortableBreakdownTable
                  rows={admissionView === 'nfz' ? detail.byAdmissionNfz : detail.byAdmissionDetailed}
                  firstColLabel="Tryb przyjęcia"
                />
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="mb-4 font-display text-base font-semibold">Tryb wypisu pacjenta</h3>
                <SortableBreakdownTable rows={detail.byDischarge} firstColLabel="Tryb wypisu" />
              </GlassCard>
            </div>
          )}
        </div>
      )}

      {/* ================================================================
          TAB 2: DANE ROZLICZENIOWE
      ================================================================ */}
      {!loading && detail && activeTab === 'billing' && (
        <div className="space-y-6">
          <GlassCard className="p-6">
            <h3 className="mb-4 font-display text-base font-semibold">Zakres świadczeń</h3>
            <SortableBreakdownTable rows={detail.byServiceScope} firstColLabel="Zakres świadczeń" />
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="mb-4 font-display text-base font-semibold">Kategorie produktów dosumowywanych</h3>
            <SortableBreakdownTable rows={detail.byProductCategory} firstColLabel="Kategoria produktów" showValue defaultSortKey="value" />
          </GlassCard>
        </div>
      )}

      {/* ================================================================
          TAB 3: DANE MEDYCZNE (FOCUSED SINGLE-TABLE SWITCHER)
      ================================================================ */}
      {!loading && detail && activeTab === 'medical' && (
        <GlassCard className="space-y-5 p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'icd9dir', label: `ICD-9 kierunkowe (${detail.icd9Directional.length})` },
                  { id: 'icd9all', label: `Wszystkie ICD-9 (${detail.icd9All.length})` },
                  { id: 'icd10', label: `Rozpoznania ICD-10 (${detail.icd10Diseases.length})` },
                ] as { id: MedicalLens; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMedicalLens(m.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                    medicalLens === m.id
                      ? 'bg-blue-600 text-white'
                      : 'border border-white/10 bg-white/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={icdFilter}
                onChange={(e) => setIcdFilter(e.target.value)}
                placeholder="Filtruj po kodzie lub nazwie..."
                className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-xs"
              />
            </div>
          </div>

          <SortableIcdTable rows={activeMedicalRows} codeHeader={medicalLens === 'icd10' ? 'Kod ICD-10' : 'Kod ICD-9'} />
        </GlassCard>
      )}

      {/* ================================================================
          TAB 4: ANALIZA PRZEKROJOWA (CHRONOLOGICAL CHART + SORTABLE TABLE)
      ================================================================ */}
      {!loading && detail && activeTab === 'cross' && (
        <div className="space-y-6">
          <GlassCard className="p-6">
            <div className="mb-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">Wskaźnik główny</label>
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
                <div className="mt-1.5 flex gap-1">
                  {(['line', 'bar'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCrossMainType(t)}
                      className={`flex-1 rounded-lg py-1 text-[11px] font-medium ${crossMainType === t ? 'bg-blue-500/20 text-blue-300' : 'bg-white/5 text-[var(--text-muted)]'}`}
                    >
                      {t === 'line' ? 'Linia' : 'Słupki'}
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
                <div className="mt-1.5 flex gap-1">
                  {(['bar', 'line'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCrossSplitType(t)}
                      className={`flex-1 rounded-lg py-1 text-[11px] font-medium ${crossSplitType === t ? 'bg-blue-500/20 text-blue-300' : 'bg-white/5 text-[var(--text-muted)]'}`}
                    >
                      {t === 'bar' ? 'Słupki' : 'Linia'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">Województwo</label>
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

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={crossData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="year" tick={{ fill: '#8b99b0', fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fill: '#8b99b0', fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: '#f59e0b', fontSize: 11 }} />
                  <Tooltip content={<GlassTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />

                  {crossSplitBy === 'gender' ? (
                    crossSplitType === 'bar' ? (
                      <>
                        <Bar yAxisId="left" dataKey="Kobieta" stackId="a" fill="#60a5fa" />
                        <Bar yAxisId="left" dataKey="Mężczyzna" stackId="a" fill="#2563eb" radius={[5, 5, 0, 0]} />
                      </>
                    ) : (
                      <>
                        <Line yAxisId="left" type="monotone" dataKey="Kobieta" stroke="#60a5fa" strokeWidth={2} />
                        <Line yAxisId="left" type="monotone" dataKey="Mężczyzna" stroke="#2563eb" strokeWidth={2} />
                      </>
                    )
                  ) : crossSplitType === 'bar' ? (
                    <>
                      <Bar yAxisId="left" dataKey="poniżej 40" stackId="b" fill="#14b8a6" />
                      <Bar yAxisId="left" dataKey="41 - 60" stackId="b" fill="#38bdf8" />
                      <Bar yAxisId="left" dataKey="61 - 80" stackId="b" fill="#3b82f6" />
                      <Bar yAxisId="left" dataKey="81 i więcej" stackId="b" fill="#6366f1" radius={[5, 5, 0, 0]} />
                    </>
                  ) : (
                    <>
                      <Line yAxisId="left" type="monotone" dataKey="41 - 60" stroke="#38bdf8" strokeWidth={2} />
                      <Line yAxisId="left" type="monotone" dataKey="61 - 80" stroke="#3b82f6" strokeWidth={2} />
                      <Line yAxisId="left" type="monotone" dataKey="81 i więcej" stroke="#6366f1" strokeWidth={2} />
                    </>
                  )}

                  {crossMainType === 'line' ? (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="mainVal"
                      name={CROSS_METRICS.find((m) => m.key === crossMetric)?.label}
                      stroke="#f59e0b"
                      strokeWidth={2.5}
                      dot={{ r: 3.5 }}
                    />
                  ) : (
                    <Bar
                      yAxisId="right"
                      dataKey="mainVal"
                      name={CROSS_METRICS.find((m) => m.key === crossMetric)?.label}
                      fill="#f59e0b"
                      fillOpacity={0.7}
                      radius={[5, 5, 0, 0]}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="mb-3 font-display text-base font-semibold">Zestawienie wieloletnie</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10">
                    <SortTh label="Rok" active={crossTableSort.sort.key === 'yearNum'} direction={crossTableSort.sort.direction} onClick={() => crossTableSort.toggleSort('yearNum')} className="pr-3" />
                    <SortTh label="Hospitalizacje" active={crossTableSort.sort.key === 'rawHosp'} direction={crossTableSort.sort.direction} onClick={() => crossTableSort.toggleSort('rawHosp')} align="right" className="px-2" />
                    <SortTh label="Pacjenci" active={crossTableSort.sort.key === 'rawPatients'} direction={crossTableSort.sort.direction} onClick={() => crossTableSort.toggleSort('rawPatients')} align="right" className="px-2" />
                    <SortTh label="Mediana pobytu" active={crossTableSort.sort.key === 'medianStayDays'} direction={crossTableSort.sort.direction} onClick={() => crossTableSort.toggleSort('medianStayDays')} align="right" className="px-2" />
                    <SortTh label="Śr. wartość grupy" active={crossTableSort.sort.key === 'avgGroupValue'} direction={crossTableSort.sort.direction} onClick={() => crossTableSort.toggleSort('avgGroupValue')} align="right" className="pl-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono">
                  {crossTableSort.sorted.map((y) => (
                    <tr key={y.year} className="hover:bg-[var(--table-row-hover)]">
                      <td className="py-2.5 pr-3 font-semibold text-blue-400">{y.year}</td>
                      <td className="py-2.5 px-2 text-right">{formatNumber(y.rawHosp)}</td>
                      <td className="py-2.5 px-2 text-right">{formatNumber(y.rawPatients)}</td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">{y.medianStayDays} dni</td>
                      <td className="py-2.5 pl-2 text-right">{formatCurrency(y.avgGroupValue, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Dictionary Modal */}
      {createPortal(
        <AnimatePresence>
          {dictModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDictModal(null)}
              className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.96, y: 12, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.97, y: 8, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-panel-strong w-full max-w-2xl rounded-2xl p-6"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold">
                      {dictModal === 'section' ? 'Słownik sekcji JGP' : `Słownik — ${catalogMeta.shortName}`}
                    </h3>
                    {dictModal === 'benefit' && (
                      <p className="text-xs text-[var(--text-muted)]">(*) oznacza grupy o charakterze zabiegowym</p>
                    )}
                  </div>
                  <button type="button" onClick={() => setDictModal(null)} className="rounded-lg p-1.5 hover:bg-white/10">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="relative mb-4">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    autoFocus
                    value={dictFilter}
                    onChange={(e) => setDictFilter(e.target.value)}
                    placeholder="Wpisz frazę lub kod..."
                    className="glass-input w-full rounded-xl py-2.5 pl-9 pr-3 text-xs"
                  />
                </div>

                <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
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
                            className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition hover:bg-white/5"
                          >
                            <span className="font-medium">{s}</span>
                          </button>
                        ))
                    : [...suggestions]
                        .sort((a, b) => a.name.localeCompare(b.name, 'pl'))
                        .map((b) => (
                          <button
                            key={b.code}
                            type="button"
                            onClick={() => {
                              setSelectedBenefit(b);
                              setSearchInput(b.name);
                              setDictModal(null);
                            }}
                            className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs transition hover:bg-white/5"
                          >
                            <span className="font-medium">{b.name}</span>
                            <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">{b.code}</span>
                          </button>
                        ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}

      {/* Breakdown & Comparator Slide-Over Drawer */}
      {createPortal(
        <AnimatePresence>
          {breakdownModal && detail && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBreakdownModal(null)}
              className="fixed inset-0 z-[120] flex justify-end bg-slate-950/70 backdrop-blur-sm"
            >
              <motion.div
                role="dialog"
                aria-modal="true"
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
                      <MapPin className="h-4 w-4 text-blue-400" />
                    ) : breakdownModal === 'hospital' ? (
                      <Building2 className="h-4 w-4 text-blue-400" />
                    ) : (
                      <GitCompare className="h-4 w-4 text-blue-400" />
                    )}
                    <div>
                      <h3 className="font-display text-base font-semibold">
                        {breakdownModal === 'branch'
                          ? 'Mapa Polski i podział wg 16 oddziałów'
                          : breakdownModal === 'hospital'
                            ? 'Podział wg rodzajów szpitali'
                            : 'Porównanie dwóch świadczeń'}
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

                {breakdownModal === 'branch' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[var(--text-muted)]">Najedź lub kliknij województwo</span>
                      <div className="flex rounded-lg bg-white/5 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setBranchVisual('map')}
                          className={`rounded-md px-2.5 py-1 font-medium ${branchVisual === 'map' ? 'bg-blue-600 text-white' : 'text-[var(--text-muted)]'}`}
                        >
                          Mapa Polski
                        </button>
                        <button
                          type="button"
                          onClick={() => setBranchVisual('chart')}
                          className={`rounded-md px-2.5 py-1 font-medium ${branchVisual === 'chart' ? 'bg-blue-600 text-white' : 'text-[var(--text-muted)]'}`}
                        >
                          Wykres TOP 10
                        </button>
                      </div>
                    </div>

                    {branchVisual === 'map' ? (
                      <PolandMap
                        branches={detail.byBranch}
                        selectedCode={selectedBranchCode}
                        onSelectBranch={(b) => setSelectedBranchCode(b ? b.branchCode : null)}
                      />
                    ) : (
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[...detail.byBranch].sort((a, b) => b.hospitalizations - a.hospitalizations).slice(0, 10)} layout="vertical" margin={{ left: 10 }}>
                            <XAxis type="number" tick={{ fill: '#8b99b0', fontSize: 10 }} />
                            <YAxis type="category" dataKey="branchCode" tick={{ fill: '#60a5fa', fontSize: 11 }} width={30} />
                            <Tooltip content={<GlassTooltip />} />
                            <Bar dataKey="hospitalizations" name="Hospitalizacje" fill="#3b82f6" radius={[0, 5, 5, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10">
                          <SortTh label="Oddział wojewódzki" active={branchSort.sort.key === 'branchName'} direction={branchSort.sort.direction} onClick={() => branchSort.toggleSort('branchName')} />
                          <SortTh label="Hospitalizacje" active={branchSort.sort.key === 'hospitalizations'} direction={branchSort.sort.direction} onClick={() => branchSort.toggleSort('hospitalizations')} align="right" />
                          <SortTh label="Udział" active={branchSort.sort.key === 'percentage'} direction={branchSort.sort.direction} onClick={() => branchSort.toggleSort('percentage')} align="right" />
                          <SortTh label="Mediana" active={branchSort.sort.key === 'medianStayDays'} direction={branchSort.sort.direction} onClick={() => branchSort.toggleSort('medianStayDays')} align="right" />
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {branchSort.sorted.map((b) => (
                          <tr
                            key={b.branchCode}
                            onClick={() => setSelectedBranchCode(selectedBranchCode === b.branchCode ? null : b.branchCode)}
                            className={`cursor-pointer transition ${
                              selectedBranchCode === b.branchCode ? 'bg-blue-500/15' : 'hover:bg-[var(--table-row-hover)]'
                            }`}
                          >
                            <td className="py-2 font-medium">{b.branchName}</td>
                            <td className="py-2 text-right font-mono">{formatNumber(b.hospitalizations)}</td>
                            <td className="py-2 text-right font-mono text-[var(--text-secondary)]">{formatPercent(b.percentage)}</td>
                            <td className="py-2 text-right font-mono text-[var(--text-secondary)]">{b.medianStayDays} dni</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {breakdownModal === 'hospital' && (
                  <div className="space-y-3.5">
                    {[...detail.byHospitalType]
                      .sort((a, b) => b.hospitalizations - a.hospitalizations)
                      .map((h) => (
                        <div key={h.typeName} className="rounded-xl border border-white/10 bg-white/5 p-4">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium capitalize">{h.typeName}</span>
                            <span className="font-mono font-semibold text-blue-400">{formatPercent(h.percentage)}</span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-blue-500" style={{ width: `${h.percentage}%` }} />
                          </div>
                          <div className="mt-2.5 flex justify-between text-xs text-[var(--text-secondary)]">
                            <span>Hospitalizacje: <strong className="font-mono text-[var(--text-primary)]">{formatNumber(h.hospitalizations)}</strong></span>
                            <span>Mediana: <strong className="font-mono">{h.medianStayDays} dni</strong></span>
                            <span>Śr. wartość: <strong className="font-mono">{formatCurrency(h.avgValue, 0)}</strong></span>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {breakdownModal === 'compare' && (
                  <div className="space-y-6">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                        Wybierz drugie świadczenie do porównania:
                      </label>
                      <select
                        value={compareTarget?.code || ''}
                        onChange={(e) => {
                          const found = CURATED_BENEFITS.find((b) => b.code === e.target.value);
                          if (found) setCompareTarget(found);
                        }}
                        className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                      >
                        {CURATED_BENEFITS.filter((b) => b.code !== detail.code).map((b) => (
                          <option key={b.code} value={b.code}>
                            [{b.catalog.toUpperCase()}] {b.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {compareLoading || !compareDetail ? (
                      <div className="py-12 text-center text-xs text-[var(--text-muted)]">Wczytywanie porównania...</div>
                    ) : (
                      <>
                        <div className="overflow-x-auto rounded-2xl border border-white/10">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-white/10 bg-white/[0.03] text-[var(--text-muted)]">
                                <th className="p-3">Wskaźnik ({detail.selectedYear})</th>
                                <th className="p-3 text-right text-blue-400">A: {detail.name.slice(0, 22)}</th>
                                <th className="p-3 text-right text-amber-400">B: {compareDetail.name.slice(0, 22)}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 font-mono">
                              <tr>
                                <td className="p-3 font-sans text-[var(--text-secondary)]">Liczba pacjentów</td>
                                <td className="p-3 text-right font-semibold">{formatNumber(detail.general.numberOfPatients)}</td>
                                <td className="p-3 text-right font-semibold">{formatNumber(compareDetail.general.numberOfPatients)}</td>
                              </tr>
                              <tr>
                                <td className="p-3 font-sans text-[var(--text-secondary)]">Liczba hospitalizacji</td>
                                <td className="p-3 text-right">{formatNumber(detail.general.numberOfHospitalizations)}</td>
                                <td className="p-3 text-right">{formatNumber(compareDetail.general.numberOfHospitalizations)}</td>
                              </tr>
                              <tr>
                                <td className="p-3 font-sans text-[var(--text-secondary)]">Mediana czasu pobytu</td>
                                <td className="p-3 text-right">{detail.general.medianStayDays} dni</td>
                                <td className="p-3 text-right">{compareDetail.general.medianStayDays} dni</td>
                              </tr>
                              <tr>
                                <td className="p-3 font-sans text-[var(--text-secondary)]">Średnia wartość grupy</td>
                                <td className="p-3 text-right">{formatCurrency(detail.general.avgGroupValue, 0)}</td>
                                <td className="p-3 text-right">{formatCurrency(compareDetail.general.avgGroupValue, 0)}</td>
                              </tr>
                              <tr>
                                <td className="p-3 font-sans text-[var(--text-secondary)]">Wsp. rehospitalizacji</td>
                                <td className="p-3 text-right">{detail.general.rehospitalizationRatio.toFixed(2).replace('.', ',')}</td>
                                <td className="p-3 text-right">{compareDetail.general.rehospitalizationRatio.toFixed(2).replace('.', ',')}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        <div className="glass-panel rounded-2xl p-4">
                          <h4 className="mb-3 text-xs font-semibold text-[var(--text-secondary)]">
                            Porównanie liczby hospitalizacji w czasie
                          </h4>
                          <div className="h-56 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart
                                data={detail.crossSectional.map((pt) => {
                                  const matchB = compareDetail.crossSectional.find((x) => x.year === pt.year);
                                  return {
                                    year: String(pt.year),
                                    A: pt.numberOfHospitalizations,
                                    B: matchB?.numberOfHospitalizations ?? null,
                                  };
                                })}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                                <XAxis dataKey="year" tick={{ fill: '#8b99b0', fontSize: 10 }} />
                                <YAxis tick={{ fill: '#8b99b0', fontSize: 10 }} />
                                <Tooltip content={<GlassTooltip />} />
                                <Legend wrapperStyle={{ fontSize: 11 }} />
                                <Line type="monotone" dataKey="A" name={detail.name.slice(0, 26)} stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} />
                                <Line type="monotone" dataKey="B" name={compareDetail.name.slice(0, 26)} stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </>
                    )}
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
