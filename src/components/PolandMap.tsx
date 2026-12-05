import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { JgpBranchSummary } from '../types/nfz';
import { formatCurrency, formatNumber, formatPercent } from '../utils/formatters';

interface PolandMapProps {
  branches: JgpBranchSummary[];
  selectedCode?: string | null;
  onSelectBranch?: (branch: JgpBranchSummary | null) => void;
}

/**
 * Geographically faithful 4x4 grid-cartogram coordinates for all 16 Polish voivodeships
 * (NW Zachodniopomorskie -> NE Podlaskie -> SW Dolnośląskie -> SE Podkarpackie).
 */
const VOIVODESHIP_LAYOUT: {
  code: string;
  abbr: string;
  shortName: string;
  col: number;
  row: number;
}[] = [
  { code: '16', abbr: 'ZP', shortName: 'Zachodniopomorskie', col: 0, row: 0 },
  { code: '11', abbr: 'PM', shortName: 'Pomorskie', col: 1, row: 0 },
  { code: '14', abbr: 'WM', shortName: 'Warmińsko-Mazurskie', col: 2, row: 0 },
  { code: '10', abbr: 'PD', shortName: 'Podlaskie', col: 3, row: 0 },

  { code: '04', abbr: 'LB', shortName: 'Lubuskie', col: 0, row: 1 },
  { code: '15', abbr: 'WP', shortName: 'Wielkopolskie', col: 1, row: 1 },
  { code: '02', abbr: 'KP', shortName: 'Kujawsko-Pomorskie', col: 2, row: 1 },
  { code: '07', abbr: 'MZ', shortName: 'Mazowieckie', col: 3, row: 1 },

  { code: '01', abbr: 'DS', shortName: 'Dolnośląskie', col: 0, row: 2 },
  { code: '05', abbr: 'LD', shortName: 'Łódzkie', col: 1, row: 2 },
  { code: '13', abbr: 'SK', shortName: 'Świętokrzyskie', col: 2, row: 2 },
  { code: '03', abbr: 'LU', shortName: 'Lubelskie', col: 3, row: 2 },

  { code: '08', abbr: 'OP', shortName: 'Opolskie', col: 0, row: 3 },
  { code: '12', abbr: 'SL', shortName: 'Śląskie', col: 1, row: 3 },
  { code: '06', abbr: 'MP', shortName: 'Małopolskie', col: 2, row: 3 },
  { code: '09', abbr: 'PK', shortName: 'Podkarpackie', col: 3, row: 3 },
];

export const PolandMap: React.FC<PolandMapProps> = ({ branches, selectedCode, onSelectBranch }) => {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  const byCode = useMemo(() => {
    const map = new Map<string, JgpBranchSummary>();
    branches.forEach((b) => map.set(b.branchCode, b));
    return map;
  }, [branches]);

  const maxHosp = useMemo(() => Math.max(1, ...branches.map((b) => b.hospitalizations)), [branches]);
  const activeCode = hoveredCode || selectedCode || '07';
  const activeBranch = byCode.get(activeCode) || branches[0];
  const activeMeta = VOIVODESHIP_LAYOUT.find((v) => v.code === activeBranch?.branchCode);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
        {/* Interactive 16-Region Cartogram */}
        <div className="sm:col-span-7">
          <div className="grid grid-cols-4 gap-2">
            {VOIVODESHIP_LAYOUT.map((region) => {
              const data = byCode.get(region.code);
              const intensity = data ? data.hospitalizations / maxHosp : 0.1;
              const isSelected = selectedCode === region.code;
              const isHovered = hoveredCode === region.code;
              const alpha = 0.12 + intensity * 0.62;

              return (
                <motion.button
                  key={region.code}
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onMouseEnter={() => setHoveredCode(region.code)}
                  onMouseLeave={() => setHoveredCode(null)}
                  onClick={() => onSelectBranch?.(isSelected ? null : data || null)}
                  style={{
                    backgroundColor: `rgba(59, 130, 246, ${alpha.toFixed(2)})`,
                  }}
                  className={`relative flex flex-col items-start justify-between rounded-xl border p-2.5 text-left transition ${
                    isSelected || isHovered
                      ? 'border-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.35)]'
                      : 'border-white/15'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-white drop-shadow-sm">{region.abbr}</span>
                    <span className="font-mono text-[9px] text-white/75">{region.code}</span>
                  </div>
                  <div className="mt-2 font-mono text-[11px] font-semibold text-white">
                    {data ? formatPercent(data.percentage, 1) : '—'}
                  </div>
                </motion.button>
              );
            })}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>Mniejszy udział</span>
            <div className="flex items-center gap-1">
              {[0.18, 0.34, 0.5, 0.65, 0.78].map((a) => (
                <span key={a} className="h-2 w-5 rounded-sm" style={{ backgroundColor: `rgba(59, 130, 246, ${a})` }} />
              ))}
            </div>
            <span>Najwyższy udział</span>
          </div>
        </div>

        {/* Live Inspected Region Card */}
        {activeBranch && (
          <div className="glass-panel rounded-2xl p-4 sm:col-span-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="font-mono">Oddział {activeBranch.branchCode}</span>
              <span>{selectedCode === activeBranch.branchCode ? 'Wybrano' : 'Podgląd'}</span>
            </div>
            <div className="mt-1 font-display text-base font-semibold">
              {activeMeta?.shortName || activeBranch.branchName}
            </div>
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Hospitalizacje</span>
                <span className="font-mono font-semibold">{formatNumber(activeBranch.hospitalizations)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Pacjenci</span>
                <span className="font-mono">{formatNumber(activeBranch.patients)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Udział w kraju</span>
                <span className="font-mono font-semibold text-blue-400">{formatPercent(activeBranch.percentage)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Mediana pobytu</span>
                <span className="font-mono">{activeBranch.medianStayDays} dni</span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2">
                <span className="text-[var(--text-muted)]">Śr. wartość</span>
                <span className="font-mono">{formatCurrency(activeBranch.avgValue, 0)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
