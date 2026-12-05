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
import { fetchChemotherapyDashboard, fetchChemotherapyDetail } from '../services/nfzApi';
import type {
  ChemotherapyDashboardData,
  ChemotherapyDetailData,
  ChemotherapyFilters,
  DrugSubstanceRow,
  RouteView,
} from '../types/nfz';
import { exportToCsv, exportToJson, formatCompactCurrency, formatCurrency, formatNumber } from '../utils/formatters';

interface ChemotherapyPageProps {
  onNavigate: (r: RouteView) => void;
  initialQuery?: string;
}

const DEFAULT_FILTERS: ChemotherapyFilters = {
  province: '',
  dateFrom: '2024-01',
  dateTo: '2024-12',
  activeSubstance: '',
  ageGroup: '',
  gender: '',
};

export const ChemotherapyPage: React.FC<ChemotherapyPageProps> = ({ onNavigate, initialQuery }) => {
  const [filters, setFilters] = useState<ChemotherapyFilters>({
    ...DEFAULT_FILTERS,
    activeSubstance: initialQuery || '',
  });
  const [applied, setApplied] = useState<ChemotherapyFilters>({
    ...DEFAULT_FILTERS,
    activeSubstance: initialQuery || '',
  });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ChemotherapyDashboardData | null>(null);
  const [meta, setMeta] = useState<{ source: 'live' | 'fallback'; latencyMs: number; apiUrl: string }>({
    source: 'fallback',
    latencyMs: 1,
    apiUrl: 'https://api.nfz.gov.pl/app-stat-api-ch/',
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'substances' | 'trends'>('substances');
  const [trendMode, setTrendMode] = useState<'monthly' | 'yearly'>('monthly');

  const [detailData, setDetailData] = useState<ChemotherapyDetailData | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (initialQuery !== undefined) {
      const next = { ...DEFAULT_FILTERS, activeSubstance: initialQuery };
      setFilters(next);
      setApplied(next);
      setPage(1);
    }
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchChemotherapyDashboard(applied, page).then((res) => {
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

  const openDetails = async (substance: DrugSubstanceRow) => {
    setDetailLoading(true);
    setDetailData({ substance, byGender: [], byAge: [] });
    const res = await fetchChemotherapyDetail(substance, applied);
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
          <h1 className="mt-1.5 font-display text-2xl font-semibold sm:text-3xl">Leki w chemioterapii</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Koszty substancji czynnych i liczba pacjentów leczonych w katalogu chemioterapii.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!data) return;
              exportToCsv(
                'statystyki-chemioterapia',
                ['Nazwa substancji czynnej', 'Kod substancji', 'Liczba pacjentów', 'Kwota refundacji [zł]'],
                subSort.sorted.map((s) => [s.substanceName, s.substanceCode, s.patients, s.refund]),
              );
              showToast('Wyeksportowano dane chemioterapii do CSV');
            }}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> CSV
          </button>
          <button
            type="button"
            onClick={() => {
              if (!data) return;
              exportToJson('statystyki-chemioterapia', data);
              showToast('Wyeksportowano dane do JSON');
            }}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition hover:border-blue-400/40"
          >
            <Download className="h-3.5 w-3.5 text-blue-400" /> JSON
          </button>
        </div>
      </div>

      <MedicinesTabs active="chemotherapy" onChange={onNavigate} />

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
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">Substancja czynna</label>
            <input
              value={filters.activeSubstance}
              onChange={(e) => setFilters({ ...filters, activeSubstance: e.target.value })}
              placeholder="np. Cetuximabum, Paclitaxelum..."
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
          <div className="flex items-end gap-2 sm:col-span-2">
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
          <Sparkles className="h-4 w-4 animate-spin text-blue-400" /> Wczytywanie danych chemioterapii...
        </div>
      )}

      {!loading && data && (
        <div className="space-y-6">
          {(() => {
            const yrLast = data.yearly[data.yearly.length - 1];
            const yrPrev = data.yearly[data.yearly.length - 2];
            const yoy = yrLast && yrPrev && yrPrev.refund > 0 ? ((yrLast.refund - yrPrev.refund) / yrPrev.refund) * 100 : 0;
            const top = data.substances[0];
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
                    <div className="text-xs text-[var(--text-muted)]">Substancje czynne</div>
                    <div className="mt-1.5 font-display text-2xl font-semibold">
                      <AnimatedCounter value={data.totalSubstances} />
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-[var(--text-muted)]">Najwyższy koszt (TOP 1)</div>
                    <div className="mt-1.5 truncate font-display text-lg font-semibold">
                      {top?.substanceName.split(' - ')[0] || '—'} · {formatCompactCurrency(top?.refund || 0)}
                    </div>
                  </div>
                </GlassCard>
                {top && (
                  <InsightStrip
                    text={`Największy udział w kosztach chemioterapii ma ${top.substanceName.split(' - ')[0]} (${formatCompactCurrency(top.refund)}, ${formatNumber(top.patients)} pacjentów). Dynamika roczna całego katalogu wynosi ${yoy >= 0 ? '+' : ''}${yoy.toFixed(1).replace('.', ',')}% r/r.`}
                  />
                )}
              </>
            );
          })()}

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'substances', label: `Substancje czynne (${data.substances.length})` },
                { id: 'trends', label: 'Trendy czasowe' },
              ] as const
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

          {activeTab === 'substances' && (
            <GlassCard className="p-6">
              <div className="mb-4">
                <h2 className="font-display text-base font-semibold">Koszty substancji czynnych w chemioterapii</h2>
                <p className="text-xs text-[var(--text-muted)]">Posortowane malejąco wg refundacji · Kliknij nagłówek kolumny, aby zmienić kolejność</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10">
                      <SortTh label="Nazwa substancji czynnej" active={subSort.sort.key === 'substanceName'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('substanceName')} className="pr-3" />
                      <SortTh label="Kod" active={subSort.sort.key === 'substanceCode'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('substanceCode')} className="px-2" />
                      <SortTh label="Pacjenci" active={subSort.sort.key === 'patients'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('patients')} align="right" className="px-2" />
                      <SortTh label="Refundacja [zł]" active={subSort.sort.key === 'refund'} direction={subSort.sort.direction} onClick={() => subSort.toggleSort('refund')} align="right" className="px-2" />
                      <th className="py-3 pl-2 text-right text-[11px] font-semibold text-[var(--text-muted)]">Szczegóły</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(() => {
                      const maxRef = Math.max(1, ...subSort.sorted.map((x) => x.refund));
                      return subSort.sorted.map((s) => (
                        <tr key={s.substanceCode} className="transition hover:bg-[var(--table-row-hover)]">
                          <td className="py-3 pr-3 font-medium">{s.substanceName}</td>
                          <td className="py-3 px-2 font-mono text-[11px] text-[var(--text-muted)]">{s.substanceCode}</td>
                          <td className="py-3 px-2 text-right font-mono">{formatNumber(s.patients)}</td>
                          <td className="py-3 px-2 text-right font-mono font-semibold">
                            <div>{formatCurrency(s.refund)}</div>
                            <div className="ml-auto mt-1 h-1 w-20 overflow-hidden rounded-full bg-white/10">
                              <div className="h-full rounded-full bg-blue-500/80" style={{ width: `${Math.max(4, (s.refund / maxRef) * 100)}%` }} />
                            </div>
                          </td>
                          <td className="py-3 pl-2 text-right">
                            <button
                              type="button"
                              onClick={() => openDetails(s)}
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
                    <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#8b99b0', fontSize: 11 }} />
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
                className="glass-panel-strong h-full w-full max-w-3xl overflow-y-auto p-6"
              >
                <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <span className="font-mono text-xs font-semibold text-blue-400">
                      {detailData.substance.substanceCode}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold">{detailData.substance.substanceName}</h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Pacjenci: <strong className="font-mono">{formatNumber(detailData.substance.patients)}</strong> · Refundacja:{' '}
                      <strong className="font-mono">{formatCurrency(detailData.substance.refund)}</strong>
                    </p>
                  </div>
                  <button type="button" onClick={() => setDetailData(null)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Zamknij szczegóły">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {detailLoading ? (
                  <div className="flex items-center justify-center gap-2 py-20 text-sm text-[var(--text-secondary)]">
                    <Sparkles className="h-4 w-4 animate-spin text-blue-400" /> Ładowanie struktury demograficznej...
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <NestedSemiDonutChart title="Koszty i pacjenci wg płci" rows={detailData.byGender} />
                      <NestedSemiDonutChart title="Koszty i pacjenci wg wieku" rows={detailData.byAge} />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="glass-panel rounded-2xl p-4">
                        <h4 className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">Płeć pacjenta</h4>
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-white/10 text-[var(--text-muted)]">
                              <th className="py-1.5">Płeć</th>
                              <th className="py-1.5 text-right">Pacjenci</th>
                              <th className="py-1.5 text-right">Refundacja</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {detailData.byGender.map((g) => (
                              <tr key={g.label}>
                                <td className="py-1.5 capitalize">{g.label}</td>
                                <td className="py-1.5 text-right font-mono">{formatNumber(g.patients)}</td>
                                <td className="py-1.5 text-right font-mono">{formatCurrency(g.refund)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="glass-panel rounded-2xl p-4">
                        <h4 className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">Grupa wiekowa (kolejność naturalna)</h4>
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-white/10 text-[var(--text-muted)]">
                              <th className="py-1.5">Wiek</th>
                              <th className="py-1.5 text-right">Pacjenci</th>
                              <th className="py-1.5 text-right">Refundacja</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {detailData.byAge.map((a) => (
                              <tr key={a.label}>
                                <td className="py-1.5">{a.label}</td>
                                <td className="py-1.5 text-right font-mono">{formatNumber(a.patients)}</td>
                                <td className="py-1.5 text-right font-mono">{formatCurrency(a.refund)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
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
