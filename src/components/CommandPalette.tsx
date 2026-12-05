import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ArrowRight, Command, Pill, Search, Sparkles, Stethoscope, Syringe, Terminal, X } from 'lucide-react';
import {
  BENEFIT_CATALOGS,
  CURATED_BENEFITS,
  CURATED_CHEMOTHERAPY_DATA,
  CURATED_DRUG_PROGRAMS_DATA,
  CURATED_PHARMACY_DATA,
} from '../data/mockDatasets';
import type { BenefitCatalogId, BenefitListItem, RouteView } from '../types/nfz';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: RouteView, payload?: { catalog?: BenefitCatalogId; benefit?: BenefitListItem; query?: string }) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose, onNavigate }) => {
  const [q, setQ] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list: {
      id: string;
      category: string;
      title: string;
      subtitle: string;
      icon: React.ReactNode;
      action: () => void;
    }[] = [];

    BENEFIT_CATALOGS.forEach((cat) => {
      list.push({
        id: `cat-${cat.id}`,
        category: 'Katalogi Świadczeń',
        title: cat.shortName,
        subtitle: cat.fullName,
        icon: <Stethoscope className="h-4 w-4 text-cyan-400" />,
        action: () => onNavigate('benefits', { catalog: cat.id }),
      });
    });

    CURATED_BENEFITS.forEach((b) => {
      list.push({
        id: `ben-${b.code}`,
        category: `Świadczenie (${b.catalog.toUpperCase()})`,
        title: b.name,
        subtitle: `Kod NFZ: ${b.code}${b.section ? ` · ${b.section}` : ''}`,
        icon: <Activity className="h-4 w-4 text-blue-400" />,
        action: () => onNavigate('benefits', { catalog: b.catalog, benefit: b }),
      });
    });

    CURATED_PHARMACY_DATA.provisions.slice(0, 8).forEach((p) => {
      list.push({
        id: `pharm-${p.code}`,
        category: 'Refundacja apteczna',
        title: `${p.medicineProduct} (${p.dose})`,
        subtitle: `${p.internationalName} · EAN ${p.code}`,
        icon: <Pill className="h-4 w-4 text-emerald-400" />,
        action: () => onNavigate('pharmacy', { query: p.medicineProduct }),
      });
    });

    CURATED_DRUG_PROGRAMS_DATA.programs.slice(0, 6).forEach((pr) => {
      list.push({
        id: `prog-${pr.programCode}`,
        category: 'Programy lekowe',
        title: `${pr.mzCode} — ${pr.programName.replace('LEKI W PROGRAMIE LEKOWYM - ', '')}`,
        subtitle: `Kod: ${pr.programCode}`,
        icon: <Sparkles className="h-4 w-4 text-violet-400" />,
        action: () => onNavigate('programs', { query: pr.mzCode }),
      });
    });

    CURATED_CHEMOTHERAPY_DATA.substances.slice(0, 6).forEach((s) => {
      list.push({
        id: `chemo-${s.substanceCode}`,
        category: 'Chemioterapia',
        title: s.substanceName.split(' - ')[0],
        subtitle: `Kod: ${s.substanceCode}`,
        icon: <Syringe className="h-4 w-4 text-rose-400" />,
        action: () => onNavigate('chemotherapy', { query: s.substanceName.split(' - ')[0] }),
      });
    });

    list.push({
      id: 'api-hub',
      category: 'Narzędzia',
      title: 'Eksplorator Publicznych API NFZ (Live)',
      subtitle: 'Swagger & podgląd zapytań jgp / ra / pl / ch',
      icon: <Terminal className="h-4 w-4 text-amber-400" />,
      action: () => onNavigate('api-hub'),
    });

    if (!query) return list.slice(0, 12);
    return list
      .filter(
        (i) =>
          i.title.toLowerCase().includes(query) ||
          i.subtitle.toLowerCase().includes(query) ||
          i.category.toLowerCase().includes(query),
      )
      .slice(0, 14);
  }, [q, onNavigate]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/70 px-4 pt-20 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong w-full max-w-2xl overflow-hidden rounded-3xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <Search className="h-5 w-5 text-cyan-400" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Szukaj grup JGP (np. E10, zaćma), leków (Jardiance, Ozempic), programów (B.06)..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[420px] overflow-y-auto p-2.5">
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                  Brak wyników dla „{q}”. Spróbuj wpisać kod JGP, nazwę leku lub substancję czynną.
                </div>
              ) : (
                <div className="space-y-1">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        item.action();
                        onClose();
                        setQ('');
                      }}
                      className="group flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:bg-cyan-400/10"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10">
                          {item.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{item.title}</div>
                          <div className="truncate text-xs text-[var(--text-muted)]">{item.subtitle}</div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                          {item.category}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-cyan-400 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-white/10 px-5 py-2.5 text-[11px] text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <Command className="h-3.5 w-3.5" /> Szybka nawigacja po wszystkich 4 zbiorach NFZ
              </span>
              <span>ESC aby zamknąć</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
