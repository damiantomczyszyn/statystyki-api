import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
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
  TrendingUp,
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
  const [monthWindow, setMonthWindow] = useState<'all' | 'h1' | 'h2'>('all');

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleMonthly =
    data?.monthly.filter((_, idx) => {
      if (monthWindow === 'h1') return idx < 6;
      if (monthWindow === 'h2') return idx >= 6;
      return true;
    }) || [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400">
              Statystyka Leki · Refundacja Apteczna
            </span>
            <DataSourceBadge {...meta} />
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-bold sm:text-4xl">Refundacja apteczna</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Ilości opakowań, kwoty refundacji, dotacje 75+ i dopłaty pacjentów w podziale na leki, EAN/GTIN, grupy ATC i województwa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              data &&
              exportToCsv(
                'nfz-refundacja-apteczna',
                ['Produkt leczniczy', 'Substancja czynna', 'EAN/GTIN', 'Dawka', 'Opakowanie', 'Liczba opakowań', 'Kwota refundacji [zł]', 'Dotacja [zł]', 'Dopłata pacjenta [zł]', 'Wartość leku [zł]'],
                data.provisions.map((p) => [p.medicineProduct, p.internationalName, p.code, p.dose, p.pack, p.quantity, p.refund, p.donation, p.patientContribution, p.value]),
              )
            }
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-emerald-400/50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" /> Eksport CSV
          </button>
          <button
            type="button"
            onClick={() => data && exportToJson('nfz-refundacja-apteczna', data)}
            className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-cyan-400/50"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" /> JSON
          </button>
        </div>
      </div>

      <MedicinesTabs active="pharmacy" onChange={onNavigate} />

      {/* Official Filter Suite + Smooth Expandable Advanced Options */}
      <GlassCard strong className="p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Data od (RRRR-MM)</label>
              <input
                type="month"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                className="glass-input w-full rounded-xl px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Data do (RRRR-MM)</label>
              <input
                type="month"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                className="glass-input w-full rounded-xl px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Produkt leczniczy lub EAN / GTIN
              </label>
              <input
                value={filters.medicineProduct}
                onChange={(e) => setFilters({ ...filters, medicineProduct: e.target.value })}
                placeholder="np. Jardiance, Ozempic, 590..."
                className="glass-input w-full rounded-xl px-3 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Agregowanie kodów opakowań
              </label>
              <select
                value={filters.aggregationType}
                onChange={(e) => setFilters({ ...filters, aggregationType: e.target.value as '14' | '13' | '0' })}
                className="glass-input w-full rounded-xl px-3 py-2.5 text-xs"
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
                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Substancja czynna</label>
                    <input
                      value={filters.activeSubstance}
                      onChange={(e) => setFilters({ ...filters, activeSubstance: e.target.value })}
                      placeholder="np. Empagliflozinum, Semaglutidum..."
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Grupa ATC</label>
                    <input
                      value={filters.atc}
                      onChange={(e) => setFilters({ ...filters, atc: e.target.value })}
                      placeholder="np. C, A10, B01..."
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Grupa wiekowa pacjenta</label>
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
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Refundacja (Obwieszczenie MZ)</label>
                    <select
                      value={filters.announcement}
                      onChange={(e) => setFilters({ ...filters, announcement: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="">— wszystkie —</option>
                      <option value="1">pozycje zawarte w obwieszczeniu</option>
                      <option value="0">pozycje niezawarte w obwieszczeniu</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Płeć</label>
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
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">Uprawnienia dodatkowe</label>
                    <select
                      value={filters.privileges}
                      onChange={(e) => setFilters({ ...filters, privileges: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="">— wszystkie —</option>
                      <option value="1">uprawnienie 75+ / bezpłatne leki</option>
                      <option value="0">uprawnienia spoza 75+</option>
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
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:underline"
            >
              <Filter className="h-3.5 w-3.5" />
              {showAdvanced ? 'Ukryj dodatkowe opcje wyszukiwania' : 'Pokaż dodatkowe opcje wyszukiwania (ATC, płeć, wiek, 75+)'}
              {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Wyczyść
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-2 text-xs font-bold text-white shadow-lg transition hover:brightness-110"
              >
                <Search className="h-3.5 w-3.5" /> Wyszukaj
              </button>
            </div>
          </div>
        </form>
      </GlassCard>

      {loading && (
        <div className="glass-panel flex items-center justify-center gap-3 rounded-2xl py-16 text-sm text-emerald-300">
          <Sparkles className="h-5 w-5 animate-spin" /> Ładowanie danych refundacji aptecznej z API NFZ...
        </div>
      )}

      {!loading && data && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* 5 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Kwota refundacji NFZ', value: data.sums.refund, fmt: formatCompactCurrency, accent: 'text-emerald-300' },
              { label: 'Kwota dotacji w refundacji', value: data.sums.donation, fmt: formatCompactCurrency, accent: 'text-amber-300' },
              { label: 'Dopłata pacjenta', value: data.sums.patientContribution, fmt: formatCompactCurrency, accent: 'text-cyan-300' },
              { label: 'Łączna wartość leków', value: data.sums.value, fmt: formatCompactCurrency, accent: 'text-violet-300' },
              { label: 'Liczba opakowań', value: data.sums.quantity, fmt: formatCompactNumber, accent: 'text-blue-300' },
            ].map((k) => (
              <GlassCard key={k.label} hoverLift className="p-4">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">{k.label}</div>
                <div className={`mt-1.5 font-display text-xl font-bold ${k.accent}`}>
                  <AnimatedCounter value={k.value} formatter={k.fmt} />
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Tabela 1: Zestawienie zrefundowanych produktów leczniczych */}
          <GlassCard className="p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold">
                  Tabela 1. Zestawienie zrefundowanych produktów leczniczych
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Kliknij nazwę produktu lub EAN, aby zawęzić wykresy i sumy do pojedynczego leku · Pozycji: {formatNumber(data.totalCount)}
                </p>
              </div>
              {appliedFilters.medicineProduct && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-lg bg-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30"
                >
                  Filtr: „{appliedFilters.medicineProduct}” ×
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--text-muted)]">
                    <th className="py-2.5 pr-3">Nazwa produktu leczniczego</th>
                    <th className="py-2.5 px-2">EAN / GTIN</th>
                    <th className="py-2.5 px-2 text-right">Liczba opakowań</th>
                    <th className="py-2.5 px-2 text-right">Kwota refundacji [zł]</th>
                    <th className="py-2.5 px-2 text-right">Dotacja w ref. [zł]</th>
                    <th className="py-2.5 px-2 text-right">Dopłata pacj. [zł]</th>
                    <th className="py-2.5 pl-2 text-right">Wartość leku [zł]</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.provisions.map((p, idx) => (
                    <tr key={`${p.code}-${idx}`} className="transition hover:bg-[var(--table-row-hover)]">
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() => drillDownProduct(p.medicineProduct)}
                          className="text-left font-bold text-cyan-300 hover:underline"
                        >
                          {p.medicineProduct}
                        </button>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {p.internationalName} · {p.dose} · {p.pack}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 font-mono text-[11px]">
                        <button type="button" onClick={() => drillDownProduct(p.code)} className="hover:text-cyan-300">
                          {p.code}
                        </button>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono">{formatNumber(Math.round(p.quantity))}</td>
                      <td className="py-2.5 px-2 text-right font-mono font-semibold text-emerald-300">{formatCurrency(p.refund)}</td>
                      <td className="py-2.5 px-2 text-right font-mono text-amber-300">{formatCurrency(p.donation)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{formatCurrency(p.patientContribution)}</td>
                      <td className="py-2.5 pl-2 text-right font-mono font-medium">{formatCurrency(p.value)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-cyan-400/30 bg-cyan-500/10 font-mono text-xs font-bold">
                    <td colSpan={2} className="py-3 pl-2 font-sans">
                      Suma całkowita (wszystkie wyszukane pozycje):
                    </td>
                    <td className="py-3 px-2 text-right">{formatNumber(Math.round(data.sums.quantity))}</td>
                    <td className="py-3 px-2 text-right text-emerald-300">{formatCurrency(data.sums.refund)}</td>
                    <td className="py-3 px-2 text-right text-amber-300">{formatCurrency(data.sums.donation)}</td>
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
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 disabled:opacity-40 hover:border-cyan-400/40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Poprzednia
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 hover:border-cyan-400/40"
                >
                  Następna <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </GlassCard>

          {/* Dual-Axis Monthly & Yearly Combo Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold">Refundacja i dotacja w poszczególnych miesiącach</h3>
                  <p className="text-[11px] text-[var(--text-muted)]">Słupki: Kwota refundacji · Linia: Kwota dotacji</p>
                </div>
                <div className="flex rounded-lg bg-white/5 p-0.5 text-[11px]">
                  {(
                    [
                      { id: 'all', label: '12 mies.' },
                      { id: 'h1', label: 'I półr.' },
                      { id: 'h2', label: 'II półr.' },
                    ] as const
                  ).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setMonthWindow(w.id)}
                      className={`rounded-md px-2 py-1 font-semibold ${monthWindow === w.id ? 'bg-emerald-600 text-white' : 'text-[var(--text-muted)]'}`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={visibleMonthly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="left" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `${Math.round(v / 1e6)}M`} tick={{ fill: '#f59e0b', fontSize: 10 }} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund', 'donation']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji [zł]" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="donation" name="Kwota dotacji [zł]" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="mb-3">
                <h3 className="font-display text-sm font-bold">Refundacja i dotacja w poszczególnych latach</h3>
                <p className="text-[11px] text-[var(--text-muted)]">Dynamika wieloletnia 2018–2024</p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={data.yearly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis yAxisId="left" tickFormatter={(v) => `${(v / 1e9).toFixed(1)}G`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis yAxisId="right" orientation="right" tickFormatter={(v) => `${(v / 1e9).toFixed(1)}G`} tick={{ fill: '#f59e0b', fontSize: 10 }} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund', 'donation']} />} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar yAxisId="left" dataKey="refund" name="Kwota refundacji [zł]" fill="#34d399" radius={[6, 6, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="donation" name="Kwota dotacji [zł]" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3.5 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Tabela 2: Grupy ATC */}
          <GlassCard className="p-5">
            <h2 className="mb-4 font-display text-base font-bold">
              Tabela 2. Zestawienie zrefundowanych produktów leczniczych wg grup ATC
            </h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="h-64 lg:col-span-5">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.atcBreakdown.slice(0, 8)} layout="vertical" margin={{ left: 10 }}>
                    <XAxis type="number" tickFormatter={(v) => `${(v / 1e9).toFixed(1)}G`} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis type="category" dataKey="code" tick={{ fill: '#38bdf8', fontSize: 12, fontWeight: 700 }} width={28} />
                    <Tooltip content={<GlassTooltip currencyKeys={['refund']} />} />
                    <Bar dataKey="refund" name="Kwota refundacji [zł]" fill="#818cf8" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto lg:col-span-7">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[var(--text-muted)]">
                      <th className="py-2 pr-2">ATC</th>
                      <th className="py-2 px-2">Nazwa grupy ATC</th>
                      <th className="py-2 px-2 text-right">Opakowania</th>
                      <th className="py-2 pl-2 text-right">Refundacja [zł]</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.atcBreakdown.map((a) => (
                      <tr key={a.code} className="hover:bg-[var(--table-row-hover)]">
                        <td className="py-2 pr-2 font-mono font-bold text-cyan-300">{a.code}</td>
                        <td className="py-2 px-2 font-medium">{a.name}</td>
                        <td className="py-2 px-2 text-right font-mono">{formatCompactNumber(a.quantity)}</td>
                        <td className="py-2 pl-2 text-right font-mono text-emerald-300">{formatCompactCurrency(a.refund)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </GlassCard>

          {/* Tabela 3 & Tabela 4: TOP 10 Leaderboards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <GlassCard className="p-5">
              <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold">
                <Award className="h-4 w-4 text-emerald-400" /> TOP 10 o najwyższej kwocie refundacji
              </h3>
              <div className="space-y-2.5">
                {data.topByValue.slice(0, 10).map((item, idx) => {
                  const maxVal = data.topByValue[0]?.refund || 1;
                  return (
                    <button
                      key={`${item.code}-${idx}`}
                      type="button"
                      onClick={() => drillDownProduct(item.medicineProduct)}
                      className="block w-full rounded-xl border border-white/5 bg-white/[0.03] p-3 text-left transition hover:border-emerald-400/40"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-bold">
                          <span className="mr-2 font-mono text-emerald-400">#{idx + 1}</span>
                          {item.medicineProduct}{' '}
                          <span className="font-normal text-[var(--text-muted)]">({item.code})</span>
                        </span>
                        <span className="shrink-0 font-mono font-bold text-emerald-300">
                          {formatCompactCurrency(item.refund)}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                          style={{ width: `${(item.refund / maxVal) * 100}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold">
                <TrendingUp className="h-4 w-4 text-cyan-400" /> TOP 10 wg największej liczby opakowań
              </h3>
              <div className="space-y-2.5">
                {data.topByQuantity.slice(0, 10).map((item, idx) => {
                  const maxQty = data.topByQuantity[0]?.quantity || 1;
                  return (
                    <button
                      key={`${item.code}-q-${idx}`}
                      type="button"
                      onClick={() => drillDownProduct(item.medicineProduct)}
                      className="block w-full rounded-xl border border-white/5 bg-white/[0.03] p-3 text-left transition hover:border-cyan-400/40"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-bold">
                          <span className="mr-2 font-mono text-cyan-400">#{idx + 1}</span>
                          {item.medicineProduct}{' '}
                          <span className="font-normal text-[var(--text-muted)]">({item.code})</span>
                        </span>
                        <span className="shrink-0 font-mono font-bold text-cyan-300">
                          {formatNumber(Math.round(item.quantity))} op.
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                          style={{ width: `${(item.quantity / maxQty) * 100}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          </div>
        </motion.div>
      )}
    </div>
  );
};
