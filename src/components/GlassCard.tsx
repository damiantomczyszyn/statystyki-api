import React, { useCallback } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  spotlight?: boolean;
  strong?: boolean;
  hoverLift?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  spotlight = true,
  strong = false,
  hoverLift = false,
  ...rest
}) => {
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!spotlight) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, [spotlight]);

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      whileHover={hoverLift ? { y: -4, transition: { duration: 0.22, ease: 'easeOut' } } : undefined}
      className={`${strong ? 'glass-panel-strong' : 'glass-panel'} ${
        spotlight ? 'glass-spotlight' : ''
      } rounded-2xl ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
};
