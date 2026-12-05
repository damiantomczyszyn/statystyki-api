import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  FileSpreadsheet,
  Filter,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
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
import { DeltaBadge, InsightStrip } from '../components/InsightStrip';
import { SortTh, useSortableData } from '../components/TableControls';
import { showToast } from '../components/Toast';
import { MedicinesTabs } from './MedicinesShell';
import { AGE_GROUPS, GENDERS, VOIVODESHIPS } from '../data/mockDatasets';
import { fetchPharmacyDashboard } from '../services/nfzApi';
import type { PharmacyDashboardData, PharmacyFilters, RouteView } from '../types/nfz';
import {
  exportToCsv,
  exportToJson,
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatNumber,
} from '../utils/formatters';

interface PharmacyPageProps {
  onNavigate: (r: RouteView) => void;
  initialQuery?: string;
}

type PharmacyTab = 'list' | 'trends' | 'atc' | 'top10';

const DEFAULT_FILTERS: PharmacyFilters = {
  province: '',
  dateFrom: '2024-01',
  dateTo: '2024-12',
  medicineProduct: '',
  aggregationType: '14',
  activeSubstance: '',
  atc: '',
  ageGroup: '',
  announcement: '',
  gender: '',
  privileges: '',
};

export const PharmacyPage: React.FC<PharmacyPageProps> = ({ onNavigate, initialQuery }) => {
  const [filters, setFilters] = useState<PharmacyFilters>({
    ...DEFAULT_FILTERS,
    medicineProduct: initialQuery || '',
  });
  const [appliedFilters, setAppliedFilters] = useState<PharmacyFilters>({
    ...DEFAULT_FILTERS,
    medicineProduct: initialQuery || '',
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PharmacyDashboardData | null>(null);
  const [meta, setMeta] = useState<{ source: 'live' | 'fallback'; latencyMs: number; apiUrl: string }>({
    source: 'fallback',
    latencyMs: 1,
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-ra/',
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<PharmacyTab>('list');
  const [trendMode, setTrendMode] = useState<'monthly' | 'yearly'>('monthly');
  const [monthWindow, setMonthWindow] = useState<'all' | 'h1' | 'h2'>('all');
  const [topMode, setTopMode] = useState<'value' | 'quantity'>('value');

  useEffect(() => {
    if (initialQuery !== undefined) {
      const next = { ...DEFAULT_FILTERS, medicineProduct: initialQuery };
      setFilters(next);
      setAppliedFilters(next);
      setPage(1);
    }
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPharmacyDashboard(appliedFilters, page).then((res) => {
      if (!active) return;
      setData(res.data);
      setMeta({ source: res.source, latencyMs: res.latencyMs, apiUrl: res.apiUrl });
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [appliedFilters, page]);

  // Sortable provisions table (default: highest refund first)
  const provSort = useSortableData(
    data?.provisions || [],
    { key: 'refund', direction: 'desc' },
    {
      medicineProduct: (p) => p.medicineProduct,
      code: (p) => p.code,
      quantity: (p) => p.quantity,
      refund: (p) => p.refund,
      donation: (p) => p.donation,
      patientContribution: (p) => p.patientContribution,
      value: (p) => p.value,
    },
  );

  // Sortable ATC table (default: highest refund first)
  const atcSort = useSortableData(
    data?.atcBreakdown || [],
    { key: 'refund', direction: 'desc' },
    {
      code: (a) => a.code,
      name: (a) => a.name,
      quantity: (a) => a.quantity,
      refund: (a) => a.refund,
      donation: (a) => a.donation,
      value: (a) => a.value,
    },
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const drillDownProduct = (name: string) => {
    const next = { ...filters, medicineProduct: name };
    setFilters(next);
    setAppliedFilters(next);
    setPage(1);
    setActiveTab('list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleMonthly =
    data?.monthly.filter((_, idx) => {
      if (monthWindow === 'h1') return idx < 6;
      if (monthWindow === 'h2') return idx >= 6;
      return true;
    }) || [];

  const activeTopList = topMode === 'value' ? data?.topByValue || [] : data?.topByQuantity || [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-medium text-blue-400">Statystyka Leki</span>
            <DataSourceBadge {...meta} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold sm:text-3xl">Refundacja apteczna</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Zestawienie zrefundowanych produktów leczniczych, dopłat, dotacji i grup ATC.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!data) return;
              exportToCsv(
                'statystyki-refundacja-apteczna',
                ['Produkt leczniczy', 'Substancja czynna', 'EAN/GTIN', 'Dawka', 'Opakowanie', 'Liczba opakowań', 'Kwota refundacji [zł]', 'Dotacja [zł]', 'Dopłata pacjenta [zł]', 'Wartość leku [zł]'],
                provSort.sorted.map((p) => [p.medicineProduct, p.internationalName, p.code, p.dose, p.pack, p.quantity, p.refund, p.donation, p.patientContribution, p.value]),
              );
              showToast('Wyeksportowano refundację apteczną do CSV');
            }}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> CSV
          </button>
          <button
            type="button"
            onClick={() => {
              if (!data) return;
              exportToJson('statystyki-refundacja-apteczna', data);
              showToast('Wyeksportowano dane do JSON');
            }}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <Download className="h-3.5 w-3.5 text-blue-400" /> JSON
          </button>
        </div>
      </div>

      <MedicinesTabs active="pharmacy" onChange={onNavigate} />

      {/* Calm Filter Form */}
      <GlassCard className="p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Województwo</label>
              <select
                value={filters.province}
                onChange={(e) => setFilters({ ...filters, province: e.target.value })}
                className="glass-input w-full rounded-xl px-3 py-2 text-xs"
              >
                {VOIVODESHIPS.map((v) => (
                  <option key={v.code} value={v.apiValue}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Okres od</label>
              <input
                type="month"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                className="glass-input w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Okres do</label>
              <input
                type="month"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                className="glass-input w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Produkt lub EAN / GTIN</label>
              <input
                value={filters.medicineProduct}
                onChange={(e) => setFilters({ ...filters, medicineProduct: e.target.value })}
                placeholder="np. Jardiance, Ozempic..."
                className="glass-input w-full rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Kodowanie opakowań</label>
              <select
                value={filters.aggregationType}
                onChange={(e) => setFilters({ ...filters, aggregationType: e.target.value as '14' | '13' | '0' })}
                className="glass-input w-full rounded-xl px-3 py-2 text-xs"
              >
                <option value="14">14 znakowych (GTIN)</option>
                <option value="13">13 znakowych (EAN)</option>
                <option value="0">przekazanych przez apteki</option>
              </select>
            </div>
          </div>

          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 gap-3.5 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Substancja czynna</label>
                    <input
                      value={filters.activeSubstance}
                      onChange={(e) => setFilters({ ...filters, activeSubstance: e.target.value })}
                      placeholder="np. Empagliflozinum..."
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Grupa ATC</label>
                    <input
                      value={filters.atc}
                      onChange={(e) => setFilters({ ...filters, atc: e.target.value })}
                      placeholder="np. C, A10, B01..."
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Grupa wiekowa</label>
                    <select
                      value={filters.ageGroup}
                      onChange={(e) => setFilters({ ...filters, ageGroup: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {AGE_GROUPS.map((a) => (
                        <option key={a.value} value={a.value}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Obwieszczenie refundacyjne</label>
                    <select
                      value={filters.announcement}
                      onChange={(e) => setFilters({ ...filters, announcement: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="">— wszystkie —</option>
                      <option value="1">zawarte w obwieszczeniu</option>
                      <option value="0">niezawarte w obwieszczeniu</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Płeć</label>
                    <select
                      value={filters.gender}
                      onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {GENDERS.map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Uprawnienia dodatkowe</label>
                    <select
                      value={filters.privileges}
                      onChange={(e) => setFilters({ ...filters, privileges: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="">— wszystkie —</option>
                      <option value="1">uprawnienie 75+ / bezpłatne leki</option>
                      <option value="0">spoza 75+</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:underline"
            >
              <Filter className="h-3.5 w-3.5" />
              {showAdvanced ? 'Ukryj dodatkowe filtry' : 'Więcej filtrów (ATC, płeć, wiek, 75+)'}
              {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Wyczyść
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-500"
              >
                <Search className="h-3.5 w-3.5" /> Szukaj
              </button>
            </div>
          </div>
        </form>
      </GlassCard>

      {loading && (
        <div className="glass-panel flex items-center justify-center gap-2.5 rounded-2xl py-16 text-sm text-[var(--text-secondary)]">
          <Sparkles className="h-4 w-4 animate-spin text-blue-400" /> Wczytywanie danych refundacji aptecznej...
        </div>
      )}

      {!loading && data && (
        <div className="space-y-6">
          {/* Unified 4-Number Summary Strip with YoY Delta */}
          {(() => {
            const yrLast = data.yearly[data.yearly.length - 1];
            const yrPrev = data.yearly[data.yearly.length - 2];
            const yoyRefund = yrLast && yrPrev && yrPrev.refund > 0 ? ((yrLast.refund - yrPrev.refund) / yrPrev.refund) * 100 : 0;
            const copayShare = data.sums.value > 0 ? (data.sums.patientContribution / data.sums.value) * 100 : 0;
            const donationShare = data.sums.refund > 0 ? (data.sums.donation / data.sums.refund) * 100 : 0;
            const leader = data.topByValue[0] || data.provisions[0];
            return (
              <>
                <GlassCard className="grid grid-cols-2 divide-y divide-white/10 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span>Kwota refundacji</span>
                      <DeltaBadge percent={yoyRefund} />
                    </div>
                    <div className="mt-1.5 font-display text-2xl font-semibold">
                      <AnimatedCounter value={data.sums.refund} formatter={formatCompactCurrency} />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[var(--text-muted)]">Dotacje w refundacji</div>
                    <div className="mt-1.5 font-display text-2xl font-semibold">
                      <AnimatedCounter value={data.sums.donation} formatter={formatCompactCurrency} />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[var(--text-muted)]">Dopłata pacjentów</div>
                    <div className="mt-1.5 font-display text-2xl font-semibold">
                      <AnimatedCounter value={data.sums.patientContribution} formatter={formatCompactCurrency} />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[var(--text-muted)]">Liczba opakowań</div>
                    <div className="mt-1.5 font-display text-2xl font-semibold">
                      <AnimatedCounter value={data.sums.quantity} formatter={formatCompactNumber} />
                    </div>
                  </div>
                </GlassCard>

                <InsightStrip
                  text={`W wybranym okresie pacjenci dopłacają średnio ${copayShare.toFixed(1).replace('.', ',')}% wartości leków, a dotacje (m.in. 75+) stanowią ${donationShare.toFixed(1).replace('.', ',')}% kwoty refundacji.${leader ? ` Największy udział wartościowy ma ${leader.medicineProduct} (${formatCompactCurrency(leader.refund)}).` : ''}`}
                />
              </>
            );
          })()}

          {/* Focused Section Switcher (1 Clear Analytical View at a Time) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'list', label: `Lista leków (${formatNumber(data.totalCount)})` },
                  { id: 'trends', label: 'Trendy (miesiące i lata)' },
                  { id: 'atc', label: `Grupy ATC (${data.atcBreakdown.length})` },
                  { id: 'top10', label: 'Rankingi TOP 10' },
                ] as { id: PharmacyTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                    activeTab === t.id
                      ? 'bg-blue-600 text-white'
                      : 'border border-white/10 bg-white/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {appliedFilters.medicineProduct && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/25"
              >
                Filtr: „{appliedFilters.medicineProduct}” ×
              </button>
            )}
          </div>

          {/* TAB 1: SORTABLE MEDICINES TABLE */}
          {activeTab === 'list' && (
            <GlassCard className="p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold">Zestawienie zrefundowanych produktów leczniczych</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Domyślnie posortowane malejąco wg kwoty refundacji · Kliknij nagłówek kolumny, aby zmienić sortowanie, lub nazwę leku, aby go odfiltrować
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10">
                      <SortTh label="Produkt leczniczy" active={provSort.sort.key === 'medicineProduct'} direction={provSort.sort.direction} onClick={() => provSort.toggleSort('medicineProduct')} className="pr-3" />
                      <SortTh label="EAN / GTIN" active={provSort.sort.key === 'code'} direction={provSort.sort.direction} onClick={() => provSort.toggleSort('code')} className="px-2" />
                      <SortTh label="Opakowania" active={provSort.sort.key === 'quantity'} direction={provSort.sort.direction} onClick={() => provSort.toggleSort('quantity')} align="right" className="px-2" />
                      <SortTh label="Refundacja [zł]" active={provSort.sort.key === 'refund'} direction={provSort.sort.direction} onClick={() => provSort.toggleSort('refund')} align="right" className="px-2" />
                      <SortTh label="Dotacja [zł]" active={provSort.sort.key === 'donation'} direction={provSort.sort.direction} onClick={() => provSort.toggleSort('donation')} align="right" className="px-2" />
                      <SortTh label="Dopłata pacj. [zł]" active={provSort.sort.key === 'patientContribution'} direction={provSort.sort.direction} onClick={() => provSort.toggleSort('patientContribution')} align="right" className="px-2" />
                      <SortTh label="Wartość [zł]" active={provSort.sort.key === 'value'} direction={provSort.sort.direction} onClick={() => provSort.toggleSort('value')} align="right" className="pl-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(() => {
                      const maxRef = Math.max(1, ...provSort.sorted.map((x) => x.refund));
                      return provSort.sorted.map((p, idx) => (
                        <tr key={`${p.code}-${idx}`} className="transition hover:bg-[var(--table-row-hover)]">
                          <td className="py-3 pr-3">
                            <button
                              type="button"
                              onClick={() => drillDownProduct(p.medicineProduct)}
                              className="text-left font-medium text-blue-400 hover:underline"
                            >
                              {p.medicineProduct}
                            </button>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {p.internationalName} · {p.dose} · {p.pack}
                            </div>
                          </td>
                          <td className="py-3 px-2 font-mono text-[11px] text-[var(--text-muted)]">{p.code}</td>
                          <td className="py-3 px-2 text-right font-mono">{formatNumber(Math.round(p.quantity))}</td>
                          <td className="py-3 px-2 text-right font-mono font-semibold">
                            <div>{formatCurrency(p.refund)}</div>
                            <div className="ml-auto mt-1 h-1 w-20 overflow-hidden rounded-full bg-white/10">
                              <div className="h-full rounded-full bg-blue-500/80" style={{ width: `${Math.max(4, (p.refund / maxRef) * 100)}%` }} />
                            </div>
                          </td>
                          <td className="py-3 px-2 text-right font-mono text-[var(--text-secondary)]">{formatCurrency(p.donation)}</td>
                          <td className="py-3 px-2 text-right font-mono text-[var(--text-secondary)]">{formatCurrency(p.patientContribution)}</td>
                          <td className="py-3 pl-2 text-right font-mono">{formatCurrency(p.value)}</td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-white/15 bg-white/[0.03] font-mono text-xs font-semibold">
                      <td colSpan={2} className="py-3 pl-2 font-sans text-[var(--text-secondary)]">
                        Suma całkowita (wszystkie pozycje):
                      </td>
                      <td className="py-3 px-2 text-right">{formatNumber(Math.round(data.sums.quantity))}</td>
                      <td className="py-3 px-2 text-right">{formatCurrency(data.sums.refund)}</td>
                      <td className="py-3 px-2 text-right">{formatCurrency(data.sums.donation)}</td>
                      <td className="py-3 px-2 text-right">{formatCurrency(data.sums.patientContribution)}</td>
                      <td className="py-3 pl-2 text-right">{formatCurrency(data.sums.value)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Strona {page}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40 hover:border-white/25"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Poprzednia
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 hover:border-white/25"
                  >
                    Następna <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          )}

          {/* TAB 2: CHRONOLOGICAL TRENDS (1 SPACIOUS CHART AT A TIME) */}
          {activeTab === 'trends' && (
            <GlassCard className="p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold">
                    {trendMode === 'monthly' ? 'Refundacja i dotacje w ujęciu miesięcznym' : 'Refundacja i dotacje w ujęciu rocznym'}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">Kolejność chronologiczna od najstarszego do najnowszego okresu</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-xl bg-white/5 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setTrendMode('monthly')}
                      className={`rounded-lg px-3 py-1.5 font-medium ${trendMode === 'monthly' ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'}`}
                    >
                      Miesięcznie
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrendMode('yearly')}
                      className={`rounded-lg px-3 py-1.5 font-medium ${trendMode === 'yearly' ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'}`}
                    >
                      Rocznie
                    </button>
                  </div>
                  {trendMode === 'monthly' && (
                    <div className="flex rounded-xl bg-white/5 p-0.5 text-xs">
                      {(
                        [
                          { id: 'all', label: 'Cały rok' },
                          { id: 'h1', label: 'I półr.' },
                          { id: 'h2', label: 'II półr.' },
                        ] as const
                      ).map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setMonthWindow(w.id)}
                          className={`rounded-lg px-2.5 py-1.5 font-medium ${monthWindow === w.id ? 'bg-white/15 text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trendMode === 'monthly' ? visibleMonthly : data.yearly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis dataKey="label" tick={{ fill: '#8b99b0', fontSize: 11 }} />
                    <YAxis
                      yAxisId="left"
                      tickFormatter={(v) => (trendMode === 'monthly' ? `${Math.round(v / 1e6)}M` : `${(v / 1e9).toFixed(1)}G`)}
                      tick={{ fill: '#8b99b0', fontSize: 11 }}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tickFormatter={(v) => (trendMode === 'monthly' ? `${Math.round(v / 1e6)}M` : `${(v / 1e9).toFixed(1)}G`)}
                      tick={{ fill: '#f59e0b', fontSize: 11 }}
                    />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund', 'donation']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji [zł]" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="donation" name="Kwota dotacji [zł]" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3.5 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          )}

          {/* TAB 3: SORTABLE ATC GROUPS */}
          {activeTab === 'atc' && (
            <GlassCard className="p-6">
              <h2 className="mb-4 font-display text-base font-semibold">Zestawienie wg grup ATC</h2>
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="h-64 lg:col-span-5">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={atcSort.sorted.slice(0, 8)} layout="vertical" margin={{ left: 6 }}>
                      <XAxis type="number" tickFormatter={(v) => `${(v / 1e9).toFixed(1)}G`} tick={{ fill: '#8b99b0', fontSize: 10 }} />
                      <YAxis type="category" dataKey="code" tick={{ fill: '#60a5fa', fontSize: 12, fontWeight: 600 }} width={28} />
                      <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                      <Bar dataKey="refund" name="Kwota refundacji [zł]" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="overflow-x-auto lg:col-span-7">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10">
                        <SortTh label="ATC" active={atcSort.sort.key === 'code'} direction={atcSort.sort.direction} onClick={() => atcSort.toggleSort('code')} className="pr-2" />
                        <SortTh label="Nazwa grupy ATC" active={atcSort.sort.key === 'name'} direction={atcSort.sort.direction} onClick={() => atcSort.toggleSort('name')} className="px-2" />
                        <SortTh label="Opakowania" active={atcSort.sort.key === 'quantity'} direction={atcSort.sort.direction} onClick={() => atcSort.toggleSort('quantity')} align="right" className="px-2" />
                        <SortTh label="Refundacja" active={atcSort.sort.key === 'refund'} direction={atcSort.sort.direction} onClick={() => atcSort.toggleSort('refund')} align="right" className="pl-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {atcSort.sorted.map((a) => (
                        <tr key={a.code} className="hover:bg-[var(--table-row-hover)]">
                          <td className="py-2.5 pr-2 font-mono font-semibold text-blue-400">{a.code}</td>
                          <td className="py-2.5 px-2 font-medium">{a.name}</td>
                          <td className="py-2.5 px-2 text-right font-mono text-[var(--text-secondary)]">{formatCompactNumber(a.quantity)}</td>
                          <td className="py-2.5 pl-2 text-right font-mono font-medium">{formatCompactCurrency(a.refund)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </GlassCard>
          )}

          {/* TAB 4: CLEAN TOP 10 RANKING */}
          {activeTab === 'top10' && (
            <GlassCard className="p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold">
                    {topMode === 'value' ? 'TOP 10 produktów wg najwyższej kwoty refundacji' : 'TOP 10 produktów wg największej liczby opakowań'}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">Uporządkowane od pozycji nr 1 malejąco · Kliknij pozycję, aby otworzyć szczegóły leku</p>
                </div>
                <div className="flex rounded-xl bg-white/5 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setTopMode('value')}
                    className={`rounded-lg px-3 py-1.5 font-medium ${topMode === 'value' ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'}`}
                  >
                    Wg kwoty refundacji
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopMode('quantity')}
                    className={`rounded-lg px-3 py-1.5 font-medium ${topMode === 'quantity' ? 'bg-blue-600 text-white' : 'text-[var(--text-secondary)]'}`}
                  >
                    Wg liczby opakowań
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {activeTopList.slice(0, 10).map((item, idx) => {
                  const maxMetric =
                    topMode === 'value' ? activeTopList[0]?.refund || 1 : activeTopList[0]?.quantity || 1;
                  const metric = topMode === 'value' ? item.refund : item.quantity;
                  return (
                    <button
                      key={`${item.code}-${idx}`}
                      type="button"
                      onClick={() => drillDownProduct(item.medicineProduct)}
                      className="block w-full rounded-xl border border-white/5 bg-white/[0.03] p-3.5 text-left transition hover:border-blue-400/35"
                    >
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-medium">
                          <span className="mr-2.5 inline-block w-6 font-mono text-[var(--text-muted)]">#{idx + 1}</span>
                          {item.medicineProduct}{' '}
                          <span className="font-normal text-[var(--text-muted)]">({item.internationalName} · {item.code})</span>
                        </span>
                        <span className="shrink-0 font-mono font-semibold">
                          {topMode === 'value'
                            ? formatCompactCurrency(item.refund)
                            : `${formatNumber(Math.round(item.quantity))} op.`}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${(metric / maxMetric) * 100}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
};
