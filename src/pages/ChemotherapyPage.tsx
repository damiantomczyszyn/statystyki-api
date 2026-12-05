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

  const openDetails = async (substance: DrugSubstanceRow) => {
    setDetailLoading(true);
    setDetailData({ substance, byGender: [], byAge: [] });
    const res = await fetchChemotherapyDetail(substance, applied);
    setDetailData(res.data);
    setDetailLoading(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-rose-400">
              Statystyka Leki · Katalog Chemioterapii
            </span>
            <DataSourceBadge {...meta} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold sm:text-4xl">Leki w chemioterapii</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Koszty substancji czynnych i liczba pacjentów leczonych w katalogu chemioterapii — z rozbiciem na płeć, wiek i dynamikę czasową.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              data &&
              exportToCsv(
                'nfz-chemioterapia',
                ['Nazwa substancji czynnej', 'Kod substancji', 'Liczba pacjentów', 'Kwota refundacji NFZ [zł]'],
                data.substances.map((s) => [s.substanceName, s.substanceCode, s.patients, s.refund]),
              )
            }
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-rose-400/50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> Eksport CSV
          </button>
          <button
            type="button"
            onClick={() => data && exportToJson('nfz-chemioterapia', data)}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-cyan-400/50"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" /> JSON
          </button>
        </div>
      </div>

      <MedicinesTabs active="chemotherapy" onChange={onNavigate} />

      {/* Filters */}
      <GlassCard strong className="p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setApplied({ ...filters });
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Województwo</label>
            <select
              value={filters.province}
              onChange={(e) => setFilters({ ...filters, province: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2.5 text-xs"
            >
              {VOIVODESHIPS.map((v) => (
                <option key={v.code} value={v.apiValue}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Data od</label>
            <input
              type="month"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Data do</label>
            <input
              type="month"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Nazwa lub kod substancji czynnej</label>
            <input
              value={filters.activeSubstance}
              onChange={(e) => setFilters({ ...filters, activeSubstance: e.target.value })}
              placeholder="np. Cetuximabum, Paclitaxelum..."
              className="glass-input w-full rounded-xl px-3 py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Grupa wiekowa</label>
            <select
              value={filters.ageGroup}
              onChange={(e) => setFilters({ ...filters, ageGroup: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2.5 text-xs"
            >
              {AGE_GROUPS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Płeć</label>
            <select
              value={filters.gender}
              onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2.5 text-xs"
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Wyczyść
            </button>
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Search className="h-3.5 w-3.5" /> Wyszukaj
            </button>
          </div>
        </form>
      </GlassCard>

      {loading && (
        <div className="glass-panel flex items-center justify-center gap-3 rounded-2xl py-16 text-sm text-rose-300">
          <Sparkles className="h-5 w-5 animate-spin" /> Ładowanie danych chemioterapii NFZ...
        </div>
      )}

      {!loading && data && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <GlassCard hoverLift className="p-5">
              <div className="text-xs text-[var(--text-muted)]">Suma całkowita kwoty refundacji NFZ</div>
              <div className="mt-2 font-display text-3xl font-bold text-rose-300">
                <AnimatedCounter value={data.totalRefund} formatter={formatCompactCurrency} />
              </div>
            </GlassCard>
            <GlassCard hoverLift className="p-5">
              <div className="text-xs text-[var(--text-muted)]">Liczba substancji czynnych</div>
              <div className="mt-2 font-display text-3xl font-bold text-cyan-300">
                <AnimatedCounter value={data.totalSubstances} />
              </div>
            </GlassCard>
            <GlassCard hoverLift className="p-5">
              <div className="text-xs text-[var(--text-muted)]">Najwyższy koszt w katalogu</div>
              <div className="mt-2 truncate font-display text-lg font-bold text-amber-300">
                {data.substances[0]?.substanceName.split(' - ')[0] || '—'}
              </div>
              <div className="font-mono text-xs text-[var(--text-secondary)]">
                {formatCompactCurrency(data.substances[0]?.refund || 0)}
              </div>
            </GlassCard>
          </div>

          {/* Tabela 1 */}
          <GlassCard className="p-5">
            <h2 className="mb-4 font-display text-base font-bold">
              Tabela 1. Dane ogólne o kosztach substancji czynnej w chemioterapii
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--text-muted)]">
                    <th className="py-2.5 pr-3">Nazwa substancji czynnej</th>
                    <th className="py-2.5 px-2">Kod substancji</th>
                    <th className="py-2.5 px-2 text-right">Liczba pacjentów</th>
                    <th className="py-2.5 px-2 text-right">Kwota refundacji NFZ [zł]</th>
                    <th className="py-2.5 pl-2 text-right">Szczegóły</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.substances.map((s) => (
                    <tr key={s.substanceCode} className="transition hover:bg-[var(--table-row-hover)]">
                      <td className="py-3 pr-3 font-medium">{s.substanceName}</td>
                      <td className="py-3 px-2 font-mono text-[11px] text-[var(--text-muted)]">{s.substanceCode}</td>
                      <td className="py-3 px-2 text-right font-mono">{formatNumber(s.patients)}</td>
                      <td className="py-3 px-2 text-right font-mono font-bold text-rose-300">{formatCurrency(s.refund)}</td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => openDetails(s)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-3 py-1.5 text-[11px] font-bold text-rose-200 transition hover:bg-rose-500 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" /> wyświetl
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-rose-400/30 bg-rose-500/10 text-xs font-bold">
                    <td colSpan={3} className="py-3 pl-2">
                      Suma całkowita kwoty refundacji NFZ:
                    </td>
                    <td colSpan={2} className="py-3 pr-2 text-right font-mono text-rose-300">
                      {formatCurrency(data.totalRefund)}
                    </td>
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
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Poprzednia
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5"
                >
                  Następna <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </GlassCard>

          {/* Monthly & Yearly Dual-Axis Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="p-5">
              <h3 className="mb-3 font-display text-sm font-bold">Wysokość refundacji w poszczególnych miesiącach</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.monthly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#38bdf8', fontSize: 10 }} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji NFZ [zł]" fill="#fb7185" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="patients" name="Liczba pacjentów" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="mb-3 font-display text-sm font-bold">Wysokość refundacji w poszczególnych latach</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.yearly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#f59e0b', fontSize: 10 }} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji NFZ [zł]" fill="#f97316" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="patients" name="Liczba pacjentów" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3.5 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>
        </motion.div>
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
              className="fixed inset-0 z-[120] flex justify-end bg-slate-950/75 backdrop-blur-md"
            >
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-panel-strong h-full w-full max-w-3xl overflow-y-auto p-6"
              >
                <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <span className="rounded-md bg-rose-500/20 px-2 py-0.5 font-mono text-xs font-bold text-rose-300">
                      {detailData.substance.substanceCode}
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold">{detailData.substance.substanceName}</h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Pacjenci: <strong className="font-mono">{formatNumber(detailData.substance.patients)}</strong> · Refundacja:{' '}
                      <strong className="font-mono text-rose-300">{formatCurrency(detailData.substance.refund)}</strong>
                    </p>
                  </div>
                  <button type="button" onClick={() => setDetailData(null)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Zamknij szczegóły">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {detailLoading ? (
                  <div className="flex items-center justify-center gap-2 py-20 text-sm text-rose-300">
                    <Sparkles className="h-5 w-5 animate-spin" /> Ładowanie struktury demograficznej...
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <NestedSemiDonutChart title="Koszty i pacjenci wg płci" rows={detailData.byGender} />
                      <NestedSemiDonutChart title="Koszty i pacjenci wg wieku" rows={detailData.byAge} />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="glass-panel rounded-2xl p-4">
                        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-300">Tabela: Płeć pacjenta</h4>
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
                                <td className="py-1.5 text-right font-mono text-rose-300">{formatCurrency(g.refund)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="glass-panel rounded-2xl p-4">
                        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-300">Tabela: Grupa wiekowa</h4>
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
                                <td className="py-1.5 text-right font-mono text-rose-300">{formatCurrency(a.refund)}</td>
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
