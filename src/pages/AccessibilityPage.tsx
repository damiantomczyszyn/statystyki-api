import React from 'react';
import { Accessibility, CheckCircle2, Eye, Keyboard, Type } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';

export const AccessibilityPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-400">WCAG 2.1 AA</span>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Dostępność cyfrowa (WCAG)</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Projekt MedStat ULTRA (open-source) wspiera wytyczne dostępności cyfrowej WCAG 2.1 AA, zapewniając wygodne przeglądanie otwartych danych statystycznych wszystkim użytkownikom.
        </p>
      </div>

      <GlassCard strong className="space-y-5 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { icon: Type, title: 'Skalowanie czcionki (A / A+ / A++)', desc: 'Możliwość natychmiastowego powiększenia interfejsu w panelu WCAG w górnym pasku nawigacji.' },
            { icon: Eye, title: '5 trybów kontrastu i motywu', desc: 'Ultra Dark Glass, Kryształowy Jasny oraz 3 oficjalne tryby wysokiego kontrastu (Biały/Czarny, Żółty/Czarny, Czarny/Żółty).' },
            { icon: Keyboard, title: 'Pełna obsługa klawiatury', desc: 'Nawigacja klawiszem Tab, globalne wyszukiwanie Ctrl+K oraz zamykanie okien dialogowych klawiszem Esc.' },
            { icon: Accessibility, title: 'Semantyczny HTML i ARIA', desc: 'Czytelna hierarchia nagłówków, opisy alternatywne przycisków oraz czytelne tabele z eksportem do CSV.' },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <Icon className="h-5 w-5 text-cyan-400" />
                <h2 className="mt-2 text-sm font-bold">{f.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{f.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-xs text-[var(--text-secondary)]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <div>
            W trybach wysokiego kontrastu animowane tła cząsteczkowe i efekty gradientowe zostają automatycznie wyłączone, zapewniając maksymalną czytelność tekstu i elementów sterujących.
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
