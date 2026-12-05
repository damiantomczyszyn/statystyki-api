import React from 'react';
import { motion } from 'framer-motion';
import { Pill, Sparkles, Syringe } from 'lucide-react';
import type { RouteView } from '../types/nfz';

export const MedicinesTabs: React.FC<{
  active: 'pharmacy' | 'programs' | 'chemotherapy';
  onChange: (r: RouteView) => void;
}> = ({ active, onChange }) => {
  const tabs: { id: 'pharmacy' | 'programs' | 'chemotherapy'; label: string; icon: React.ReactNode }[] = [
    { id: 'pharmacy', label: 'Refundacja apteczna', icon: <Pill className="h-3.5 w-3.5" /> },
    { id: 'programs', label: 'Programy lekowe', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'chemotherapy', label: 'Chemioterapia', icon: <Syringe className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
      {tabs.map((t) => {
        const isActive = t.id === active;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
              isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="medicines-subtab-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-xl bg-blue-500/18 ring-1 ring-blue-400/35"
              />
            )}
            <span className={isActive ? 'text-blue-400' : 'opacity-70'}>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
};
