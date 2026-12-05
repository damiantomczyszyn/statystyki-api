import React, { useState } from 'react';
import { Check, Copy, Database, Wifi } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { DemographicCostRow } from '../types/nfz';
import { formatCompactCurrency, formatCurrency, formatNumber } from '../utils/formatters';

export const CHART_COLORS = [
  '#38bdf8',
  '#818cf8',
  '#34d399',
  '#f59e0b',
  '#fb7185',
  '#c084fc',
  '#22d3ee',
  '#f97316',
];

export const GlassTooltip: React.FC<{
  active?: boolean;
  payload?: any[];
  label?: string;
  currencyKeys?: string[];
}> = ({ active, payload, label, currencyKeys = [] }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="glass-panel-strong rounded-xl px-3.5 py-2.5 text-xs shadow-2xl">
      {label && <div className="mb-1.5 font-semibold text-cyan-300">{label}</div>}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const isCurr =
            currencyKeys.includes(entry.dataKey) ||
            String(entry.name || '').toLowerCase().includes('zł') ||
            String(entry.name || '').toLowerCase().includes('refund') ||
            String(entry.name || '').toLowerCase().includes('dotacj') ||
            String(entry.name || '').toLowerCase().includes('wartość');
          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color || '#38bdf8' }} />
                {entry.name}
              </span>
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                {isCurr ? formatCurrency(Number(entry.value)) : formatNumber(Number(entry.value))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const NestedSemiDonutChart: React.FC<{
  title: string;
  rows: DemographicCostRow[];
}> = ({ title, rows }) => {
  const totalRefund = rows.reduce((a, b) => a + b.refund, 0);
  const totalPatients = rows.reduce((a, b) => a + b.patients, 0);

  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">{title}</h4>
        <span className="text-[11px] text-[var(--text-muted)]">Zewn.: Refundacja · Wewn.: Pacjenci</span>
      </div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={rows}
              dataKey="refund"
              nameKey="label"
              cx="50%"
              cy="82%"
              startAngle={180}
              endAngle={0}
              innerRadius="56%"
              outerRadius="86%"
              paddingAngle={2}
              stroke="none"
            >
              {rows.map((_, idx) => (
                <Cell key={`outer-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Pie
              data={rows}
              dataKey="patients"
              nameKey="label"
              cx="50%"
              cy="82%"
              startAngle={180}
              endAngle={0}
              innerRadius="28%"
              outerRadius="50%"
              paddingAngle={2}
              stroke="none"
            >
              {rows.map((_, idx) => (
                <Cell key={`inner-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} fillOpacity={0.68} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as DemographicCostRow;
                return (
                  <div className="glass-panel-strong rounded-xl px-3 py-2 text-xs">
                    <div className="font-semibold text-cyan-300">{d.label}</div>
                    <div className="mt-1">Refundacja: <strong className="font-mono">{formatCurrency(d.refund)}</strong></div>
                    <div>Pacjenci: <strong className="font-mono">{formatNumber(d.patients)}</strong></div>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
        {rows.map((r, i) => (
          <div key={r.label} className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5">
            <span className="flex items-center gap-1.5 truncate">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
              <span className="truncate">{r.label}</span>
            </span>
            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
              {totalRefund > 0 ? `${((r.refund / totalRefund) * 100).toFixed(1)}%` : '0%'}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-[var(--text-muted)]">
        <span>Suma refundacji: <strong className="text-[var(--text-primary)]">{formatCompactCurrency(totalRefund)}</strong></span>
        <span>Pacjenci: <strong className="text-[var(--text-primary)]">{formatNumber(totalPatients)}</strong></span>
      </div>
    </div>
  );
};

export const DataSourceBadge: React.FC<{
  source: 'live' | 'fallback';
  latencyMs: number;
  apiUrl: string;
}> = ({ source, latencyMs, apiUrl }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(apiUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Kliknij, aby skopiować adres publicznego API NFZ:\n${apiUrl}`}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md transition hover:scale-[1.02] ${
        source === 'live'
          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
          : 'border-amber-400/35 bg-amber-500/15 text-amber-300'
      }`}
    >
      {source === 'live' ? (
        <>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <Wifi className="h-3.5 w-3.5" />
          <span>API LIVE ({latencyMs} ms)</span>
        </>
      ) : (
        <>
          <Database className="h-3.5 w-3.5" />
          <span>Dane buforowane (lokalne)</span>
        </>
      )}
      {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3 opacity-70" />}
    </button>
  );
};
