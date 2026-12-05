import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  Bar,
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
import { DataSourceBadge, GlassTooltip, NestedSemiDonutChart } from '../components/ChartsShared';
import { DeltaBadge, InsightStrip } from '../components/InsightStrip';
import { SortTh, useSortableData } from '../components/TableControls';
import { showToast } from '../components/Toast';
import { MedicinesTabs } from './MedicinesShell';
import { AGE_GROUPS, GENDERS, VOIVODESHIPS } from '../data/mockDatasets';
import { fetchDrugProgramDetail, fetchDrugProgramsDashboard } from '../services/nfzApi';
import type {
  DrugProgramDetailData,
  DrugProgramFilters,
  DrugProgramRow,
  DrugProgramsDashboardData,
  RouteView,
} from '../types/nfz';
import { exportToCsv, exportToJson, formatCompactCurrency, formatCurrency, formatNumber } from '../utils/formatters';

interface DrugProgramsPageProps {
  onNavigate: (r: RouteView) => void;
  initialQuery?: string;
}

type ProgramsTab = 'programs' | 'substances' | 'trends';

const DEFAULT_FILTERS: DrugProgramFilters = {
  province: '',
  dateFrom: '2024-01',
  dateTo: '2024-12',
  drugProgram: '',
  activeSubstance: '',
  ageGroup: '',
  gender: '',
};

export const DrugProgramsPage: React.FC<DrugProgramsPageProps> = ({ onNavigate, initialQuery }) => {
  const [filters, setFilters] = useState<DrugProgramFilters>({
    ...DEFAULT_FILTERS,
    drugProgram: initialQuery || '',
  });
  const [applied, setApplied] = useState<DrugProgramFilters>({
    ...DEFAULT_FILTERS,
    drugProgram: initialQuery || '',
  });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<DrugProgramsDashboardData | null>(null);
  const [meta, setMeta] = useState<{ source: 'live' | 'fallback'; latencyMs: number; apiUrl: string }>({
    source: 'fallback',
    latencyMs: 1,
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-pl/',
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProgramsTab>('programs');
  const [trendMode, setTrendMode] = useState<'monthly' | 'yearly'>('monthly');

  const [detailData, setDetailData] = useState<DrugProgramDetailData | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (initialQuery !== undefined) {
      const next = { ...DEFAULT_FILTERS, drugProgram: initialQuery };
      setFilters(next);
      setApplied(next);
      setPage(1);
    }
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchDrugProgramsDashboard(applied, page).then((res) => {
      if (!active) return;
      setData(res.data);
      setMeta({ source: res.source, latencyMs: res.latencyMs, apiUrl: res.apiUrl });
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [applied, page]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailData(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const progSort = useSortableData(
    data?.programs || [],
    { key: 'refund', direction: 'desc' },
    {
      mzCode: (p) => p.mzCode || p.programCode,
      programName: (p) => p.programName,
      patients: (p) => p.patients,
      refund: (p) => p.refund,
    },
  );

  const subSort = useSortableData(
    data?.substances || [],
    { key: 'refund', direction: 'desc' },
    {
      substanceName: (s) => s.substanceName,
      substanceCode: (s) => s.substanceCode,
      patients: (s) => s.patients,
      refund: (s) => s.refund,
    },
  );

  const openDetails = async (program: DrugProgramRow) => {
    setDetailLoading(true);
    setDetailData({ program, substances: [], byGender: [], byAge: [] });
    const res = await fetchDrugProgramDetail(program, applied);
    setDetailData(res.data);
    setDetailLoading(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-medium text-blue-400">Statystyka Leki</span>
            <DataSourceBadge {...meta} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold sm:text-3xl">Programy lekowe</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Koszty leków i liczba pacjentów w katalogu programów lekowych, z podziałem na substancje czynne i demografię.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!data) return;
              exportToCsv(
                'statystyki-programy-lekowe',
                ['Kod MZ', 'Kod programu', 'Nazwa programu lekowego', 'Liczba pacjentów', 'Kwota refundacji [zł]'],
                progSort.sorted.map((p) => [p.mzCode, p.programCode, p.programName, p.patients, p.refund]),
              );
              showToast('Wyeksportowano programy lekowe do CSV');
            }}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> CSV
          </button>
          <button
            type="button"
            onClick={() => {
              if (!data) return;
              exportToJson('statystyki-programy-lekowe', data);
              showToast('Wyeksportowano dane do JSON');
            }}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <Download className="h-3.5 w-3.5 text-blue-400" /> JSON
          </button>
        </div>
      </div>

      <MedicinesTabs active="programs" onChange={onNavigate} />

      <GlassCard className="p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setApplied({ ...filters });
          }}
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
        >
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
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Program lekowy</label>
            <input
              value={filters.drugProgram}
              onChange={(e) => setFilters({ ...filters, drugProgram: e.target.value })}
              placeholder="np. B.06, B.09, rak piersi..."
              className="glass-input w-full rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Substancja czynna</label>
            <input
              value={filters.activeSubstance}
              onChange={(e) => setFilters({ ...filters, activeSubstance: e.target.value })}
              placeholder="np. Pembrolizumabum..."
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
          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => {
                setFilters(DEFAULT_FILTERS);
                setApplied(DEFAULT_FILTERS);
                setPage(1);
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
      </GlassCard>

      {loading && (
        <div className="glass-panel flex items-center justify-center gap-2.5 rounded-2xl py-16 text-sm text-[var(--text-secondary)]">
          <Sparkles className="h-4 w-4 animate-spin text-blue-400" /> Wczytywanie programów lekowych...
        </div>
      )}

      {!loading && data && (
        <div className="space-y-6">
          {(() => {
            const yrLast = data.yearly[data.yearly.length - 1];
            const yrPrev = data.yearly[data.yearly.length - 2];
            const yoy = yrLast && yrPrev && yrPrev.refund > 0 ? ((yrLast.refund - yrPrev.refund) / yrPrev.refund) * 100 : 0;
            const top = data.programs[0];
            return (
              <>
                <GlassCard className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span>Suma kwoty refundacji</span>
                      <DeltaBadge percent={yoy} />
                    </div>
                    <div className="mt-1.5 font-display text-2xl font-semibold">
                      <AnimatedCounter value={data.totalRefund} formatter={formatCompactCurrency} />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[var(--text-muted)]">Programy w zestawie</div>
                    <div className="mt-1.5 font-display text-2xl font-semibold">
                      <AnimatedCounter value={data.totalPrograms} />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[var(--text-muted)]">Najwyższy koszt (TOP 1)</div>
                    <div className="mt-1.5 truncate font-display text-lg font-semibold">
                      {top?.mzCode || '—'} · {formatCompactCurrency(top?.refund || 0)}
                    </div>
                  </div>
                </GlassCard>
                {top && (
                  <InsightStrip
                    text={`Liderem finansowania jest program ${top.mzCode || top.programCode} (${formatCompactCurrency(top.refund)}, ${formatNumber(top.patients)} pacjentów). Dynamika roczna wydatków w całym segmencie wynosi ${yoy >= 0 ? '+' : ''}${yoy.toFixed(1).replace('.', ',')}% r/r.`}
                  />
                )}
              </>
            );
          })()}

          {/* Clean 3-Tab Switcher */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'programs', label: `Programy lekowe (${data.programs.length})` },
                { id: 'substances', label: `Substancje czynne (${data.substances.length})` },
                { id: 'trends', label: 'Trendy czasowe' },
              ] as { id: ProgramsTab; label: string }[]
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

          {activeTab === 'programs' && (
            <GlassCard className="p-6">
              <div className="mb-4">
                <h2 className="font-display text-base font-semibold">Koszty leków w podziale na programy lekowe</h2>
                <p className="text-xs text-[var(--text-muted)]">Posortowane malejąco wg refundacji · Kliknij nagłówek, aby posortować, lub „Szczegóły” po prawej</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10">
                      <SortTh label="Kod MZ" active={progSort.sort.key === 'mzCode'} direction={progSort.sort.direction} onClick={() => progSort.toggleSort('mzCode')} className="pr-3" />
                      <SortTh label="Nazwa programu lekowego" active={progSort.sort.key === 'programName'} direction={progSort.sort.direction} onClick={() => progSort.toggleSort('programName')} className="px-2" />
                      <SortTh label="Pacjenci" active={progSort.sort.key === 'patients'} direction={progSort.sort.direction} onClick={() => progSort.toggleSort('patients')} align="right" className="px-2" />
                      <SortTh label="Refundacja [zł]" active={progSort.sort.key === 'refund'} direction={progSort.sort.direction} onClick={() => progSort.toggleSort('refund')} align="right" className="px-2" />
                      <th className="py-3 pl-2 text-right text-[11px] font-semibold text-[var(--text-muted)]">Szczegóły</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(() => {
                      const maxRef = Math.max(1, ...progSort.sorted.map((x) => x.refund));
                      return progSort.sorted.map((p) => (
                        <tr key={p.programCode} className="transition hover:bg-[var(--table-row-hover)]">
                          <td className="py-3 pr-3 font-mono font-semibold text-blue-400">{p.mzCode || p.programCode}</td>
                          <td className="py-3 px-2 font-medium">
                            <div>{p.programName}</div>
                            <div className="font-mono text-[10px] text-[var(--text-muted)]">{p.programCode}</div>
                          </td>
                          <td className="py-3 px-2 text-right font-mono">{formatNumber(p.patients)}</td>
                          <td className="py-3 px-2 text-right font-mono font-semibold">
                            <div>{formatCurrency(p.refund)}</div>
                            <div className="ml-auto mt-1 h-1 w-20 overflow-hidden rounded-full bg-white/10">
                              <div className="h-full rounded-full bg-blue-500/80" style={{ width: `${Math.max(4, (p.refund / maxRef) * 100)}%` }} />
                            </div>
                          </td>
                          <td className="py-3 pl-2 text-right">
                            <button
                              type="button"
                              onClick={() => openDetails(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium transition hover:border-blue-400/40 hover:text-blue-400"
                            >
                              <Eye className="h-3.5 w-3.5" /> wyświetl
                            </button>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-white/15 bg-white/[0.03] text-xs font-semibold">
                      <td colSpan={3} className="py-3 pl-2 text-[var(--text-secondary)]">Suma całkowita refundacji:</td>
                      <td colSpan={2} className="py-3 pr-2 text-right font-mono">{formatCurrency(data.totalRefund)}</td>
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
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Poprzednia
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5"
                  >
                    Następna <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          )}

          {activeTab === 'substances' && (
            <GlassCard className="p-6">
              <h2 className="mb-4 font-display text-base font-semibold">Koszty w podziale na substancje czynne</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10">
                      <SortTh label="Substancja czynna" active={subSort.sort.key === 'substanceName'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('substanceName')} className="pr-3" />
                      <SortTh label="Kod" active={subSort.sort.key === 'substanceCode'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('substanceCode')} className="px-2" />
                      <SortTh label="Pacjenci" active={subSort.sort.key === 'patients'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('patients')} align="right" className="px-2" />
                      <SortTh label="Refundacja [zł]" active={subSort.sort.key === 'refund'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('refund')} align="right" className="pl-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {subSort.sorted.map((s) => (
                      <tr key={s.substanceCode} className="hover:bg-[var(--table-row-hover)]">
                        <td className="py-2.5 pr-3 font-medium">{s.substanceName}</td>
                        <td className="py-2.5 px-2 font-mono text-[11px] text-[var(--text-muted)]">{s.substanceCode}</td>
                        <td className="py-2.5 px-2 text-right font-mono">{formatNumber(s.patients)}</td>
                        <td className="py-2.5 pl-2 text-right font-mono font-semibold">{formatCurrency(s.refund)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

          {activeTab === 'trends' && (
            <GlassCard className="p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold">
                    {trendMode === 'monthly' ? 'Refundacja i pacjenci — miesięcznie' : 'Refundacja i pacjenci — rocznie'}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">Kolejność chronologiczna</p>
                </div>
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
              </div>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trendMode === 'monthly' ? data.monthly : data.yearly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis dataKey="label" tick={{ fill: '#8b99b0', fontSize: 11 }} />
                    <YAxis
                      yAxisId="left"
                      tickFormatter={(v) => (trendMode === 'monthly' ? `${Math.round(v / 1e6)}M` : `${(v / 1e9).toFixed(1)}G`)}
                      tick={{ fill: '#8b99b0', fontSize: 11 }}
                    />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#f59e0b', fontSize: 11 }} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji [zł]" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="patients" name="Liczba pacjentów" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3.5 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* Slide-Over Detail Sheet */}
      {createPortal(
        <AnimatePresence>
          {detailData && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDetailData(null)}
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
                className="glass-panel-strong h-full w-full max-w-4xl overflow-y-auto p-6"
              >
                <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-mono font-semibold text-blue-400">
                        {detailData.program.mzCode || detailData.program.programCode}
                      </span>
                      <span>· {detailData.program.programCode}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold">{detailData.program.programName}</h3>
                  </div>
                  <button type="button" onClick={() => setDetailData(null)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Zamknij szczegóły">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {detailLoading ? (
                  <div className="flex items-center justify-center gap-2 py-20 text-sm text-[var(--text-secondary)]">
                    <Sparkles className="h-4 w-4 animate-spin text-blue-400" /> Ładowanie szczegółów programu...
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="glass-panel rounded-2xl p-5">
                      <h4 className="mb-3 text-sm font-semibold">Substancje czynne w programie (malejąco wg refundacji)</h4>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={detailData.substances.slice(0, 8)} margin={{ bottom: 16, left: 6, right: 6 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                            <XAxis
                              dataKey="substanceName"
                              interval={0}
                              tick={{ fill: '#8b99b0', fontSize: 10 }}
                              tickFormatter={(v) => {
                                const s = String(v);
                                return s.length > 12 ? `${s.slice(0, 11)}…` : s;
                              }}
                            />
                            <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#8b99b0', fontSize: 10 }} />
                            <YAxis yAxisId="right" orientation="right" tick={{ fill: '#f59e0b', fontSize: 10 }} />
                            <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                            <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji [zł]" fill="#3b82f6" radius={[5, 5, 0, 0]} />
                            <Line yAxisId="right" type="monotone" dataKey="patients" name="Liczba pacjentów" stroke="#f59e0b" strokeWidth={2.5} />
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-white/10 text-[var(--text-muted)]">
                              <th className="py-2">Substancja czynna</th>
                              <th className="py-2 text-right">Pacjenci</th>
                              <th className="py-2 text-right">Refundacja [zł]</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {detailData.substances.map((s) => (
                              <tr key={s.substanceCode}>
                                <td className="py-2 font-medium">{s.substanceName}</td>
                                <td className="py-2 text-right font-mono">{formatNumber(s.patients)}</td>
                                <td className="py-2 text-right font-mono font-medium">{formatCurrency(s.refund)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <NestedSemiDonutChart title="Podział wg płci pacjenta" rows={detailData.byGender} />
                      <NestedSemiDonutChart title="Podział wg grupy wiekowej" rows={detailData.byAge} />
                    </div>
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
