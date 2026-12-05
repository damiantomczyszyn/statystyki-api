import React from 'react';
import { Lightbulb, TrendingDown, TrendingUp } from 'lucide-react';

export const InsightStrip: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-blue-400/20 bg-blue-500/[0.06] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
    <span>
      <strong className="font-medium text-[var(--text-primary)]">W skrócie:</strong> {text}
    </span>
  </div>
);

export const DeltaBadge: React.FC<{ percent: number; suffix?: string }> = ({ percent, suffix = 'r/r' }) => {
  if (!Number.isFinite(percent) || Math.abs(percent) < 0.05) return null;
  const positive = percent > 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${
        positive ? 'bg-emerald-500/12 text-emerald-300' : 'bg-rose-500/12 text-rose-300'
      }`}
    >
      {positive ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
      {positive ? '+' : ''}
      {percent.toFixed(1).replace('.', ',')}% {suffix}
    </span>
  );
};
