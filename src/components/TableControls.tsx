import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export type SortDirection = 'asc' | 'desc';

export interface SortConfig<K extends string> {
  key: K;
  direction: SortDirection;
}

/**
 * Natural chronological order for official Polish NFZ age groups.
 */
const AGE_GROUP_ORDER: Record<string, number> = {
  'poniżej 1': 1,
  '< 1': 1,
  '1 - 6': 2,
  '1-6': 2,
  '7 - 17': 3,
  '7-17': 3,
  '18 - 40': 4,
  '18-40': 4,
  'poniżej 40': 4,
  '41 - 60': 5,
  '41-60': 5,
  '61 - 80': 6,
  '61-80': 6,
  '81 i więcej': 7,
  '81+': 7,
  'brak danych': 99,
  nieznana: 99,
};

export function getAgeGroupOrder(label: string): number {
  const norm = label.trim().toLowerCase();
  if (AGE_GROUP_ORDER[norm] !== undefined) return AGE_GROUP_ORDER[norm];
  const m = norm.match(/\d+/);
  return m ? Number(m[0]) : 98;
}

export function sortAgeRows<T extends { label: string }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => getAgeGroupOrder(a.label) - getAgeGroupOrder(b.label));
}

export function sortChronological<T extends { year: number; month?: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => {
    if (a.year !== b.year) return a.year - b.year;
    return (a.month ?? 0) - (b.month ?? 0);
  });
}

export function useSortableData<T, K extends string>(
  items: T[],
  initial: SortConfig<NoInfer<K>>,
  accessors: Record<K, (item: T) => string | number>,
) {
  const [sort, setSort] = useState<SortConfig<K>>(initial);

  const toggleSort = (key: K) => {
    setSort((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'desc' ? 'asc' : 'desc' };
      }
      const sample = items[0] !== undefined ? accessors[key](items[0]) : 0;
      return { key, direction: typeof sample === 'string' ? 'asc' : 'desc' };
    });
  };

  const sorted = useMemo(() => {
    const getter = accessors[sort.key];
    if (!getter) return items;
    const mul = sort.direction === 'asc' ? 1 : -1;
    return [...items].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * mul;
      }
      return String(av).localeCompare(String(bv), 'pl', { numeric: true, sensitivity: 'base' }) * mul;
    });
  }, [items, sort, accessors]);

  return { sorted, sort, toggleSort };
}

export const SortTh: React.FC<{
  label: string;
  active: boolean;
  direction: SortDirection;
  onClick: () => void;
  align?: 'left' | 'right';
  className?: string;
}> = ({ label, active, direction, onClick, align = 'left', className = '' }) => {
  return (
    <th className={`py-3 ${align === 'right' ? 'text-right' : 'text-left'} ${className}`}>
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide transition hover:text-[var(--text-primary)] ${
          active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
        } ${align === 'right' ? 'flex-row-reverse' : ''}`}
      >
        <span>{label}</span>
        {active ? (
          direction === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 shrink-0 opacity-45" />
        )}
      </button>
    </th>
  );
};
