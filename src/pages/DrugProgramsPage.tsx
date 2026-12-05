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

  const openDetails = async (program: DrugProgramRow) => {
    setDetailLoading(true);
    setDetailData({ program, substances: [], byGender: [], byAge: [] });
    const res = await fetchDrugProgramDetail(program, applied);
    setDetailData(res.data);
    setDetailLoading(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-violet-400">
              Statystyka Leki · Programy Lekowe
            </span>
            <DataSourceBadge {...meta} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold sm:text-4xl">Leki w programach lekowych</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Liczba pacjentów i wartość refundacji NFZ wg kwoty rozliczonej — z podziałem na programy MZ, substancje czynne, płeć i grupy wiekowe.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              data &&
              exportToCsv(
                'nfz-programy-lekowe',
                ['Kod MZ', 'Kod programu', 'Nazwa programu lekowego', 'Liczba pacjentów', 'Kwota refundacji NFZ [zł]'],
                data.programs.map((p) => [p.mzCode, p.programCode, p.programName, p.patients, p.refund]),
              )
            }
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-violet-400/50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> Eksport CSV
          </button>
          <button
            type="button"
            onClick={() => data && exportToJson('nfz-programy-lekowe', data)}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-cyan-400/50"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" /> JSON
          </button>
        </div>
      </div>

      <MedicinesTabs active="programs" onChange={onNavigate} />

      {/* Filter Card */}
      <GlassCard strong className="p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setApplied({ ...filters });
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Nazwa lub kod programu lekowego</label>
              <input
                value={filters.drugProgram}
                onChange={(e) => setFilters({ ...filters, drugProgram: e.target.value })}
                placeholder="np. B.06, B.09, rak piersi, SM..."
                className="glass-input w-full rounded-xl px-3 py-2.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Substancja czynna</label>
              <input
                value={filters.activeSubstance}
                onChange={(e) => setFilters({ ...filters, activeSubstance: e.target.value })}
                placeholder="np. Pembrolizumabum, Ribociclibum..."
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
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setFilters(DEFAULT_FILTERS);
                  setApplied(DEFAULT_FILTERS);
                  setPage(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Wyczyść
              </button>
              <button
                type="submit"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
              >
                <Search className="h-3.5 w-3.5" /> Wyszukaj
              </button>
            </div>
          </div>
        </form>
      </GlassCard>

      {loading && (
        <div className="glass-panel flex items-center justify-center gap-3 rounded-2xl py-16 text-sm text-violet-300">
          <Sparkles className="h-5 w-5 animate-spin" /> Ładowanie statystyk programów lekowych NFZ...
        </div>
      )}

      {!loading && data && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <GlassCard hoverLift className="p-5">
              <div className="text-xs text-[var(--text-muted)]">Suma całkowita kwoty refundacji NFZ</div>
              <div className="mt-2 font-display text-3xl font-bold text-violet-300">
                <AnimatedCounter value={data.totalRefund} formatter={formatCompactCurrency} />
              </div>
            </GlassCard>
            <GlassCard hoverLift className="p-5">
              <div className="text-xs text-[var(--text-muted)]">Liczba programów lekowych w zestawie</div>
              <div className="mt-2 font-display text-3xl font-bold text-cyan-300">
                <AnimatedCounter value={data.totalPrograms} />
              </div>
            </GlassCard>
            <GlassCard hoverLift className="p-5">
              <div className="text-xs text-[var(--text-muted)]">Lider refundacji (TOP 1)</div>
              <div className="mt-2 truncate font-display text-lg font-bold text-fuchsia-300">
                {data.programs[0]?.mzCode || 'B.06'} · {formatCompactCurrency(data.programs[0]?.refund || 0)}
              </div>
              <div className="truncate text-[11px] text-[var(--text-muted)]">{data.programs[0]?.programName}</div>
            </GlassCard>
          </div>

          {/* Tabela 1: Programy lekowe */}
          <GlassCard className="p-5">
            <h2 className="mb-4 font-display text-base font-bold">
              Tabela 1. Dane ogólne o kosztach leków w podziale na programy lekowe
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--text-muted)]">
                    <th className="py-2.5 pr-3">Nazwa programu lekowego</th>
                    <th className="py-2.5 px-2">Kod programu</th>
                    <th className="py-2.5 px-2 text-right">Liczba pacjentów</th>
                    <th className="py-2.5 px-2 text-right">Kwota refundacji NFZ [zł]</th>
                    <th className="py-2.5 pl-2 text-right">Szczegóły</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.programs.map((p) => (
                    <tr key={p.programCode} className="transition hover:bg-[var(--table-row-hover)]">
                      <td className="py-3 pr-3 font-medium">
                        {p.mzCode && (
                          <span className="mr-2 rounded-md bg-violet-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-300">
                            {p.mzCode}
                          </span>
                        )}
                        {p.programName}
                      </td>
                      <td className="py-3 px-2 font-mono text-[11px] text-[var(--text-muted)]">{p.programCode}</td>
                      <td className="py-3 px-2 text-right font-mono">{formatNumber(p.patients)}</td>
                      <td className="py-3 px-2 text-right font-mono font-bold text-violet-300">{formatCurrency(p.refund)}</td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => openDetails(p)}
                          className="inline-flex items-center gap-1 rounded-lg bg-violet-500/20 px-3 py-1.5 text-[11px] font-bold text-violet-200 transition hover:bg-violet-500 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" /> wyświetl
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-violet-400/30 bg-violet-500/10 text-xs font-bold">
                    <td colSpan={3} className="py-3 pl-2">
                      Suma całkowita kwoty refundacji NFZ:
                    </td>
                    <td colSpan={2} className="py-3 pr-2 text-right font-mono text-violet-300">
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

          {/* Tabela 2: Substancje czynne */}
          <GlassCard className="p-5">
            <h2 className="mb-4 font-display text-base font-bold">
              Tabela 2. Dane ogólne o kosztach leków w podziale na substancje czynne
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--text-muted)]">
                    <th className="py-2 pr-3">Nazwa substancji czynnej</th>
                    <th className="py-2 px-2">Kod substancji</th>
                    <th className="py-2 px-2 text-right">Liczba pacjentów</th>
                    <th className="py-2 pl-2 text-right">Kwota refundacji NFZ [zł]</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.substances.map((s) => (
                    <tr key={s.substanceCode} className="hover:bg-[var(--table-row-hover)]">
                      <td className="py-2.5 pr-3 font-semibold">{s.substanceName}</td>
                      <td className="py-2.5 px-2 font-mono text-[11px] text-[var(--text-muted)]">{s.substanceCode}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{formatNumber(s.patients)}</td>
                      <td className="py-2.5 pl-2 text-right font-mono text-cyan-300">{formatCurrency(s.refund)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Dual-Axis Monthly & Yearly Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="p-5">
              <h3 className="mb-3 font-display text-sm font-bold">Wysokość refundacji i liczba pacjentów — miesięcznie</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.monthly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#f59e0b', fontSize: 10 }} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji NFZ [zł]" fill="#a78bfa" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="patients" name="Liczba pacjentów" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="mb-3 font-display text-sm font-bold">Wysokość refundacji i liczba pacjentów — rocznie</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.yearly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis yAxisId="left" tickFormatter={(v) => `${(v / 1e9).toFixed(1)}G`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#f59e0b', fontSize: 10 }} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji NFZ [zł]" fill="#c084fc" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="patients" name="Liczba pacjentów" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 3.5 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>
        </motion.div>
      )}

      {/* Slide-Over Frosted Glass Detail Sheet */}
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
                className="glass-panel-strong h-full w-full max-w-4xl overflow-y-auto p-6"
              >
                <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-violet-500/20 px-2 py-0.5 font-mono text-xs font-bold text-violet-300">
                        {detailData.program.mzCode || detailData.program.programCode}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">{detailData.program.programCode}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold sm:text-xl">{detailData.program.programName}</h3>
                  </div>
                  <button type="button" onClick={() => setDetailData(null)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Zamknij szczegóły">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {detailLoading ? (
                  <div className="flex items-center justify-center gap-2 py-20 text-sm text-violet-300">
                    <Sparkles className="h-5 w-5 animate-spin" /> Ładowanie szczegółów programu...
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Active Substances Chart & Table */}
                    <div className="glass-panel rounded-2xl p-4">
                      <h4 className="mb-3 text-sm font-bold">Koszty leków w programie w podziale na substancje czynne</h4>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={detailData.substances.slice(0, 8)} margin={{ bottom: 18, left: 6, right: 6 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                            <XAxis
                              dataKey="substanceName"
                              interval={0}
                              tick={{ fill: '#94a3b8', fontSize: 10 }}
                              tickFormatter={(v) => {
                                const s = String(v);
                                return s.length > 12 ? `${s.slice(0, 11)}…` : s;
                              }}
                            />
                            <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                            <YAxis yAxisId="right" orientation="right" tick={{ fill: '#f59e0b', fontSize: 10 }} />
                            <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                            <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji NFZ [zł]" fill="#a78bfa" radius={[6, 6, 0, 0]} />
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
                              <th className="py-2 text-right">Refundacja NFZ [zł]</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {detailData.substances.map((s) => (
                              <tr key={s.substanceCode}>
                                <td className="py-2 font-medium">{s.substanceName}</td>
                                <td className="py-2 text-right font-mono">{formatNumber(s.patients)}</td>
                                <td className="py-2 text-right font-mono text-violet-300">{formatCurrency(s.refund)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Nested Two-Ring Semi-Circle Doughnut Charts (Gender & Age) */}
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
