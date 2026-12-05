import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { ContrastMode } from '../types/nfz';

interface AmbientBackdropProps {
  theme: ContrastMode;
}

/**
 * Calm, atmospheric scroll-linked light refraction backdrop.
 * Replaces busy sci-fi particles/grids with soft Nordic glass light layers.
 */
export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ theme }) => {
  const { scrollYProgress } = useScroll();
  const topGlowY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const rightGlowY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const bottomGlowY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const topGlowOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 0.55, 0.35]);

  if (theme.startsWith('hc-')) return null;
  const isLight = theme === 'crystal-light';

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <motion.div
        style={{ y: topGlowY, opacity: topGlowOpacity }}
        className={`absolute -top-56 left-1/2 h-[640px] w-[960px] -translate-x-1/2 rounded-full blur-[150px] ${
          isLight ? 'bg-blue-200/55' : 'bg-blue-700/18'
        }`}
      />
      <motion.div
        style={{ y: rightGlowY }}
        className={`absolute top-[28%] -right-48 h-[520px] w-[520px] rounded-full blur-[150px] ${
          isLight ? 'bg-sky-200/45' : 'bg-sky-700/12'
        }`}
      />
      <motion.div
        style={{ y: bottomGlowY }}
        className={`absolute -bottom-56 -left-36 h-[500px] w-[500px] rounded-full blur-[150px] ${
          isLight ? 'bg-indigo-200/35' : 'bg-slate-600/15'
        }`}
      />
    </div>
  );
};
