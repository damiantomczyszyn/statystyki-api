import React from 'react';
import { motion } from 'framer-motion';
import { Pill, Sparkles, Syringe } from 'lucide-react';
import type { RouteView } from '../types/nfz';

export const MedicinesTabs: React.FC<{
  active: 'pharmacy' | 'programs' | 'chemotherapy';
  onChange: (r: RouteView) => void;
}> = ({ active, onChange }) => {
  const tabs: { id: 'pharmacy' | 'programs' | 'chemotherapy'; label: string; desc: string; icon: React.ReactNode; grad: string }[] = [
    {
      id: 'pharmacy',
      label: 'Refundacja apteczna',
      desc: 'Produkty lecznicze, EAN, grupy ATC',
      icon: <Pill className="h-4 w-4" />,
      grad: 'from-emerald-500 to-cyan-500',
    },
    {
      id: 'programs',
      label: 'Programy lekowe',
      desc: 'Programy MZ, substancje, demografia',
      icon: <Sparkles className="h-4 w-4" />,
      grad: 'from-violet-500 to-fuchsia-500',
    },
    {
      id: 'chemotherapy',
      label: 'Chemioterapia',
      desc: 'Substancje czynne w onkologii',
      icon: <Syringe className="h-4 w-4" />,
      grad: 'from-rose-500 to-orange-500',
    },
  ];

  return (
    <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
      {tabs.map((t) => {
        const isActive = t.id === active;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={`relative flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-left transition ${
              isActive ? 'text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="medicines-subtab-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className={`absolute inset-0 -z-10 rounded-xl bg-gradient-to-r ${t.grad} shadow-lg`}
              />
            )}
            {t.icon}
            <div>
              <div className="text-xs font-bold leading-tight">{t.label}</div>
              <div className={`hidden text-[10px] sm:block ${isActive ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
                {t.desc}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
